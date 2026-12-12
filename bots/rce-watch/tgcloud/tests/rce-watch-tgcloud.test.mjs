import { test } from 'node:test';
import assert from 'node:assert/strict';
import onMessage, { parseMinCvss } from '../tgcloud/handlers/message.js';
import { latest } from '../tgcloud/endpoints/latest.js';

test('rce-watch tgcloud: parseMinCvss', () => {
  assert.equal(parseMinCvss(''), 9.0);
  assert.equal(parseMinCvss('8.2'), 8.2);
  assert.throws(() => parseMinCvss('12'), /between 0.0 and 10.0/);
});

test('rce-watch tgcloud: /cves reads KV, /subscribe refuses non-admin, latest endpoint returns cached', async () => {
  const replies = [];
  const sample = [{ id: 'CVE-2026-0002', title: 'RCE in Demo', source: 'cisa-kev', cvss: 9.8 }];
  const kv = {
    async get(k) { return k === 'rce:latest' ? JSON.stringify(sample) : null; },
    async put() {},
  };

  await onMessage({
    message: { text: '/cves', from: { id: 42 }, chat: { id: 42 } },
    kv,
    reply: async (text, opts) => replies.push({ text, opts }),
  });
  assert.match(replies[0].text, /CVE-2026-0002/);

  await assert.rejects(
    () => onMessage({
      message: { text: '/subscribe 9.0', from: { id: 42 }, chat: { id: 42 } },
      env: { ADMIN_CHAT_IDS: '' },
      reply: async () => {},
    }),
    /Admins only/,
  );

  const res = await latest({ kv });
  assert.equal(res.advisories[0].id, 'CVE-2026-0002');
});
