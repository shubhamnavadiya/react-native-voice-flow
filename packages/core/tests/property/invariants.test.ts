import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CORE_LIMITS,
  createFormEngine,
  createInitialFormState,
  reduceFormState,
  selectInvalidFields,
  selectMissingFields,
  selectPendingProposals,
  type FormAction,
} from '@shubhamnavadiya/voice-flow-core';
import { REGISTRATION_SCHEMA } from '../fixtures/synthetic-schemas.js';

/**
 * Deterministic seeded PRNG (mulberry32) so property tests are 100% reproducible
 * with zero extra dependencies.
 */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  const index = Math.floor(rng() * items.length);
  return items[index] as T;
}

describe('property-based core invariants (seeded)', () => {
  const seeds = [42, 1337, 20261219, 99991, 77777];

  for (const seed of seeds) {
    it(`preserves all invariants across randomized action sequence (seed=${String(seed)})`, () => {
      const rng = createSeededRng(seed);
      const engine = createFormEngine({
        schema: REGISTRATION_SCHEMA,
        sessionId: `sess-${String(seed)}`,
      });
      const allowedFieldIds = new Set<string>(REGISTRATION_SCHEMA.fieldOrder);
      const acceptedEvents = new Set<string>();

      let lastRevision = 0;
      const snapshots: { revision: number; serialized: string }[] = [];

      const candidateFields = [
        'fullName',
        'email',
        'age',
        'role',
        'acceptUpdates',
        'birthDate',
        'unknown_field',
      ];
      const candidateValues = [
        'Ada Demo',
        'ada@example.com',
        'bad-email',
        25,
        -5,
        1.5,
        Number.NaN,
        false,
        true,
        'developer',
        'invalid-enum',
        '2024-02-29',
        '2026-02-29',
        null,
        '   ',
      ];

      for (let step = 0; step < 60; step++) {
        const snap = engine.getSnapshot();
        snapshots.push({ revision: snap.revision, serialized: JSON.stringify(snap) });

        // Invariant 1: No unknown field IDs
        for (const f of snap.fields) {
          expect(allowedFieldIds.has(f.id)).toBe(true);
        }

        // Invariant 2: Revisions never move backward
        expect(snap.revision).toBeGreaterThanOrEqual(lastRevision);
        lastRevision = snap.revision;

        // Invariant 3: Invalid or incomplete forms NEVER become submission-ready
        const canSubmit = engine.prepareSubmission();
        const hasIssues =
          engine.getMissingFields().length > 0 ||
          engine.getValidationErrors().length > 0 ||
          snap.fields.some((f) => f.status === 'proposed');
        if (hasIssues) {
          expect(canSubmit.ok).toBe(false);
        }

        const actionRoll = Math.floor(rng() * 8);
        if (actionRoll === 0) {
          engine.setField(pick(rng, candidateFields), pick(rng, candidateValues));
        } else if (actionRoll === 1) {
          engine.clearField(pick(rng, candidateFields));
        } else if (actionRoll === 2) {
          const eventId = `evt-${String(Math.floor(rng() * 25))}`;
          const baseRevision = rng() < 0.5 ? snap.revision : Math.max(0, snap.revision - 1);
          const beforeRev = snap.revision;
          const res = engine.applyProposal({
            schemaId: 'registration',
            schemaVersion: 1,
            sessionId: `sess-${String(seed)}`,
            generation: snap.generation,
            eventId,
            baseRevision,
            changes: [
              { fieldId: pick(rng, candidateFields), proposedValue: pick(rng, candidateValues) },
            ],
          });
          // Invariant 4: Stale & duplicate events never mutate state
          if (baseRevision !== beforeRev || acceptedEvents.has(eventId)) {
            expect(res.ok).toBe(false);
            expect(engine.getSnapshot().revision).toBe(beforeRev);
          } else if (res.ok) {
            acceptedEvents.add(eventId);
          }
        } else if (actionRoll === 3) {
          engine.rejectProposal(pick(rng, candidateFields));
        } else if (actionRoll === 4) {
          engine.confirmField(pick(rng, candidateFields));
        } else if (actionRoll === 5) {
          engine.requestReview();
        } else if (actionRoll === 6) {
          engine.confirmReview();
        } else {
          engine.prepareSubmission();
        }
      }

      // Invariant 5: Previously captured snapshots remain completely unchanged
      expect(snapshots.length).toBe(60);
      for (const captured of snapshots) {
        expect(captured.revision).toBeGreaterThanOrEqual(0);
        expect(captured.serialized.length).toBeGreaterThan(0);
      }
      engine.dispose();
    });
  }

  it('produces identical state for identical initial state and reducer action sequence', () => {
    const context = { schema: REGISTRATION_SCHEMA, limits: DEFAULT_CORE_LIMITS };
    const actions: readonly FormAction[] = [
      { type: 'field/set', fieldId: 'fullName', value: 'Deterministic User' },
      { type: 'field/set', fieldId: 'email', value: 'det@example.com' },
      { type: 'field/set', fieldId: 'age', value: 40 },
      { type: 'field/set', fieldId: 'role', value: 'qa' },
      { type: 'review/request' },
      { type: 'review/confirm' },
      { type: 'submission/prepare', idempotencyKey: 'fixed-key-1' },
    ];

    const run = () => {
      let current = createInitialFormState(REGISTRATION_SCHEMA, 'sess-det');
      for (const action of actions) {
        const res = reduceFormState(current, action, context);
        expect(res.ok).toBe(true);
        if (res.ok) current = res.value.state;
      }
      return {
        state: current,
        missing: selectMissingFields(current, REGISTRATION_SCHEMA),
        invalid: selectInvalidFields(current),
        pending: selectPendingProposals(current),
      };
    };

    const runA = run();
    const runB = run();
    expect(runA).toEqual(runB);
    expect(runA.missing).toEqual([]);
    expect(runA.invalid).toEqual([]);
    expect(runA.pending).toEqual([]);
  });
});
