import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, inCidr, parseIp, safeEqual, when, type FirewallRule, type RequestFacts } from '../src/edge/index';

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

test('evaluate: first terminal match wins, log rules do not stop, no match is a block', () => {
  const r: FirewallRule[] = [
    { id: 'log', description: '', action: 'log', when: when.always() },
    { id: 'a', description: '', action: 'allow', when: when.path('/a') },
  ];
  assert.deepEqual(evaluate(r, f({ path: '/a/b' })), { action: 'allow', rule: 'a', logged: ['log'] });
  assert.equal(evaluate(r, f({ path: '/ab' })).rule, 'implicit-deny');
});
