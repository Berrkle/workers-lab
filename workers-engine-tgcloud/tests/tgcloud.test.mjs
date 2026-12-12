import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chunkText, escapeHtml } from '../tgcloud/lib/format.js';
import { inlineKeyboard } from '../tgcloud/lib/keyboard.js';
import { InputError, requireInt, requireText, requireUrl } from '../tgcloud/lib/validate.js';
import { rateLimit } from '../tgcloud/lib/ratelimit.js';
import { isAdmin, requireAdminChat } from '../tgcloud/lib/admin.js';
import { createMessageHandler } from '../tgcloud/handlers/message.js';
import { createCallbackHandler } from '../tgcloud/handlers/callback_query.js';
import { getProfile, MINI_APP_CSP } from '../tgcloud/endpoints/getProfile.js';

test('tgcloud lib/format: escapeHtml & chunkText', () => {
  assert.equal(escapeHtml('<script>"a&b"</script>'), '&lt;script&gt;&quot;a&amp;b&quot;&lt;/script&gt;');
  assert.deepEqual(chunkText('abcdef', 2), ['ab', 'cd', 'ef']);
});

test('tgcloud lib/keyboard: enforces 64-byte callback_data limit', () => {
  const kb = inlineKeyboard([[{ text: 'OK', data: 'ok:1' }]]);
  assert.equal(kb.inline_keyboard[0][0].callback_data, 'ok:1');
  assert.throws(() => inlineKeyboard([[{ text: 'Too long', data: 'x'.repeat(65) }]]), /64 bytes/);
});

test('tgcloud lib/validate: rejects bad URL, text, int', () => {
  assert.equal(requireText('  hi  ', 1, 10), 'hi');
  assert.throws(() => requireText('', 1, 10), InputError);
  assert.equal(requireUrl('https://example.com/a'), 'https://example.com/a');
  assert.throws(() => requireUrl('ftp://example.com'), InputError);
  assert.equal(requireInt('5', 1, 10), 5);
  assert.throws(() => requireInt('99', 1, 10), InputError);
});

test('tgcloud lib/ratelimit: allows up to limit then blocks', async () => {
  const map = new Map();
  const kv = {
    async get(k) { return map.get(k) ?? null; },
    async put(k, v) { map.set(k, v); },
  };
  assert.equal(await rateLimit(kv, 'u1', 2, 60), true);
  assert.equal(await rateLimit(kv, 'u1', 2, 60), true);
  assert.equal(await rateLimit(kv, 'u1', 2, 60), false);
});

test('tgcloud lib/admin: fail closed when empty', () => {
  assert.equal(isAdmin(42, ''), false);
  assert.equal(isAdmin(42, '10, 42'), true);
  assert.throws(() => requireAdminChat(42, '10'), /Admins only/);
});

test('tgcloud handlers: /privacy, /forget, and forget:confirm callback', async () => {
  const replies = [];
  let deleted = false;
  let hookRan = false;
  const onMsg = createMessageHandler({ privacyLines: ['Custom line'] });
  const onCb = createCallbackHandler({ forgetHooks: [async () => { hookRan = true; }] });

  const ctx = {
    message: { text: '/privacy', from: { id: 42 }, chat: { id: 42 } },
    reply: async (text, opts) => replies.push({ text, opts }),
  };
  await onMsg(ctx);
  assert.match(replies[0].text, /Custom line/);

  await onMsg({ ...ctx, message: { text: '/forget', from: { id: 42 }, chat: { id: 42 } } });
  assert.equal(replies[1].opts.reply_markup.inline_keyboard[0][0].callback_data, 'forget:confirm');

  await onCb({
    callback_query: { data: 'forget:confirm', from: { id: 42 } },
    db: { async deleteUser() { deleted = true; } },
    answerCallbackQuery: async () => {},
    reply: async (text) => replies.push({ text }),
  });
  assert.equal(hookRan, true);
  assert.equal(deleted, true);
});

test('tgcloud endpoints/getProfile: returns signed user and defines CSP', async () => {
  assert.match(MINI_APP_CSP, /https:\/\/telegram\.org/);
  const p = await getProfile({ user: { id: 7, first_name: 'Ada', username: 'ada' } });
  assert.equal(p.id, 7);
  assert.equal(p.via, 'miniapp');
  await assert.rejects(() => getProfile({}), /Unauthorized/);
});
