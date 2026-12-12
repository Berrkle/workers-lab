import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, type RequestFacts } from '@workers-lab/engine';
import { audienceFor, isOwner, rules, sameOriginWrite, TELEGRAM_CIDRS } from '../src/rules';
import type { Env } from '../src/env';

const f = (over: Partial<RequestFacts>): RequestFacts => ({
  ip: '203.0.113.9', country: 'TR', asn: 64500, colo: 'IST', method: 'GET', host: 'wall.example.com', path: '/',
  userAgent: 'Mozilla/5.0', tlsVersion: 'TLSv1.3', httpProtocol: 'HTTP/2', botScore: null, ...over,
});

test('gateway rules', () => {
  const env = { ADMIN_CIDRS: '', BLOCKED_COUNTRIES: 'KP' } as Env;
  const v = (o: Partial<RequestFacts>) => evaluate(rules(env), f(o));
  assert.equal(v({ path: '/' }).action, 'allow');
  assert.equal(v({ path: '/.env' }).rule, 'probe-paths');
  assert.equal(v({ path: '/', userAgent: 'sqlmap/1.8' }).rule, 'scanner-agents');
  assert.equal(v({ path: '/', country: 'KP' }).rule, 'geo');
  assert.equal(v({ path: '/tg/webhook', method: 'POST' }).rule, 'telegram-origin');
  assert.equal(v({ path: '/tg/webhook', method: 'POST', ip: '91.108.4.10' }).rule, 'telegram-webhook');
  assert.equal(v({ path: '/agent/tools' }).action, 'access');
  assert.equal(v({ path: '/crawl/crawls', method: 'POST' }).action, 'access');
  assert.equal(v({ path: '/somewhere' }).rule, 'default');
  assert.ok(TELEGRAM_CIDRS.length === 2);
});

test('gateway: Mini App, Login Widget and PIN sign-in rules', () => {
  const genv = { ADMIN_CIDRS: '', BLOCKED_COUNTRIES: '', ACCESS_AUD: 'admin-aud', ACCESS_PIN_AUD: 'pin-aud' } as Env;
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
  assert.equal(audienceFor('pin-login', genv), 'pin-aud');
  assert.equal(audienceFor('zero-trust', genv), 'admin-aud');
  const owners = { ADMIN_EMAILS: 'Teacher@example.com, other@example.com' };
  assert.equal(isOwner('zero-trust', 'teacher@EXAMPLE.com', owners), true);
  assert.equal(isOwner('zero-trust', 'student@example.edu.tr', owners), false);
  assert.equal(isOwner('zero-trust', null, owners), false);
  assert.equal(isOwner('zero-trust', 'teacher@example.com', {}), false);
  assert.equal(isOwner('zero-trust', 'teacher@example.com', { ADMIN_EMAILS: '' }), false);
  assert.equal(isOwner('pin-login', 'student@example.edu.tr', {}), true);
});

test('gateway: a write on an admin path must come from the admin page itself', () => {
  const O = 'https://wall.example';
  const h = (o: Record<string, string>) => new Headers(o);
  assert.equal(sameOriginWrite('zero-trust', 'POST', h({ 'sec-fetch-site': 'same-origin', origin: O }), O), true);
  assert.equal(sameOriginWrite('zero-trust', 'POST', h({ 'sec-fetch-site': 'cross-site', origin: 'https://evil.example' }), O), false);
  assert.equal(sameOriginWrite('zero-trust', 'POST', h({ 'sec-fetch-site': 'same-site' }), O), false);
  assert.equal(sameOriginWrite('zero-trust', 'DELETE', h({ origin: 'https://evil.example' }), O), false);
  assert.equal(sameOriginWrite('zero-trust', 'POST', h({ origin: O }), O), true);
  assert.equal(sameOriginWrite('zero-trust', 'POST', h({}), O), true);
  assert.equal(sameOriginWrite('zero-trust', 'GET', h({ 'sec-fetch-site': 'cross-site' }), O), true);
  assert.equal(sameOriginWrite('mini-app-api', 'POST', h({ 'sec-fetch-site': 'cross-site' }), O), true);
});
