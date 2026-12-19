import { cpus, platform, release, totalmem } from 'node:os';
import { performance } from 'node:perf_hooks';
import { createFormEngine, defineSchema, parseSchema } from '../packages/core/dist/index.js';

function makeSchema(fieldCount) {
  const fields = [];
  for (let i = 0; i < fieldCount; i++) {
    const mod = i % 4;
    if (mod === 0) {
      fields.push({
        id: `field_${String(i)}`,
        kind: 'string',
        label: `String field ${String(i)}`,
        required: i < fieldCount / 2,
        minLength: 1,
        maxLength: 120,
      });
    } else if (mod === 1) {
      fields.push({
        id: `field_${String(i)}`,
        kind: 'integer',
        label: `Integer field ${String(i)}`,
        required: i < fieldCount / 2,
        min: 0,
        max: 1000,
      });
    } else if (mod === 2) {
      fields.push({
        id: `field_${String(i)}`,
        kind: 'boolean',
        label: `Boolean field ${String(i)}`,
        required: false,
      });
    } else {
      fields.push({
        id: `field_${String(i)}`,
        kind: 'enum',
        label: `Enum field ${String(i)}`,
        required: false,
        options: ['alpha', 'beta', 'gamma'],
      });
    }
  }
  return { id: `bench_${String(fieldCount)}`, version: 1, fields };
}

function measure(name, warmup, iterations, fn) {
  for (let i = 0; i < warmup; i++) {
    fn(i);
  }
  const samples = new Array(iterations);
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    fn(warmup + i);
    samples[i] = performance.now() - start;
  }
  samples.sort((a, b) => a - b);
  const median = samples[Math.floor(iterations * 0.5)] ?? 0;
  const p95 = samples[Math.min(iterations - 1, Math.floor(iterations * 0.95))] ?? 0;
  return { name, medianMs: Number(median.toFixed(4)), p95Ms: Number(p95.toFixed(4)) };
}

const WARMUP = 50;
const ITERATIONS = 300;
const cpuInfo = cpus()[0];

console.log('Benchmark Environment:');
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

for (const count of [10, 30, 100]) {
  const raw = makeSchema(count);
  const compiled = defineSchema(raw);
  const engine = createFormEngine({ schema: compiled, sessionId: `bench-${String(count)}` });

  const results = [
    measure(`schema.parse (${count})`, WARMUP, ITERATIONS, () => {
      const res = parseSchema(raw);
      if (!res.ok) throw new Error('parse failed');
    }),
    measure(`engine.init (${count})`, WARMUP, ITERATIONS, (i) => {
      createFormEngine({ schema: compiled, sessionId: `init-${String(i)}` });
    }),
    measure(`field.set (${count})`, WARMUP, ITERATIONS, (i) => {
      const res = engine.setField('field_0', `value-${String(i)}`);
      if (!res.ok) throw new Error('set failed');
    }),
    measure(`proposal.multi5 (${count})`, WARMUP, ITERATIONS, (i) => {
      const snap = engine.getSnapshot();
      const res = engine.applyProposal({
        schemaId: compiled.id,
        schemaVersion: compiled.version,
        sessionId: snap.sessionId,
        generation: snap.generation,
        eventId: `evt-bench-${String(i)}`,
        baseRevision: snap.revision,
        changes: [
          { fieldId: 'field_0', proposedValue: `prop-${String(i)}` },
          { fieldId: 'field_1', proposedValue: i % 500 },
          { fieldId: 'field_2', proposedValue: i % 2 === 0 },
          { fieldId: 'field_3', proposedValue: 'alpha' },
          { fieldId: 'field_4', proposedValue: `note-${String(i)}` },
        ],
      });
      if (!res.ok) throw new Error(`proposal failed: ${res.error.detailCode}`);
    }),
    measure(`selectors.missing+progress (${count})`, WARMUP, ITERATIONS, () => {
      engine.getMissingFields();
      const _progress = engine.getSnapshot().progress;
      return _progress;
    }),
    measure(`review.request (${count})`, WARMUP, ITERATIONS, () => {
      const res = engine.requestReview();
      if (!res.ok) throw new Error('review failed');
    }),
  ];

  console.log(`\nResults for ${count} fields:`);
  console.table(results);
  engine.dispose();
}
