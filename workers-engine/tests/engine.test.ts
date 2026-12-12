import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBot } from '../src/engine/bot';
import { defineModule } from '../src/engine/module';
import { requireAdmin } from '../src/engine/admin';
import { allowedUpdates } from '../src/handlers';
import { useBot } from '../src/lib/context';
import { handleMessage } from '../src/core/dispatcher';
import { basics } from '../src/modules/basics';
import { forgetUser } from '../src/modules/basics/forget';
import { runSchedule } from '../src/schedules';
import { runBatch } from '../src/tasks';
import type { TaskMessage } from '../src/tasks/queue';
import type { Env } from '../src/env';
import { fakeCore, fakeDb, fakeMessage } from './fixtures/telegram';

const dummyModule = (name: string) => defineModule({ name, register() {} });

test('createBot rejects bad and duplicate module, command, task and endpoint names', () => {
  assert.throws(() => createBot([dummyModule('BadName')]), /kebab-case/);
  assert.throws(() => createBot([dummyModule('x')]), /kebab-case/);
  assert.throws(() => createBot([dummyModule('alpha'), dummyModule('alpha')]), /listed twice/);

  assert.throws(
    () => createBot([defineModule({ name: 'bad-cmd', commands: [{ command: 'Bad-Cmd', description: { tr: 'a', en: 'a' } }], register() {} })]),
    /command "Bad-Cmd"/,
  );
  assert.throws(
    () => createBot([
      defineModule({ name: 'm-one', commands: [{ command: 'ping', description: { tr: 'a', en: 'a' } }], register() {} }),
      defineModule({ name: 'm-two', commands: [{ command: 'ping', description: { tr: 'b', en: 'b' } }], register() {} }),
    ]),
    /command "ping"/,
  );
  assert.throws(
    () => createBot([
      defineModule({ name: 't-one', tasks: { job: async () => {} }, register() {} }),
      defineModule({ name: 't-two', tasks: { job: async () => {} }, register() {} }),
    ]),
    /task "job"/,
  );
  assert.throws(
    () => createBot([
      defineModule({ name: 'e-one', endpoints: { list: async () => ({}) }, register() {} }),
      defineModule({ name: 'e-two', endpoints: { list: async () => ({}) }, register() {} }),
    ]),
    /endpoint "list"/,
  );
});

test('allowedUpdates includes core updates and module-registered types', () => {
  const base = createBot([basics]);
  assert.deepEqual(allowedUpdates(base), ['callback_query', 'inline_query', 'message', 'my_chat_member']);

  const extra = createBot([
    basics,
    defineModule({
      name: 'edit-mod',
      register(r) { r.onUpdate('edited_message', async () => {}); },
    }),
  ]);
  assert.ok(allowedUpdates(extra).includes('edited_message'));
});

test('requireAdmin: closed without token, 401 on bad token, 200 on right token, 429 on 11th try', async () => {
  const handler = requireAdmin(async () => new Response('ok', { status: 200 }));
  const ctx = { waitUntil() {}, passThroughOnException() {}, props: {} } as unknown as ExecutionContext;
  const counts = new Map<string, number>();
  const db = {
    prepare() {
      let key = '';
      const bound = {
        bind(...args: unknown[]) { key = String(args[0] ?? ''); return bound; },
        async first<T>() {
          const n = (counts.get(key) ?? 0) + 1;
          counts.set(key, n);
          return { hits: n } as T;
        },
      };
      return bound;
    },
  } as unknown as D1Database;
  const makeReq = (auth?: string, ip = '203.0.113.5') =>
    new Request('https://bot.example/admin/tg/webhook', {
      headers: { 'cf-connecting-ip': ip, ...(auth ? { authorization: auth } : {}) },
    });

  const noTokenEnv = { ADMIN_TOKEN: '', DB: db } as unknown as Env;
  assert.equal((await handler(makeReq('Bearer secret'), noTokenEnv, ctx, {})).status, 401);

  const env = { ADMIN_TOKEN: 'top-secret', DB: db } as unknown as Env;
  assert.equal((await handler(makeReq(undefined, '203.0.113.10'), env, ctx, {})).status, 401);
  assert.equal((await handler(makeReq('Bearer wrong', '203.0.113.10'), env, ctx, {})).status, 401);
  assert.equal((await handler(makeReq('Bearer top-secret', '203.0.113.10'), env, ctx, {})).status, 200);

  // Exhaust 10 tries for a fresh IP; the 11th returns 429.
  for (let i = 0; i < 10; i++) {
    const res = await handler(makeReq('Bearer wrong', '203.0.113.99'), env, ctx, {});
    assert.equal(res.status, 401);
  }
  const limited = await handler(makeReq('Bearer top-secret', '203.0.113.99'), env, ctx, {});
  assert.equal(limited.status, 429);
});

