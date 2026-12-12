import { test } from 'node:test';
import assert from 'node:assert/strict';
import { basics, createBot, handleMessage } from '@workers-lab/engine';
import { fakeCore, fakeMessage } from '../../../../workers-engine/tests/fixtures/telegram';
import rceWatch, { parseMinCvss } from '../module';
import { isRceAdvisory } from '../feeds';

test('rce-watch: parseMinCvss validates range and rejects invalid thresholds', () => {
  assert.equal(parseMinCvss(''), 9.0);
  assert.equal(parseMinCvss('7.5'), 7.5);
  assert.throws(() => parseMinCvss('11'), /between 0.0 and 10.0/);
  assert.throws(() => parseMinCvss('abc'), /between 0.0 and 10.0/);
});

test('rce-watch: isRceAdvisory matches RCE keywords', () => {
  assert.equal(isRceAdvisory('Pre-auth remote code execution in Foo'), true);
  assert.equal(isRceAdvisory('OS command injection in Bar'), true);
  assert.equal(isRceAdvisory('Minor CSS alignment issue'), false);
});

test('rce-watch: /cves reads cached advisories and /subscribe refuses non-admin', async () => {
  const bot = createBot([basics, rceWatch]);
  const { core, api, db } = fakeCore();
  const sample = [{
    id: 'CVE-2026-0001',
    title: 'Remote code execution in Edge Demo',
    source: 'cisa-kev',
    cvss: 9.8,
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-0001',
    publishedAt: '2026-12-12',
  }];
  const botCore = {
    ...core,
    bot,
    env: {
      ...core.env,
      CACHE: {
        async get(k: string) { return k === 'rce:latest' ? JSON.stringify(sample) : null; },
        async put() {},
      } as unknown as KVNamespace,
    },
  };

  await handleMessage(bot.registry, fakeMessage('/cves'), botCore);
  await handleMessage(bot.registry, fakeMessage('/subscribe 9.0'), botCore);

  const texts = api.sent().map((p) => String(p.text));
  assert.match(texts[0] ?? '', /CVE-2026-0001/);
  assert.match(texts[1] ?? '', /admins/i);
  assert.equal(db.statements.some((s) => /INSERT INTO rce_subscriptions/.test(s.sql)), false);
});

test('rce-watch: forget deletes chat subscription', async () => {
  const db = fakeCore().db;
  await rceWatch.forget?.(db as unknown as D1Database, 42);
  assert.ok(db.statements.some((s) => /DELETE FROM rce_subscriptions/.test(s.sql) && s.binds[0] === 42));
});
