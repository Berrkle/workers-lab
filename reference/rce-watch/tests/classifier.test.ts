import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateItem } from '../src/classifier';
import { parseCveV5Json } from '../src/sources/githubRepos';
import { formatTelegramAlert } from '../src/telegram';
import type { AdvisoryItem } from '../src/types';

function makeItem(overrides: Partial<AdvisoryItem>): AdvisoryItem {
  return {
    id: 'CVE-2026-99999',
    cveId: 'CVE-2026-99999',
    source: 'cvelistV5',
    title: 'Test Advisory',
    description: '',
    cwes: [],
    affectedProducts: [],
    references: [],
    pocUrls: [],
    ...overrides,
  };
}

test('detects Windows RCE and notifies', () => {
  const item = makeItem({
    title: 'Microsoft Windows SMBv3 Remote Code Execution Vulnerability',
    description: 'An unauthenticated attacker can execute arbitrary code over the network.',
    cvssScore: 9.8,
    cwes: ['CWE-94'],
    affectedProducts: ['Microsoft Windows Server 2022'],
  });
  const res = evaluateItem(item);
  assert.equal(res.shouldNotify, true);
  assert.deepEqual(res.platforms, ['windows']);
  assert.equal(res.isRce, true);
  assert.equal(res.isVeryCritical, true);
});

test('detects Android, iOS, and macOS advisories', () => {
  const android = evaluateItem(
    makeItem({
      title: 'Android Media Framework RCE',
      description: 'Remote code execution in Android System component.',
      cvssScore: 8.8,
      affectedProducts: ['Google Android 15'],
    }),
  );
  assert.equal(android.shouldNotify, true);
  assert.deepEqual(android.platforms, ['android']);

  const ios = evaluateItem(
    makeItem({
      title: 'Apple iOS & iPadOS WebKit Zero-Day',
      description: 'Actively exploited in the wild on iPhone and iPad devices.',
      cvssScore: 8.8,
      affectedProducts: ['Apple iOS 18'],
    }),
  );
  assert.equal(ios.shouldNotify, true);
  assert.deepEqual(ios.platforms, ['ios']);

  const macos = evaluateItem(
    makeItem({
      title: 'macOS XNU Kernel Command Injection',
      description: 'Allows local or remote command injection on macOS Sequoia.',
      cwes: ['CWE-78'],
      affectedProducts: ['Apple macOS'],
    }),
  );
  assert.equal(macos.shouldNotify, true);
  assert.deepEqual(macos.platforms, ['macos']);
});

test('does not false-positive X Window System as Windows', () => {
  const item = makeItem({
    title: 'X Window System low-severity info leak',
    description: 'Minor memory disclosure in X-Windows server.',
    cvssScore: 4.3,
  });
  const res = evaluateItem(item);
  assert.deepEqual(res.platforms, []);
  assert.equal(res.shouldNotify, false);
});

test('notifies on very critical RCE even for non-desktop platforms', () => {
  const item = makeItem({
    title: 'Ivanti Connect Secure Pre-Auth RCE',
    description: 'Unauthenticated remote code execution via unsafe deserialization.',
    cvssScore: 9.8,
    cwes: ['CWE-502'],
    affectedProducts: ['Ivanti Connect Secure'],
  });
  const res = evaluateItem(item);
  assert.equal(res.shouldNotify, true);
  assert.equal(res.isRce, true);
  assert.equal(res.isVeryCritical, true);
});

test('ignores low/medium non-RCE noise on Android/Windows and non-critical Linux bugs', () => {
  const androidMedium = evaluateItem(
    makeItem({
      title: 'Android Settings UI minor information disclosure',
      description: 'Local information disclosure with medium impact.',
      cvssScore: 5.3,
      affectedProducts: ['Android'],
    }),
  );
  assert.equal(androidMedium.shouldNotify, false);

  const linuxMediumRce = evaluateItem(
    makeItem({
      title: 'Obscure CLI tool authenticated command injection',
      description: 'Requires local admin privileges to trigger command injection.',
      cvssScore: 6.5,
      cwes: ['CWE-78'],
    }),
  );
  assert.equal(linuxMediumRce.isRce, true);
  assert.equal(linuxMediumRce.isVeryCritical, false);
  assert.equal(linuxMediumRce.shouldNotify, false);
});

test('parses CVEProject cvelistV5 JSON format', () => {
  const parsed = parseCveV5Json({
    cveMetadata: {
      cveId: 'CVE-2026-12345',
      datePublished: '2026-12-11T10:00:00Z',
      state: 'PUBLISHED',
    },
    containers: {
      cna: {
        title: 'Example Windows RCE',
        descriptions: [{ lang: 'en', value: 'Remote code execution in Windows service <script>.' }],
        affected: [{ vendor: 'Microsoft', product: 'Windows 11' }],
        problemTypes: [{ descriptions: [{ cweId: 'CWE-94' }] }],
        metrics: [{ cvssV3_1: { baseScore: 9.8, baseSeverity: 'CRITICAL' } }],
        references: [{ url: 'https://github.com/example/poc', tags: ['exploit'] }],
      },
    },
  });

  if (!parsed) throw new Error('Expected parsed item');
  assert.equal(parsed.cveId, 'CVE-2026-12345');
  assert.equal(parsed.cvssScore, 9.8);
  assert.deepEqual(parsed.cwes, ['CWE-94']);
  assert.deepEqual(parsed.pocUrls, ['https://github.com/example/poc']);

  const match = evaluateItem(parsed);
  const msg = formatTelegramAlert(parsed, match);
  assert.match(msg, /🪟 Windows/);
  assert.match(msg, /CVE-2026-12345/);
  assert.match(msg, /&lt;script&gt;/);
  assert.match(msg, /PoC \/ Exploit Linkleri/);
});
