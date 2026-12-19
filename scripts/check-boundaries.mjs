import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = process.cwd();
const errors = [];

const corePkgPath = resolve(root, 'packages/core/package.json');
const corePkg = JSON.parse(readFileSync(corePkgPath, 'utf8'));

const forbiddenCoreDeps = [
  'react',
  'react-native',
  'expo',
  'openai',
  'livekit-client',
  '@livekit/react-native',
  '@pipecat-ai/client-js',
  'redux',
  '@reduxjs/toolkit',
  'zustand',
];

for (const section of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
  const deps = corePkg[section] ?? {};
  for (const depName of Object.keys(deps)) {
    if (
      forbiddenCoreDeps.includes(depName) ||
      depName.startsWith('expo-') ||
      depName.startsWith('@livekit/') ||
      depName.startsWith('@pipecat-ai/')
    ) {
      errors.push(`packages/core/package.json (${section}) contains forbidden dep: ${depName}`);
    }
  }
}

const forbiddenSourcePatterns = [
  { regex: /from\s+['"](react|react-native|expo|openai|node:)/, label: 'forbidden import' },
  {
    regex: /require\s*\(\s*['"](react|react-native|expo|openai|node:)/,
    label: 'forbidden require',
  },
  { regex: /\beval\s*\(/, label: 'eval()' },
  { regex: /\bnew\s+Function\b/, label: 'new Function()' },
];

function walkTs(dir) {
  const files = [];
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkTs(full));
    } else if (entry.isFile() && /\.(ts|tsx|js|mjs)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

for (const file of walkTs(resolve(root, 'packages/core/src'))) {
  const content = readFileSync(file, 'utf8');
  for (const pattern of forbiddenSourcePatterns) {
    if (pattern.regex.test(content)) {
      errors.push(`${file} matches ${pattern.label}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Boundary check FAILED:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('Boundary check passed: packages/core is pure and free of forbidden dependencies.');
