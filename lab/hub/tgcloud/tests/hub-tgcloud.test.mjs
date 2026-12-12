import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { onMessage } from '../tgcloud/handlers/message.js';
import { hubCatalog } from '../tgcloud/endpoints/hubCatalog.js';

describe('lab/hub/tgcloud', () => {
  it('lists cached tasks on /tasks and handles /privacy', async () => {
    const replies = [];
    const store = new Map([
      ['hub:catalog', [{ id: 'WRK-00', course: 'BGT207', title: 'RCE Watch', status: 'example', github: 'keyvanarasteh' }]],
    ]);
    const kv = {
      get: async (k) => store.get(k) ?? null,
      put: async (k, v) => { store.set(k, v); },
    };
    await onMessage({
      message: { text: '/tasks' },
      from: { id: 10 },
      kv,
      reply: async (text) => { replies.push(text); },
    });
    assert.match(replies[0], /WRK-00/);

    await onMessage({
      message: { text: '/privacy' },
      from: { id: 10 },
      kv,
      reply: async (text) => { replies.push(text); },
    });
    assert.match(replies[1], /forget/i);
  });

  it('returns cached catalog from hubCatalog endpoint with CSP', async () => {
    const res = await hubCatalog({}, { kv: { get: async () => [{ id: 'WRK-01' }] } });
    assert.equal(res.status, 200);
    assert.ok(res.headers['content-security-policy']);
    assert.deepEqual(JSON.parse(res.body), { ok: true, items: [{ id: 'WRK-01' }] });
  });
});
