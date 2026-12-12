import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hex, hmacSha256 } from '../src/edge/index';
import { botIdOf, verifyTelegramLogin } from '../src/web/login';
import { newLinkCode, newToken, normalizeLinkCode } from '../src/web/sessions';
import { resolveCaller } from '../src/web/caller';
import { logout, pinLink, pinLogin } from '../src/web/auth';
import { accessEmail } from '../src/web/access';
import type { Env } from '../src/env';
import { fakeDb } from './fixtures/telegram';
import { createBot } from '../src/engine/bot';
import { basics } from '../src/modules/basics';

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

const env = (db = fakeDb(), extra: Partial<Env> = {}) =>
  ({ TELEGRAM_BOT_TOKEN: TOKEN, DB: db as unknown as D1Database, ...extra } as unknown as Env);
const ctx = { waitUntil() {}, passThroughOnException() {}, props: {} } as unknown as ExecutionContext;
const req = (path: string, init: RequestInit = {}) => new Request(`https://wall.example.com${path}`, init);

const b64u = (b: ArrayBuffer | Uint8Array | string) => {
  const bytes = typeof b === 'string' ? new TextEncoder().encode(b) : b instanceof Uint8Array ? b : new Uint8Array(b);
  let s = '';
  for (const x of bytes) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

async function makeAccessFixture(teamDomain = 'test-team.cloudflareaccess.com', aud = 'pin-aud') {
  const kp = (await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true, ['sign', 'verify'],
  )) as CryptoKeyPair;
  const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1' };
  const signJwt = async (email: string) => {
    const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' }));
    const p = b64u(JSON.stringify({ iss: `https://${teamDomain}`, aud, exp: Math.floor(Date.now() / 1000) + 300, sub: 'u1', email }));
    const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(`${h}.${p}`));
    return `${h}.${p}.${b64u(sig)}`;
  };
  return { jwk, signJwt, teamDomain, aud };
}

test('resolveCaller: the header decides, never the body', async () => {
  await assert.rejects(resolveCaller(req('/tg/api/getProfile'), env()), /Sign in required/);
  await assert.rejects(resolveCaller(req('/tg/api/getProfile', { headers: { authorization: 'Bearer nope' } }), env()), /Session expired/);
  await assert.rejects(resolveCaller(req('/tg/api/getProfile', { headers: { authorization: 'tma hash=00' } }), env()), /signature/);
});

test('accessEmail: returns 404 when Access is not configured', async () => {
  await assert.rejects(accessEmail(req('/tg/auth/pin'), env()), (e: { status?: number }) => e.status === 404);
});

test('PIN login and link', async () => {
  const { jwk, signJwt, teamDomain, aud } = await makeAccessFixture();
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    if (String(input) === `https://${teamDomain}/cdn-cgi/access/certs`) {
      return new Response(JSON.stringify({ keys: [jwk] }), { status: 200 });
    }
    throw new Error(`unexpected fetch: ${input}`);
  }) as typeof fetch;

  try {
    const accessEnv = (db = fakeDb()) => env(db, { ACCESS_TEAM_DOMAIN: teamDomain, ACCESS_AUD: aud });
    const pin = async (init: RequestInit & { email?: string } = {}) => {
      const jwt = init.email ? await signJwt(init.email) : null;
      return req('/tg/auth/pin/link', {
        method: 'POST', ...init,
        headers: { ...(jwt ? { 'cf-access-jwt-assertion': jwt } : {}), ...(init.headers as Record<string, string>) },
      });
    };

    await assert.rejects(Promise.resolve().then(() => pinLogin(req('/tg/auth/pin'), accessEnv(), ctx, {})), /Identity required/);

    // Proven email, no linked account yet: back to the app, asking for the /link code. No session was written.
    const db = fakeDb();
    const res = await pinLogin(req('/tg/auth/pin', { headers: { 'cf-access-jwt-assertion': await signJwt('Ada@Example.com') } }), accessEnv(db), ctx, {});
    assert.equal(res.status, 303);
    assert.equal(res.headers.get('location'), '/tg/app/#pin=link');
    assert.ok(db.statements.some((s) => /FROM web_identities/.test(s.sql) && s.binds[1] === 'ada@example.com'), 'emails compare lower-case');
    assert.ok(!db.statements.some((s) => /INSERT INTO web_sessions/.test(s.sql)));

    const pinEmpty = await pin({ body: '{}' });
    await assert.rejects(Promise.resolve().then(() => pinLink(pinEmpty, accessEnv(), ctx, {})), /Identity required/);
    const jsonHeaders = { 'content-type': 'application/json' };
    const pinCross = await pin({ email: 'a@b.c', headers: { ...jsonHeaders, origin: 'https://evil.example' }, body: '{"code":"12345678"}' });
    await assert.rejects(Promise.resolve().then(() => pinLink(pinCross, accessEnv(), ctx, {})), /Cross-origin/);
    const pinText = await pin({ email: 'a@b.c', headers: { origin: 'https://wall.example.com', 'content-type': 'text/plain' }, body: '{"code":"12345678"}' });
    await assert.rejects(Promise.resolve().then(() => pinLink(pinText, accessEnv(), ctx, {})), /JSON only/);
    // Same origin, JSON, but the code is not in D1: refused, nothing linked.
    const db2 = fakeDb();
    const pinGood = await pin({ email: 'a@b.c', headers: { ...jsonHeaders, origin: 'https://wall.example.com' }, body: '{"code":"1234 5678"}' });
    await assert.rejects(Promise.resolve().then(() => pinLink(pinGood, accessEnv(db2), ctx, {})), /Wrong or expired/);
    assert.ok(!db2.statements.some((s) => /INSERT INTO web_identities/.test(s.sql)));

    assert.equal((await logout(req('/tg/auth/logout', { method: 'POST' }), accessEnv(), ctx, {})).status, 204);
  } finally {
    globalThis.fetch = realFetch;
  }
});

const locales = createBot([basics]).locales;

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
