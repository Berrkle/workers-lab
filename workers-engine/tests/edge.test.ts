import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, inCidr, parseIp, safeEqual, when, type FirewallRule, type RequestFacts } from '../packages/edge/src/index';
import { rules, TELEGRAM_CIDRS } from '../workers/gateway/src/rules';
import type { Env } from '../workers/gateway/src/env';

test('cidr: v4, v6, mapped v4, bad input', () => {
  assert.equal(inCidr('149.154.167.220', '149.154.160.0/20'), true);
  assert.equal(inCidr('149.154.176.1', '149.154.160.0/20'), false);
  assert.equal(inCidr('2001:db8::1', '2001:db8::/32'), true);
  assert.equal(inCidr('::1', '::1/128'), true);
  assert.equal(parseIp('::ffff:10.0.0.1')?.v, 6);
  assert.equal(inCidr('10.0.0.1', '2001:db8::/32'), false);
  assert.equal(parseIp('300.1.1.1'), null);
  assert.equal(parseIp('1::2::3'), null);
});

test('safeEqual', () => {
  assert.equal(safeEqual('abc', 'abc'), true);
  assert.equal(safeEqual('abc', 'abd'), false);
  assert.equal(safeEqual('abc', 'abcd'), false);
});

const f = (over: Partial<RequestFacts>): RequestFacts => ({
  ip: '203.0.113.9', country: 'TR', asn: 64500, colo: 'IST', method: 'GET', host: 'wall.example.com', path: '/',
  userAgent: 'Mozilla/5.0', tlsVersion: 'TLSv1.3', httpProtocol: 'HTTP/2', botScore: null, ...over,
});
const env = { ADMIN_CIDRS: '', BLOCKED_COUNTRIES: 'KP' } as Env;

test('evaluate: first terminal match wins, log rules do not stop, no match is a block', () => {
  const r: FirewallRule[] = [
    { id: 'log', description: '', action: 'log', when: when.always() },
    { id: 'a', description: '', action: 'allow', when: when.path('/a') },
  ];
  assert.deepEqual(evaluate(r, f({ path: '/a/b' })), { action: 'allow', rule: 'a', logged: ['log'] });
  assert.equal(evaluate(r, f({ path: '/ab' })).rule, 'implicit-deny');
});

test('gateway rules', () => {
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
