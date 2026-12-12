import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDENTITY_HEADER, evaluate, hex, hmacSha256, type RequestFacts } from '../packages/edge/src/index';
import { botIdOf, verifyTelegramLogin } from '../workers/telegram/src/web/login';
import { newLinkCode, newToken, normalizeLinkCode } from '../workers/telegram/src/web/sessions';
import { resolveCaller } from '../workers/telegram/src/web/caller';
import { logout, pinLink, pinLogin } from '../workers/telegram/src/web/auth';
import type { Env } from '../workers/telegram/src/env';
import { audienceFor, isOwner, rules, sameOriginWrite } from '../workers/gateway/src/rules';
import type { Env as GatewayEnv } from '../workers/gateway/src/env';
import { fakeDb } from './fixtures/telegram';
import { locales } from '../workers/telegram/src/app/locales';

const TOKEN = '123456:test-token-not-real';

/** What telegram-widget.js hands the page: fields plus hash = hex(HMAC(SHA256(token), data_check_string)). */
async function widget(fields: Record<string, string | number>) {
  const check = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('\n');
  const secret = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(TOKEN));
  return { ...fields, hash: hex(await hmacSha256(secret, check)) };
}

test('Login Widget: good, tampered, extra field, expired, wrong key, not an object', async () => {
  const now = Math.floor(Date.now() / 1000);
  const good = await widget({ id: 42, first_name: 'Ada', username: 'ada', auth_date: now });
  assert.deepEqual(await verifyTelegramLogin(good, TOKEN), { id: 42, is_bot: false, first_name: 'Ada', last_name: undefined, username: 'ada' });

  await assert.rejects(verifyTelegramLogin({ ...good, first_name: 'Eve' }, TOKEN), /signature/);
  await assert.rejects(verifyTelegramLogin({ ...good, admin: 'true' }, TOKEN), /signature/, 'an added field breaks the hash');
  await assert.rejects(verifyTelegramLogin(await widget({ id: 42, first_name: 'Ada', auth_date: 1000 }), TOKEN), /expired/);
  await assert.rejects(verifyTelegramLogin(good, '123456:another-token'), /signature/);
  await assert.rejects(verifyTelegramLogin([good], TOKEN), /required/);
  await assert.rejects(verifyTelegramLogin({ ...good, id: { $gt: 0 } }, TOKEN), /Unexpected/);
});

test('Login Widget key is not the initData key', async () => {
  // Same fields signed the Mini App way (HMAC("WebAppData", token)) must not pass as a widget login.
  const now = Math.floor(Date.now() / 1000);
  const fields = { id: '42', first_name: 'Ada', auth_date: String(now) };
  const check = Object.keys(fields).sort().map((k) => `${k}=${fields[k as keyof typeof fields]}`).join('\n');
  const hash = hex(await hmacSha256(await hmacSha256('WebAppData', TOKEN), check));
  await assert.rejects(verifyTelegramLogin({ ...fields, hash }, TOKEN), /signature/);
});

test('bot id, tokens and link codes', () => {
  assert.equal(botIdOf(TOKEN), '123456');
  assert.equal(botIdOf('not-a-token'), '');
  assert.match(newToken(), /^[\w-]{43}$/);
  assert.notEqual(newToken(), newToken());
  for (let i = 0; i < 200; i++) assert.match(newLinkCode(), /^\d{8}$/);
  assert.equal(normalizeLinkCode('1234 5678'), '12345678');
  assert.equal(normalizeLinkCode('1234-5678'), '12345678');
  assert.equal(normalizeLinkCode('1234567'), null);
  assert.equal(normalizeLinkCode(12345678), null);
});

const env = (db = fakeDb()) => ({ TELEGRAM_BOT_TOKEN: TOKEN, DB: db as unknown as D1Database } as unknown as Env);
const ctx = { waitUntil() {}, passThroughOnException() {}, props: {} } as unknown as ExecutionContext;
const req = (path: string, init: RequestInit = {}) => new Request(`https://wall.example.com${path}`, init);

