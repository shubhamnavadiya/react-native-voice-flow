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
const mockDir = resolve(root, 'packages/adapter-mock');
const tempDir = mkdtempSync(join(tmpdir(), 'vf-phase2-smoke-'));

function packAndExtract(pkgDir, targetName) {
  const pnpmBin = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
  execFileSync(pnpmBin, ['pack', '--pack-destination', tempDir], {
    cwd: pkgDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  const pkg = JSON.parse(readFileSync(resolve(pkgDir, 'package.json'), 'utf8'));
  const tgzName = `${targetName}-${pkg.version}.tgz`;
  const tgzPath = join(tempDir, tgzName);
  if (!existsSync(tgzPath)) {
    throw new Error(`Expected tarball not found: ${tgzPath}`);
  }
  const dest = join(tempDir, targetName);
  mkdirSync(dest, { recursive: true });
  execFileSync('tar', ['-xzf', tgzPath, '-C', dest], { stdio: 'inherit' });
  return join(dest, 'package');
}

try {
  const corePkgRoot = packAndExtract(coreDir, 'shubhamnavadiya-voice-flow-core');
  const mockPkgRoot = packAndExtract(mockDir, 'shubhamnavadiya-voice-flow-adapter-mock');

  // Wire offline node_modules consumer matching real npm install layout (no network required)
  const consumerDir = join(tempDir, 'consumer');
  const scopeDir = join(consumerDir, 'node_modules/@shubhamnavadiya');
  mkdirSync(scopeDir, { recursive: true });
  cpSync(corePkgRoot, join(scopeDir, 'voice-flow-core'), { recursive: true });
  cpSync(mockPkgRoot, join(scopeDir, 'voice-flow-adapter-mock'), { recursive: true });
  cpSync(resolve(coreDir, 'node_modules/zod'), join(consumerDir, 'node_modules/zod'), {
    recursive: true,
    dereference: true,
  });

  writeFileSync(
    join(consumerDir, 'package.json'),
    JSON.stringify({ name: 'vf-phase2-consumer-smoke', private: true, type: 'module' }, null, 2),
  );

  const scriptPath = join(consumerDir, 'run-smoke.mjs');
  writeFileSync(
    scriptPath,
    `
import { createConversationController, defineSchema, CORE_PACKAGE_INFO } from '@shubhamnavadiya/voice-flow-core';
import { createMockProvider, REGISTRATION_SCENARIO, ADAPTER_MOCK_INFO } from '@shubhamnavadiya/voice-flow-adapter-mock';

if (CORE_PACKAGE_INFO.status !== 'core-engine-ready') throw new Error('Bad core status');
if (ADAPTER_MOCK_INFO.status !== 'mock-ready') throw new Error('Bad mock status');
if (ADAPTER_MOCK_INFO.supportsSpeechRecognition !== false) throw new Error('Unexpected speech claim');

const schema = defineSchema({
  id: 'tarball-conv',
  version: 1,
  fields: [
    { id: 'fullName', kind: 'string', label: 'Full name', required: true },
    { id: 'email', kind: 'email', label: 'Email', required: true },
    { id: 'city', kind: 'string', label: 'City', required: true },
  ],
});

const ctrl = createConversationController({
  schema,
  provider: createMockProvider({ scenario: REGISTRATION_SCENARIO }),
  sessionId: 'tarball-sess',
});

await ctrl.start();
await ctrl.sendText('My name is Alex Example');
await ctrl.sendText('My email is alex@example.com and city is Pune');
ctrl.acceptProposal('fullName');
ctrl.acceptProposal('email');
ctrl.acceptProposal('city');
ctrl.requestReview();
ctrl.confirmReview();
const sub = ctrl.prepareSubmission();
if (!sub.ok || sub.value.values.fullName !== 'Alex Example') {
  throw new Error('Tarball conversation submission failed');
}
await ctrl.stop();
await ctrl.dispose();
console.log('Phase 2 tarball smoke test passed for @shubhamnavadiya/voice-flow-core + @shubhamnavadiya/voice-flow-adapter-mock');
`,
  );

  execFileSync(process.execPath, [scriptPath], { cwd: consumerDir, stdio: 'inherit' });
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
