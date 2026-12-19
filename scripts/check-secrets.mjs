import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = process.cwd();
const errors = [];

const ignoreDirs = new Set(['node_modules', '.git', 'dist', 'coverage', '.pnpm-store', '.cache']);

const secretPatterns = [
  { regex: /\bsk-[A-Za-z0-9_-]{20,}\b/, label: 'OpenAI-style API key' },
  { regex: /\bAKIA[0-9A-Z]{16}\b/, label: 'AWS access key ID' },
  { regex: /\bghp_[A-Za-z0-9]{36}\b/, label: 'GitHub PAT' },
  { regex: /\bAIza[0-9A-Za-z_-]{35}\b/, label: 'Google API key' },
  { regex: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, label: 'Private key block' },
  {
    regex: /EXPO_PUBLIC_[A-Z0-9_]*(SECRET|KEY|TOKEN)[A-Z0-9_]*\s*=\s*(?!replace-)\S+/,
    label: 'EXPO_PUBLIC secret value',
  },
];

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (ignoreDirs.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (entry.isFile()) {
      const rel = relative(root, full).replace(/\\/g, '/');
      if (rel === 'scripts/check-secrets.mjs') continue;
      if (/\.(png|jpg|jpeg|gif|webp|ico|woff2?|ttf|zip|tgz)$/i.test(entry.name)) continue;
      if (
        entry.name === '.env' ||
        (entry.name.startsWith('.env.') && entry.name !== '.env.example')
      ) {
        errors.push(`Forbidden local env file present in workspace: ${rel}`);
        continue;
      }
      files.push(full);
    }
  }
  return files;
}

if (!existsSync(resolve(root, '.env.example'))) {
  errors.push('Missing .env.example');
}

for (const file of walk(root)) {
  const content = readFileSync(file, 'utf8');
  const rel = relative(root, file).replace(/\\/g, '/');
  for (const pattern of secretPatterns) {
    if (pattern.regex.test(content)) {
      errors.push(`${rel} matched potential secret pattern: ${pattern.label}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Secret scan FAILED:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('Secret scan passed: no known secret patterns detected.');