test('resolveCaller: the header decides, never the body', async () => {
  await assert.rejects(resolveCaller(req('/tg/api/getProfile'), env()), /Sign in required/);
  await assert.rejects(resolveCaller(req('/tg/api/getProfile', { headers: { authorization: 'Bearer nope' } }), env()), /Session expired/);
  await assert.rejects(resolveCaller(req('/tg/api/getProfile', { headers: { authorization: 'tma hash=00' } }), env()), /signature/);
});

test('PIN login and link', async () => {
  const pin = (init: RequestInit & { email?: string } = {}) =>
    req('/tg/auth/pin/link', { method: 'POST', ...init, headers: { ...(init.email ? { [IDENTITY_HEADER]: init.email } : {}), ...(init.headers as Record<string, string>) } });

  await assert.rejects(Promise.resolve().then(() => pinLogin(req('/tg/auth/pin'), env(), ctx, {})), /Identity required/);

  // Proven email, no linked account yet: back to the app, asking for the /link code. No session was written.
  const db = fakeDb();
  const res = await pinLogin(req('/tg/auth/pin', { headers: { [IDENTITY_HEADER]: 'Ada@Example.com' } }), env(db), ctx, {});
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/tg/app/#pin=link');
  assert.ok(db.statements.some((s) => /FROM web_identities/.test(s.sql) && s.binds[1] === 'ada@example.com'), 'emails compare lower-case');
  assert.ok(!db.statements.some((s) => /INSERT INTO web_sessions/.test(s.sql)));

  await assert.rejects(Promise.resolve().then(() => pinLink(pin({ body: '{}' }), env(), ctx, {})), /Identity required/);
  const json = { 'content-type': 'application/json' };
  await assert.rejects(Promise.resolve().then(() => pinLink(pin({ email: 'a@b.c', headers: { ...json, origin: 'https://evil.example' }, body: '{"code":"12345678"}' }), env(), ctx, {})), /Cross-origin/);
  await assert.rejects(Promise.resolve().then(() => pinLink(pin({ email: 'a@b.c', headers: { origin: 'https://wall.example.com', 'content-type': 'text/plain' }, body: '{"code":"12345678"}' }), env(), ctx, {})), /JSON only/);
  // Same origin, JSON, but the code is not in D1: refused, nothing linked.
  const db2 = fakeDb();
  await assert.rejects(Promise.resolve().then(() => pinLink(pin({ email: 'a@b.c', headers: { ...json, origin: 'https://wall.example.com' }, body: '{"code":"1234 5678"}' }), env(db2), ctx, {})), /Wrong or expired/);
  assert.ok(!db2.statements.some((s) => /INSERT INTO web_identities/.test(s.sql)));

  assert.equal((await logout(req('/tg/auth/logout', { method: 'POST' }), env(), ctx, {})).status, 204);
});

const f = (over: Partial<RequestFacts>): RequestFacts => ({
  ip: '203.0.113.9', country: 'TR', asn: 64500, colo: 'IST', method: 'GET', host: 'wall.example.com', path: '/',
  userAgent: 'Mozilla/5.0', tlsVersion: 'TLSv1.3', httpProtocol: 'HTTP/2', botScore: null, ...over,
});

