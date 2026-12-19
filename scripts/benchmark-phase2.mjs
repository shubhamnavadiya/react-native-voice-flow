import { cpus, platform, release, totalmem } from 'node:os';
import { performance } from 'node:perf_hooks';
import { createMockProvider, defineMockScenario } from '../packages/adapter-mock/dist/index.js';
import {
  createConversationController,
  defineSchema,
  projectProviderContext,
  routeProviderEvent,
} from '../packages/core/dist/index.js';

function makeSchema(fieldCount) {
  const fields = [];
  for (let i = 0; i < fieldCount; i++) {
    const mod = i % 4;
    if (mod === 0) {
      fields.push({
        id: `f_${String(i)}`,
        kind: 'string',
        label: `F ${String(i)}`,
        required: i < fieldCount / 2,
      });
    } else if (mod === 1) {
      fields.push({
        id: `f_${String(i)}`,
        kind: 'integer',
        label: `F ${String(i)}`,
        required: i < fieldCount / 2,
        min: 0,
        max: 1000,
      });
    } else if (mod === 2) {
      fields.push({
        id: `f_${String(i)}`,
        kind: 'boolean',
        label: `F ${String(i)}`,
        required: false,
      });
    } else {
      fields.push({
        id: `f_${String(i)}`,
        kind: 'enum',
        label: `F ${String(i)}`,
        required: false,
        options: ['a', 'b', 'c'],
      });
    }
  }
  return defineSchema({ id: `p2_bench_${String(fieldCount)}`, version: 1, fields });
}

function measure(name, warmup, iterations, fn) {
  for (let i = 0; i < warmup; i++) fn(i);
  const samples = new Array(iterations);
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    fn(warmup + i);
    samples[i] = performance.now() - start;
  }
  samples.sort((a, b) => a - b);
  return {
    name,
    medianMs: Number((samples[Math.floor(iterations * 0.5)] ?? 0).toFixed(4)),
    p95Ms: Number(
      (samples[Math.min(iterations - 1, Math.floor(iterations * 0.95))] ?? 0).toFixed(4),
    ),
  };
}

const WARMUP = 30;
const ITERATIONS = 200;
const cpuInfo = cpus()[0];

console.log('Phase 2 Benchmark Environment:');
console.log(
  JSON.stringify(
    {
      node: process.version,
      os: `${platform()} ${release()}`,
      cpu: cpuInfo ? cpuInfo.model : 'unknown',
      logicalCores: cpus().length,
      totalMemoryGiB: Number((totalmem() / 1024 ** 3).toFixed(2)),
      warmup: WARMUP,
      iterations: ITERATIONS,
    },
    null,
    2,
  ),
);

const scenario = defineMockScenario({
  id: 'bench-scenario',
  steps: [
    {
      input: 'single',
      events: [{ kind: 'proposal', changes: [{ fieldId: 'f_0', value: 'hello' }] }],
    },
    {
      input: 'multi',
      events: [
        {
          kind: 'proposal',
          changes: [
            { fieldId: 'f_0', value: 'hello' },
            { fieldId: 'f_1', value: 42 },
            { fieldId: 'f_2', value: false },
            { fieldId: 'f_3', value: 'a' },
          ],
        },
      ],
    },
  ],
});

for (const count of [10, 30, 100]) {
  const schema = makeSchema(count);
  const ctrl = createConversationController({
    schema,
    provider: createMockProvider({ scenario }),
    sessionId: `bench-${String(count)}`,
  });
  await ctrl.start();
  const baseSnap = ctrl.getSnapshot();

  const results = [
    measure(`context.project (${count})`, WARMUP, ITERATIONS, () => {
      projectProviderContext(schema, baseSnap.form, []);
    }),
    measure(`controller.snapshot (${count})`, WARMUP, ITERATIONS, () => {
      ctrl.getSnapshot();
    }),
    measure(`router.message (${count})`, WARMUP, ITERATIONS, () => {
      routeProviderEvent(
        { type: 'message', sessionId: `bench-${String(count)}`, generation: 0, text: 'hi' },
        {
          engine: { applyProposal: () => ({ ok: true, value: baseSnap.form }) },
          activeSessionId: `bench-${String(count)}`,
          activeGeneration: 0,
          limits: {
            maxFields: 100,
            maxIdLength: 256,
            maxLabelLength: 256,
            maxStringValueLength: 4096,
            maxPayloadBytes: 65536,
            maxEventIdCache: 200,
          },
          onPartialTranscript: () => undefined,
          onFinalTranscript: () => undefined,
          onMessage: () => undefined,
          onWarning: () => undefined,
          onProviderStatus: () => undefined,
          onConnected: () => undefined,
          onDisconnected: () => undefined,
          onError: () => undefined,
          onEnded: () => undefined,
          onProposalRejected: () => undefined,
        },
      );
    }),
  ];

  await ctrl.sendText('single');
  await ctrl.sendText('multi');
  await ctrl.dispose();

  console.log(`\nResults for ${count} fields:`);
  console.table(results);
}

// 20 repeated session lifecycles
const schema30 = makeSchema(30);
const loopStart = performance.now();
for (let i = 0; i < 20; i++) {
  const ctrl = createConversationController({
    schema: schema30,
    provider: createMockProvider({ scenario }),
    sessionId: `loop-${String(i)}`,
  });
  await ctrl.start();
  await ctrl.sendText('single');
  await ctrl.stop();
  await ctrl.dispose();
}
console.log(
  `\n20 repeated session lifecycles completed in ${(performance.now() - loopStart).toFixed(2)} ms`,
);
