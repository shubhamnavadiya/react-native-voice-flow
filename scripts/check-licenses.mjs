import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const pnpmBin = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';

if (!existsSync(resolve(root, 'LICENSE'))) {
  console.error('Missing root LICENSE file.');
  process.exit(1);
}
if (!existsSync(resolve(root, 'THIRD_PARTY_NOTICES.md'))) {
  console.error('Missing THIRD_PARTY_NOTICES.md.');
  process.exit(1);
}

const allowedSdkLicenses = new Set([
  'MIT',
  'ISC',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  '0BSD',
  'BlueOak-1.0.0',
  'CC0-1.0',
  '(MIT OR CC0-1.0)',
  '(MIT OR Apache-2.0)',
]);

const sdkPackages = [
  '@shubhamnavadiya/voice-flow-core',
  '@shubhamnavadiya/voice-flow-adapter-mock',
  '@shubhamnavadiya/react-native-voice-flow',
];
const errors = [];

for (const pkgName of sdkPackages) {
  const raw = execFileSync(pnpmBin, ['--filter', pkgName, 'licenses', 'list', '--prod', '--json'], {
    cwd: root,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  const parsed = raw.trim().length > 0 ? JSON.parse(raw) : {};
  const entries = [];
  for (const [license, list] of Object.entries(parsed)) {
    for (const item of list) {
      entries.push({ license, name: item.name, versions: item.versions });
      if (!allowedSdkLicenses.has(license)) {
        errors.push(
          `Disallowed/review-required runtime license in ${pkgName}: ${item.name} (${license})`,
        );
      }
    }
  }
  console.log(
    `SDK runtime licenses for ${pkgName}: ${entries.length === 0 ? 'none (zero external prod deps)' : entries.map((e) => `${e.name}@${e.versions.join(',')} (${e.license})`).join(', ')}`,
  );
}

// Report Expo demo transitive licenses separately (not shipped inside SDK tarballs)
const demoRaw = execFileSync(
  pnpmBin,
  ['--filter', 'voiceflow-expo-demo', 'licenses', 'list', '--prod', '--json'],
  { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' },
);
const demoParsed = demoRaw.trim().length > 0 ? JSON.parse(demoRaw) : {};
const demoSummary = Object.entries(demoParsed)
  .map(([lic, list]) => `${lic}: ${list.length}`)
  .sort()
  .join(', ');
console.log(`Expo demo transitive prod licenses (NOT shipped in SDK): ${demoSummary}`);

if (errors.length > 0) {
  console.error('\nLicense check FAILED:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('\nLicense check PASSED: shipped SDK runtime dependencies are permissive only.');
