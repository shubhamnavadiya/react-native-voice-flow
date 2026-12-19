import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = process.cwd();
const coreDir = resolve(root, 'packages/core');
const tempDir = mkdtempSync(join(tmpdir(), 'vf-core-smoke-'));

try {
  // Pack @shubhamnavadiya/voice-flow-core into tempDir (no publish, no workspace pollution)
  const pnpmBin = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
  execFileSync(pnpmBin, ['pack', '--pack-destination', tempDir], {
    cwd: coreDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  const pkg = JSON.parse(readFileSync(resolve(coreDir, 'package.json'), 'utf8'));
  const tgzName = `shubhamnavadiya-voice-flow-core-${pkg.version}.tgz`;
  const tgzPath = join(tempDir, tgzName);
  if (!existsSync(tgzPath)) {
    throw new Error(`Expected tarball not found: ${tgzPath}`);
  }

  // Extract tarball manually via tar (built-in on Windows 10/11 & Linux) and verify files
  const extractDir = join(tempDir, 'extracted');
  mkdirSync(extractDir, { recursive: true });
  execFileSync('tar', ['-xzf', tgzPath, '-C', extractDir], { stdio: 'inherit' });

  const pkgRoot = join(extractDir, 'package');
  const distIndex = join(pkgRoot, 'dist/index.js');
  const distDts = join(pkgRoot, 'dist/index.d.ts');
  if (!existsSync(distIndex) || !existsSync(distDts)) {
    throw new Error('Tarball missing dist/index.js or dist/index.d.ts');
  }

  // Provide the declared zod dependency offline from the workspace so ESM resolves
  // identically to a real consumer install without requiring network access.
  const workspaceZod = resolve(coreDir, 'node_modules/zod');
  const extractedNodeModules = join(pkgRoot, 'node_modules');
  mkdirSync(extractedNodeModules, { recursive: true });
  cpSync(workspaceZod, join(extractedNodeModules, 'zod'), { recursive: true, dereference: true });

  // Verify packed exports resolve and behave cleanly via isolated consumer script
  const smokeScript = join(tempDir, 'smoke.mjs');
  writeFileSync(
    smokeScript,
    `
import { defineSchema, createFormEngine, CORE_PACKAGE_INFO } from ${JSON.stringify(`file://${distIndex.replace(/\\/g, '/')}`)};
if (CORE_PACKAGE_INFO.status !== 'core-engine-ready') {
  throw new Error('Unexpected status: ' + CORE_PACKAGE_INFO.status);
}
const schema = defineSchema({
  id: 'smoke',
  version: 1,
  fields: [{ id: 'name', kind: 'string', label: 'Name', required: true }],
});
const engine = createFormEngine({ schema, sessionId: 'smoke-1' });
engine.setField('name', 'Tarball Smoke');
engine.requestReview();
engine.confirmReview();
const sub = engine.prepareSubmission();
if (!sub.ok || sub.value.values.name !== 'Tarball Smoke') {
  throw new Error('Smoke submission failed');
}
console.log('Tarball smoke test passed for', CORE_PACKAGE_INFO.name, CORE_PACKAGE_INFO.version);
`,
  );

  execFileSync(process.execPath, [smokeScript], { stdio: 'inherit' });
  console.log(`Tarball integrity verified: ${tgzName}`);
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