test('gateway: Mini App, Login Widget and PIN sign-in rules', () => {
  const genv = { ADMIN_CIDRS: '', BLOCKED_COUNTRIES: '', ACCESS_AUD: 'admin-aud', ACCESS_PIN_AUD: 'pin-aud' } as GatewayEnv;
  const v = (o: Partial<RequestFacts>) => evaluate(rules(genv), f(o));
  assert.equal(v({ path: '/tg/app/' }).rule, 'mini-app');
  assert.equal(v({ path: '/tg/app/app.js' }).rule, 'mini-app');
  assert.equal(v({ path: '/tg/app/', method: 'POST' }).rule, 'default');
  assert.equal(v({ path: '/tg/auth/telegram', method: 'POST' }).rule, 'telegram-login');
  assert.equal(v({ path: '/tg/auth/telegram' }).rule, 'default');
  assert.equal(v({ path: '/tg/auth/logout', method: 'POST' }).rule, 'telegram-login');
  assert.deepEqual([v({ path: '/tg/auth/pin' }).action, v({ path: '/tg/auth/pin' }).rule], ['access', 'pin-login']);
  assert.equal(v({ path: '/tg/auth/pin/link', method: 'POST' }).rule, 'pin-login');
  assert.equal(v({ path: '/tg/auth/pinx' }).rule, 'default', 'a prefix is a path segment, not a string prefix');
  // A PIN token is for the PIN application only: /admin asks for the other audience.
  assert.equal(audienceFor('pin-login', genv), 'pin-aud');
  assert.equal(audienceFor('zero-trust', genv), 'admin-aud');
  // Second lock: a valid admin-app token is not enough; the email must be an owner's. Empty list: closed.
  const owners = { ADMIN_EMAILS: 'Teacher@example.com, other@example.com' };
  assert.equal(isOwner('zero-trust', 'teacher@EXAMPLE.com', owners), true);
  assert.equal(isOwner('zero-trust', 'student@istinye.edu.tr', owners), false);
  assert.equal(isOwner('zero-trust', null, owners), false);
  assert.equal(isOwner('zero-trust', 'teacher@example.com', {}), false);
  assert.equal(isOwner('zero-trust', 'teacher@example.com', { ADMIN_EMAILS: '' }), false);
  assert.equal(isOwner('pin-login', 'student@istinye.edu.tr', {}), true, 'the PIN door is for everyone the policy lets in');
});

test('locales: Turkish and English define the same texts', () => {
  assert.deepEqual(locales.keys('tr'), locales.keys('en'));
});

test('settings: the language is named, and its button is written in the language it switches to', () => {
  assert.equal(locales.t('en', 'lang_name'), 'English');
  assert.equal(locales.t('tr', 'lang_name'), 'Türkçe');
  assert.equal(locales.t('en', 'btn_lang'), "Türkçe'ye geç");
  assert.equal(locales.t('tr', 'btn_lang'), 'Switch to English');
  assert.match(locales.t('en', 'settings_title', { locale: 'English', tz: 'UTC', state: '-' }), /Language: English/);
});

test('gateway: a write on an admin path must come from the admin page itself', () => {
  const O = 'https://wall.example';
  const h = (o: Record<string, string>) => new Headers(o);
  // the admin page's own buttons
  assert.equal(sameOriginWrite('zero-trust', 'POST', h({ 'sec-fetch-site': 'same-origin', origin: O }), O), true);
  // a stranger's page posting with the owner's cookie
  assert.equal(sameOriginWrite('zero-trust', 'POST', h({ 'sec-fetch-site': 'cross-site', origin: 'https://evil.example' }), O), false);
  assert.equal(sameOriginWrite('zero-trust', 'POST', h({ 'sec-fetch-site': 'same-site' }), O), false);
  assert.equal(sameOriginWrite('zero-trust', 'DELETE', h({ origin: 'https://evil.example' }), O), false);
  // older browsers without Sec-Fetch-*: Origin decides
  assert.equal(sameOriginWrite('zero-trust', 'POST', h({ origin: O }), O), true);
  // curl with its own Access token: neither header
  assert.equal(sameOriginWrite('zero-trust', 'POST', h({}), O), true);
  // reads, and the other rules, are not this check's business
  assert.equal(sameOriginWrite('zero-trust', 'GET', h({ 'sec-fetch-site': 'cross-site' }), O), true);
  assert.equal(sameOriginWrite('mini-app-api', 'POST', h({ 'sec-fetch-site': 'cross-site' }), O), true);
});
