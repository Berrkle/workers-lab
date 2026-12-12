import { test } from 'node:test';
import assert from 'node:assert/strict';
import { basics, createBot, handleMessage, type Env } from '@workers-lab/engine';
import worker from '../worker';
import { hubModule, verifyGithubSignature } from '../module';
import { fakeCore, fakeMessage } from '../../../../workers-engine/tests/fixtures/telegram';

test('lab/hub/workers: serves /privacy HTML and JSON health /', async () => {
  const { core } = fakeCore();
  const ctx = { waitUntil: () => {}, passThroughOnException: () => {} } as unknown as ExecutionContext;

  const privRes = await worker.fetch(new Request('https://workers.qrofessor.com/privacy'), core.env as Env, ctx);
  assert.equal(privRes.status, 200);
  assert.match(await privRes.text(), /Privacy Policy/);

  const healthRes = await worker.fetch(new Request('https://workers.qrofessor.com/'), core.env as Env, ctx);
  assert.equal(healthRes.status, 200);
  assert.deepEqual(await healthRes.json(), { ok: true });
});

test('lab/hub/workers: rejects unauthenticated GitHub webhook and accepts valid HMAC', async () => {
  const { core } = fakeCore();
  const hubEnv = { ...core.env, GITHUB_WEBHOOK_SECRET: 'test-gh-secret' } as Env;
  const ctx = { waitUntil: () => {}, passThroughOnException: () => {} } as unknown as ExecutionContext;
  const body = JSON.stringify({ action: 'opened', pull_request: { title: 'reserve: WRK-03', user: { login: 'octocat' } } });

  const bad = await worker.fetch(
    new Request('https://workers.qrofessor.com/m/hub/github', { method: 'POST', body }),
    hubEnv,
    ctx
  );
  assert.equal(bad.status, 401);

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode('test-gh-secret'),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  const sig = 'sha256=' + Array.from(new Uint8Array(sigBuf)).map((b) => b.toString(16).padStart(2, '0')).join('');

  assert.equal(await verifyGithubSignature('test-gh-secret', body, sig), true);

  const ok = await worker.fetch(
    new Request('https://workers.qrofessor.com/m/hub/github', {
      method: 'POST',
      body,
      headers: { 'X-Hub-Signature-256': sig, 'X-GitHub-Event': 'pull_request', 'X-GitHub-Delivery': 'del-1' },
    }),
    hubEnv,
    ctx
  );
  assert.equal(ok.status, 200);
});

test('lab/hub/workers: refuses /topicid for non-admin users', async () => {
  const bot = createBot([basics, hubModule]);
  const { core, api } = fakeCore();
  const botCore = { ...core, bot };
  await handleMessage(bot.registry, fakeMessage('/topicid'), botCore);
  const texts = api.sent().map((p) => String(p.text));
  assert.match(texts[0] ?? '', /admins/i);
});
