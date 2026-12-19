import { describe, expect, it } from 'vitest';
import {
  CORE_ERROR_CODES,
  createFormEngine,
  defineSchema,
  type CoreEvent,
} from '@shubhamnavadiya/voice-flow-core';
import { REGISTRATION_SCHEMA } from '../fixtures/synthetic-schemas.js';

describe('form engine and event bus', () => {
  it('initializes immutable defaults, handles manual set/clear/progress, and isolates instances', () => {
    const a = createFormEngine({ schema: REGISTRATION_SCHEMA, sessionId: 'sess-a' });
    const b = createFormEngine({ schema: REGISTRATION_SCHEMA, sessionId: 'sess-b' });

    const snapA0 = a.getSnapshot();
    expect(snapA0.revision).toBe(0);
    expect(snapA0.sessionId).toBe('sess-a');
    expect(snapA0.progress.totalRequired).toBe(5);
    expect(snapA0.progress.completedRequired).toBe(1); // acceptUpdates default false is valid
    expect(a.getMissingFields()).toEqual(['fullName', 'email', 'age', 'role']);
    expect(Object.isFrozen(snapA0)).toBe(true);
    expect(Object.isFrozen(snapA0.fields)).toBe(true);

    const setRes = a.setField('fullName', 'Ada Demo');
    expect(setRes.ok).toBe(true);
    expect(a.getSnapshot().revision).toBe(1);
    expect(b.getSnapshot().revision).toBe(0); // complete instance isolation
    expect(snapA0.revision).toBe(0); // previous snapshot unchanged

    const clearRes = a.clearField('fullName');
    expect(clearRes.ok).toBe(true);
    expect(a.getSnapshot().revision).toBe(2);
    expect(a.getMissingFields()).toContain('fullName');
  });

  it('computes progress accurately when schema has zero required fields', () => {
    const optionalOnly = defineSchema({
      id: 'opt-only',
      version: 1,
      fields: [{ id: 'note', kind: 'string', label: 'Note', maxLength: 10 }],
    });
    const engine = createFormEngine({ schema: optionalOnly, sessionId: 'sess-opt' });
    expect(engine.getSnapshot().progress).toEqual({
      totalRequired: 0,
      completedRequired: 0,
      percentage: 100,
    });

    engine.setField('note', 'this-is-way-too-long');
    expect(engine.getSnapshot().progress.percentage).toBe(0);
    expect(engine.getValidationErrors().length).toBe(1);
  });

  it('dispatches ordered events, isolates listener exceptions, and cleans up on unsubscribe/dispose', () => {
    const engine = createFormEngine({
      schema: REGISTRATION_SCHEMA,
      sessionId: 'sess-evt',
      clock: { now: () => 1700000000000 },
    });

    const received: CoreEvent[] = [];
    const unsubscribeFaulty = engine.subscribe(() => {
      throw new Error('faulty subscriber');
    });
    const unsubscribeMain = engine.subscribe((event) => {
      received.push(event);
    });

    engine.setField('fullName', 'Grace Demo');
    expect(received.map((e) => e.type)).toEqual(['field.updated', 'field.validated']);

    // Idempotent unsubscribe
    unsubscribeMain();
    unsubscribeMain();
    unsubscribeFaulty();
    engine.setField('fullName', 'Alan Demo');
    expect(received.length).toBe(2);

    // Rejected actions emit error event without mutating revision
    const beforeRev = engine.getSnapshot().revision;
    const errRes = engine.setField('nonExistent', 'x');
    expect(errRes.ok).toBe(false);
    if (!errRes.ok) {
      expect(errRes.error.detailCode).toBe(CORE_ERROR_CODES.UNKNOWN_FIELD);
    }
    expect(engine.getSnapshot().revision).toBe(beforeRev);

    // Reset increments generation and clears revision
    const resetRes = engine.reset('sess-evt-2');
    expect(resetRes.ok).toBe(true);
    expect(engine.getSnapshot().generation).toBe(1);
    expect(engine.getSnapshot().sessionId).toBe('sess-evt-2');
    expect(engine.getSnapshot().revision).toBe(0);

    // Idempotent dispose blocks further operations
    engine.dispose();
    engine.dispose();
    const afterDispose = engine.setField('fullName', 'Blocked');
    expect(afterDispose.ok).toBe(false);
    if (!afterDispose.ok) {
      expect(afterDispose.error.detailCode).toBe(CORE_ERROR_CODES.SESSION_DISPOSED);
    }
    expect(engine.reset().ok).toBe(false);
  });
});
