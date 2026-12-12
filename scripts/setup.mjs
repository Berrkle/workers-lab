#!/usr/bin/env node
/**
 * Calls POST /admin/tg/setup on a deployed (or local `wrangler dev`) Worker using ADMIN_TOKEN.
 * Usage: npm run setup -- <base-url> [path-to-.dev.vars]
 *   e.g. npm run setup -- https://my-bot.you.workers.dev bots/my-bot/workers/.dev.vars
 */
import { existsSync, readFileSync } from 'node:fs';

const urlArg = process.argv[2] || process.env.PUBLIC_URL;
if (!urlArg) {
  console.error('Usage: npm run setup -- <base-url> [path-to-.dev.vars]');
  process.exit(1);
}

let adminToken = process.env.ADMIN_TOKEN || '';
const varsFile = process.argv[3];
if (!adminToken && varsFile && existsSync(varsFile)) {
  for (const line of readFileSync(varsFile, 'utf8').split(/\r?\n/)) {
    const m = /^\s*ADMIN_TOKEN\s*=\s*(.+?)\s*$/.exec(line);
    if (m) { adminToken = m[1].replace(/^['"]|['"]$/g, ''); break; }
  }
}

if (!adminToken) {
  console.error('ADMIN_TOKEN is required (env ADMIN_TOKEN or in the .dev.vars file).');
  process.exit(1);
}

const target = `${urlArg.replace(/\/+$/, '')}/admin/tg/setup`;
const res = await fetch(target, {
  method: 'POST',
  headers: { authorization: `Bearer ${adminToken}` },
});
const text = await res.text();
console.log(`${res.status} ${res.statusText}`);
try {
  console.log(JSON.stringify(JSON.parse(text), null, 2));
} catch {
  console.log(text);
}
if (!res.ok) process.exit(1);
