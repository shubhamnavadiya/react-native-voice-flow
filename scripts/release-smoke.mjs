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
const outDir = resolve(root, 'release-artifacts');
const manifestPath = join(outDir, 'manifest.json');

if (!existsSync(manifestPath)) {
  console.error('Missing release-artifacts/manifest.json. Run "pnpm release:pack" first.');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const tempDir = mkdtempSync(join(tmpdir(), 'vf-release-consumer-'));

function extractTarball(tgzName, destRoot) {
  const tgzPath = join(outDir, tgzName);
  if (!existsSync(tgzPath)) {
    throw new Error(`Missing tarball: ${tgzPath}`);
  }
  mkdirSync(destRoot, { recursive: true });
  execFileSync('tar', ['-xzf', tgzPath, '-C', destRoot], { stdio: 'inherit' });
  return join(destRoot, 'package');
}

try {
  const consumerDir = join(tempDir, 'consumer');
  const scopeDir = join(consumerDir, 'node_modules/@shubhamnavadiya');
  mkdirSync(scopeDir, { recursive: true });

  const byName = new Map(manifest.artifacts.map((a) => [a.name, a]));
  const coreTar = byName.get('@shubhamnavadiya/voice-flow-core');
  const mockTar = byName.get('@shubhamnavadiya/voice-flow-adapter-mock');
  const rnTar = byName.get('@shubhamnavadiya/react-native-voice-flow');
  if (!coreTar || !mockTar || !rnTar) {
    throw new Error('Expected core, adapter-mock, and react-native artifacts in manifest.json');
  }

  // Extract ONLY from the candidate tarballs — zero workspace links or registry fetches
  cpSync(
    extractTarball(coreTar.tarball, join(tempDir, 'core')),
    join(scopeDir, 'voice-flow-core'),
    {
      recursive: true,
    },
  );
  cpSync(
    extractTarball(mockTar.tarball, join(tempDir, 'mock')),
    join(scopeDir, 'voice-flow-adapter-mock'),
    {
      recursive: true,
    },
  );
  cpSync(
    extractTarball(rnTar.tarball, join(tempDir, 'rn')),
    join(scopeDir, 'react-native-voice-flow'),
    {
      recursive: true,
    },
  );

  // Provide external runtime & peer deps locally to keep smoke test 100% offline
  const copies = [
    [resolve(root, 'packages/core/node_modules/zod'), 'zod'],
    [resolve(root, 'packages/react-native/node_modules/react'), 'react'],
    [resolve(root, 'packages/react-native/node_modules/react-native'), 'react-native'],
    [resolve(root, 'packages/react-native/node_modules/@types/react'), '@types/react'],
  ];
  for (const [src, target] of copies) {
    if (!existsSync(src)) {
      throw new Error(`Missing local dependency for offline consumer smoke test: ${src}`);
    }
    const dest = join(consumerDir, 'node_modules', target);
    mkdirSync(join(dest, '..'), { recursive: true });
    cpSync(src, dest, { recursive: true, dereference: true });
  }

  writeFileSync(
    join(consumerDir, 'package.json'),
    JSON.stringify(
      { name: 'vf-independent-beta-consumer', private: true, type: 'module' },
      null,
      2,
    ),
  );

  // 1. Node ESM runtime smoke test for core + adapter-mock
  const runtimeScript = join(consumerDir, 'smoke-runtime.mjs');
  writeFileSync(
    runtimeScript,
    `
import {
  CORE_PACKAGE_INFO,
  createConversationController,
  defineSchema,
} from '@shubhamnavadiya/voice-flow-core';
import {
  ADAPTER_MOCK_INFO,
  REGISTRATION_SCENARIO,
  createMockProvider,
} from '@shubhamnavadiya/voice-flow-adapter-mock';

if (CORE_PACKAGE_INFO.version !== '${coreTar.version}') {
  throw new Error('Core version mismatch: ' + CORE_PACKAGE_INFO.version);
}
if (ADAPTER_MOCK_INFO.version !== '${mockTar.version}') {
  throw new Error('Mock version mismatch: ' + ADAPTER_MOCK_INFO.version);
}
if (ADAPTER_MOCK_INFO.supportsSpeechRecognition !== false) {
  throw new Error('Mock must not claim speech recognition');
}

const schema = defineSchema({
  id: 'consumer-reg',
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
  sessionId: 'consumer-smoke-1',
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
  throw new Error('Consumer submission failed');
}
await ctrl.stop();
await ctrl.dispose();
console.log('Node ESM runtime consumer smoke PASSED (core + adapter-mock @ ${coreTar.version}).');
`,
  );

  execFileSync(process.execPath, [runtimeScript], { cwd: consumerDir, stdio: 'inherit' });

  // 2. Strict TypeScript declaration resolution smoke test covering all 3 packages
  writeFileSync(
    join(consumerDir, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'NodeNext',
          moduleResolution: 'NodeNext',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          types: [],
        },
        include: ['consumer.tsx'],
      },
      null,
      2,
    ),
  );

  writeFileSync(
    join(consumerDir, 'consumer.tsx'),
    `
import { defineSchema, CORE_PACKAGE_INFO } from '@shubhamnavadiya/voice-flow-core';
import { createMockProvider, REGISTRATION_SCENARIO, ADAPTER_MOCK_INFO } from '@shubhamnavadiya/voice-flow-adapter-mock';
import {
  ConversationPanel,
  REACT_NATIVE_PACKAGE_INFO,
  ReviewSummary,
  VoiceForm,
  useVoiceForm,
} from '@shubhamnavadiya/react-native-voice-flow';

const schema = defineSchema({
  id: 'consumer-rn',
  version: 1,
  fields: [{ id: 'fullName', kind: 'string', label: 'Full name', required: true }],
});

export function ConsumerApp() {
  const form = useVoiceForm({
    schema,
    provider: createMockProvider({ scenario: REGISTRATION_SCENARIO }),
  });
  void CORE_PACKAGE_INFO.version;
  void ADAPTER_MOCK_INFO.version;
  void REACT_NATIVE_PACKAGE_INFO.version;
  return (
    <>
      <ConversationPanel controller={form} />
      <VoiceForm controller={form} />
      <ReviewSummary controller={form} />
    </>
  );
}
`,
  );

  const tscBin = resolve(root, 'node_modules/typescript/bin/tsc');
  execFileSync(process.execPath, [tscBin, '-p', join(consumerDir, 'tsconfig.json')], {
    cwd: consumerDir,
    stdio: 'inherit',
  });
  console.log(
    `TypeScript declaration consumer smoke PASSED (core + adapter-mock + react-native @ ${rnTar.version}).`,
  );
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
