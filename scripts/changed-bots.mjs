#!/usr/bin/env node
/**
 * Lists bot slugs under bots/<slug>/ that changed between base and head refs
 * (or all bots when --all is passed). Useful for matrix CI jobs.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);

const jsonOut = args.includes('--json');
const allMode = args.includes('--all');

function getFlag(name) {
  const idx = args.indexOf(name);
  return idx !== -1 ? args[idx + 1] : undefined;
}

function listAllBots() {
  const botsDir = join(root, 'bots');
  if (!existsSync(botsDir)) return [];
  return readdirSync(botsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort();
}

let slugs;
if (allMode) {
  slugs = listAllBots();
} else {
  const base = getFlag('--base') ?? process.env.BASE_SHA;
  const head = getFlag('--head') ?? process.env.HEAD_SHA ?? 'HEAD';
  let changedFiles = [];
  try {
    if (base) {
      const out = execFileSync('git', ['diff', '--name-only', `${base}...${head}`], {
        cwd: root,
        encoding: 'utf8',
      });
      changedFiles = out.split(/\r?\n/).filter(Boolean);
    } else {
      const out = execFileSync('git', ['status', '--porcelain'], {
        cwd: root,
        encoding: 'utf8',
      });
      changedFiles = out
        .split(/\r?\n/)
        .filter(Boolean)
        .map((line) => line.slice(3).trim());
    }
  } catch {
    changedFiles = [];
  }

  const found = new Set();
  for (const file of changedFiles) {
    const m = /^bots\/([^/]+)\//.exec(file);
    if (m && !m[1].startsWith('_') && !m[1].startsWith('.')) {
      found.add(m[1]);
    }
  }
  slugs = [...found].sort();
}

if (jsonOut) {
  const entries = slugs.map((slug) => ({
    slug,
    workers: existsSync(join(root, 'bots', slug, 'workers', 'wrangler.jsonc')),
    tgcloud: existsSync(join(root, 'bots', slug, 'tgcloud', 'tgcloud.jsonc')),
  }));
  console.log(JSON.stringify(entries));
} else {
  for (const slug of slugs) console.log(slug);
}
