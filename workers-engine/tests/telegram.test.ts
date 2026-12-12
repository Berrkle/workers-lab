import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hex, hmacSha256 } from '../packages/edge/src/index';
import { parseCommand } from '../workers/telegram/src/core/command';
import { parseRemind } from '../workers/telegram/src/lib/reminders';
import { verifyInitData } from '../workers/telegram/src/bot/initdata';

test('parseCommand', () => {
  assert.deepEqual(parseCommand('/remind@MyBot 10m tea', 'mybot'), { name: 'remind', mention: 'MyBot', args: '10m tea', rawArgs: '10m tea' });
  assert.equal(parseCommand('/start@OtherBot', 'mybot'), null);
  assert.deepEqual(parseCommand('/HELP'), { name: 'help', mention: null, args: '', rawArgs: '' });
  assert.equal(parseCommand('hello'), null);
});

test('parseRemind', () => {
  assert.deepEqual(parseRemind('10m çay'), { seconds: 600, text: 'çay' });
  assert.deepEqual(parseRemind('2h  stand up'), { seconds: 7200, text: 'stand up' });
  assert.equal(parseRemind('5s too soon'), null);
  assert.equal(parseRemind('31d too far'), null);
  assert.equal(parseRemind('10m'), null);
});

const TOKEN = 'test-token-not-real';
async function sign(fields: Record<string, string>): Promise<string> {
  const check = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('\n');
  const hash = hex(await hmacSha256(await hmacSha256('WebAppData', TOKEN), check));
  return `tma ${new URLSearchParams({ ...fields, hash })}`;
}

test('verifyInitData: good, tampered, expired', async () => {
  const user = JSON.stringify({ id: 42, is_bot: false, first_name: 'Ada' });
  const now = String(Math.floor(Date.now() / 1000));
  const good = await sign({ auth_date: now, query_id: 'q1', user });
  assert.equal((await verifyInitData(good, TOKEN)).id, 42);

  const tampered = good.replace('Ada', 'Eve');
  await assert.rejects(verifyInitData(tampered, TOKEN), /signature/);
  await assert.rejects(verifyInitData(await sign({ auth_date: '1000', user }), TOKEN), /expired/);
  await assert.rejects(verifyInitData(null, TOKEN), /required/);
});