test('forgetUser runs module forget hooks and deletes engine rows', async () => {
  const forgotten: number[] = [];
  const failingMod = defineModule({
    name: 'failing-mod',
    register() {},
    async forget() { throw new Error('module error should not stop cleanup'); },
  });
  const mod = defineModule({
    name: 'notes',
    register() {},
    async forget(_db, userId) { forgotten.push(userId); },
  });
  const bot = createBot([basics, failingMod, mod]);
  const db = fakeDb();
  await forgetUser(bot, db as unknown as D1Database, 777);

  assert.deepEqual(forgotten, [777]);
  const sqls = db.statements.map((s) => s.sql);
  assert.ok(sqls.some((s) => /DELETE FROM profiles/.test(s)));
  assert.ok(sqls.some((s) => /DELETE FROM sessions/.test(s)));
  assert.ok(sqls.some((s) => /DELETE FROM users/.test(s)));
});

test('/help and /privacy list module lines', async () => {
  const mod = defineModule({
    name: 'audit-log',
    commands: [{ command: 'audit', description: { tr: 'Denetim', en: 'Audit summary' } }],
    register(r) { r.onCommand('audit', (c) => c.reply('ok')); },
    privacy: { en: 'Audit entries (auto-purged after 7 days)', tr: 'Denetim kayıtları' },
  });
  const bot = createBot([basics, mod]);
  const { core, api } = fakeCore();
  const botCore = { ...core, bot };

  await handleMessage(bot.registry, fakeMessage('/help'), botCore);
  await handleMessage(bot.registry, fakeMessage('/privacy'), botCore);

  const texts = api.sent().map((p) => String(p.text));
  assert.match(texts[0] ?? '', /\/audit — Audit summary/);
  assert.match(texts[1] ?? '', /Audit entries \(auto-purged after 7 days\)/);
});

test('runSchedule fans out to every job on a cron and survives one failing job', async () => {
  let secondRan = false;
  const bot = createBot([
    basics,
    defineModule({
      name: 'cron-a',
      register() {},
      schedules: { '*/5 * * * *': async () => { throw new Error('boom'); } },
    }),
    defineModule({
      name: 'cron-b',
      register() {},
      schedules: { '*/5 * * * *': async () => { secondRan = true; } },
    }),
  ]);
  useBot(bot);
  const env = { TELEGRAM_BOT_TOKEN: 't', DB: fakeDb() } as unknown as Env;
  const ctx = { waitUntil() {}, passThroughOnException() {}, props: {} } as unknown as ExecutionContext;
  await runSchedule({ cron: '*/5 * * * *', scheduledTime: 0, noRetry() {} }, env, ctx);
  assert.equal(secondRan, true);
});

test('runBatch acks unknown task names without throwing', async () => {
  useBot(createBot([basics]));
  let acked = false;
  const batch = {
    queue: 'tasks',
    messages: [{
      id: 'm1',
      timestamp: new Date(),
      attempts: 1,
      body: { name: 'nonexistent-task', input: {}, enqueuedAt: 0 } satisfies TaskMessage,
      ack() { acked = true; },
      retry() {},
    }],
    ackAll() {},
    retryAll() {},
  } as unknown as MessageBatch<TaskMessage>;
  const env = { TELEGRAM_BOT_TOKEN: 't', DB: fakeDb() } as unknown as Env;
  const ctx = { waitUntil() {}, passThroughOnException() {}, props: {} } as unknown as ExecutionContext;
  await runBatch(batch, env, ctx);
  assert.equal(acked, true);
});
