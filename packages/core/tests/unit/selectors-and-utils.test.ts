import { describe, expect, it } from 'vitest';
import {
  CORE_ERROR_CODES,
  DEFAULT_CORE_LIMITS,
  createFormEngine,
  createInitialFormState,
  createSequentialIdGenerator,
  createValidatorRegistry,
  reduceFormState,
  selectCanConfirmReview,
  selectCanPrepareSubmission,
  selectCanRequestReview,
  selectConfirmedFields,
  selectRequiredFieldCount,
  validateFieldValue,
} from '@shubhamnavadiya/voice-flow-core';
import { CoreEventBus } from '../../src/events/event.bus.js';
import {
  checkJsonSafety,
  deepFreeze,
  estimateUtf8Bytes,
  toSafeFrozenRecord,
} from '../../src/utils/safe-data.js';
import { REGISTRATION_SCHEMA } from '../fixtures/synthetic-schemas.js';

describe('selectors, ports, utils, and validator edge cases', () => {
  it('exercises all form selectors across editing, review, and confirmed states', () => {
    const context = { schema: REGISTRATION_SCHEMA, limits: DEFAULT_CORE_LIMITS };
    let state = createInitialFormState(REGISTRATION_SCHEMA, 'sess-sel');

    expect(selectRequiredFieldCount(REGISTRATION_SCHEMA)).toBe(5);
    expect(selectConfirmedFields(state)).toEqual(['acceptUpdates']);
    expect(selectCanRequestReview(state)).toBe(true);
    expect(selectCanConfirmReview(state, REGISTRATION_SCHEMA)).toBe(false);
    expect(selectCanPrepareSubmission(state, REGISTRATION_SCHEMA)).toBe(false);

    const steps = [
      { type: 'field/set' as const, fieldId: 'fullName', value: 'Ada Selector' },
      { type: 'field/set' as const, fieldId: 'email', value: 'ada@example.com' },
      { type: 'field/set' as const, fieldId: 'age', value: 31 },
      { type: 'field/set' as const, fieldId: 'role', value: 'developer' },
      { type: 'review/request' as const },
    ];
    for (const action of steps) {
      const res = reduceFormState(state, action, context);
      expect(res.ok).toBe(true);
      if (res.ok) state = res.value.state;
    }

    expect(selectCanConfirmReview(state, REGISTRATION_SCHEMA)).toBe(true);
    expect(selectCanPrepareSubmission(state, REGISTRATION_SCHEMA)).toBe(false);

    const confirmed = reduceFormState(state, { type: 'review/confirm' }, context);
    expect(confirmed.ok).toBe(true);
    if (!confirmed.ok) return;
    state = confirmed.value.state;

    expect(selectCanPrepareSubmission(state, REGISTRATION_SCHEMA)).toBe(true);

    // Disposed state blocks review/confirm/submission
    const disposed = reduceFormState(state, { type: 'session/dispose' }, context);
    expect(disposed.ok).toBe(true);
    if (disposed.ok) {
      expect(selectCanRequestReview(disposed.value.state)).toBe(false);
      expect(selectCanConfirmReview(disposed.value.state, REGISTRATION_SCHEMA)).toBe(false);
      expect(selectCanPrepareSubmission(disposed.value.state, REGISTRATION_SCHEMA)).toBe(false);
    }
  });

  it('supports sequential IDs with and without prefix and event bus listener count', () => {
    const gen = createSequentialIdGenerator('test');
    expect(gen.nextId()).toBe('test-1');
    expect(gen.nextId('sub')).toBe('test-sub-2');

    const bus = new CoreEventBus();
    expect(bus.getListenerCount()).toBe(0);
    const off = bus.subscribe(() => undefined);
    expect(bus.getListenerCount()).toBe(1);
    off();
    expect(bus.getListenerCount()).toBe(0);
  });

  it('calculates UTF-8 byte lengths, rejects deep nesting/non-plain objects, and handles cyclic freeze safely', () => {
    expect(estimateUtf8Bytes('abc')).toBe(3);
    expect(estimateUtf8Bytes('é')).toBe(2); // 2-byte UTF-8
    expect(estimateUtf8Bytes('स')).toBe(3); // 3-byte UTF-8
    expect(estimateUtf8Bytes('😀')).toBe(4); // surrogate pair

    // Deep nesting rejection
    let deep: Record<string, unknown> = { leaf: true };
    for (let i = 0; i < 12; i++) {
      deep = { child: deep };
    }
    expect(checkJsonSafety(deep, 64 * 1024, 5)).toEqual({ ok: false, reason: 'max_depth' });

    // Non-plain object (Date) rejection
    expect(checkJsonSafety({ when: new Date() }, 1024)).toEqual({
      ok: false,
      reason: 'non_json_value',
    });

    // Non-finite number rejection
    expect(checkJsonSafety({ n: Number.POSITIVE_INFINITY }, 1024)).toEqual({
      ok: false,
      reason: 'non_json_value',
    });

    // Cyclic deepFreeze terminates safely
    const cyclic: Record<string, unknown> = { a: 1 };
    cyclic['self'] = cyclic;
    expect(Object.isFrozen(deepFreeze(cyclic))).toBe(true);

    // toSafeFrozenRecord ignores forbidden keys
    const safeRec = toSafeFrozenRecord([
      ['ok', 1],
      ['__proto__', 2],
      ['constructor', 3],
    ]);
    expect(safeRec['ok']).toBe(1);
    expect(Object.prototype.hasOwnProperty.call(safeRec, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(safeRec, 'constructor')).toBe(false);
  });

  it('covers email/phone/date empty, type, and length edge cases plus multiple custom validators', () => {
    const emailSpec = {
      id: 'email',
      kind: 'email' as const,
      label: 'Email',
      required: false,
      minLength: 6,
      maxLength: 20,
    };
    expect(validateFieldValue(emailSpec, '   ').valid).toBe(true);
    expect(validateFieldValue(emailSpec, 'a@b.c').errors[0]?.code).toBe(
      CORE_ERROR_CODES.MIN_LENGTH,
    );
    expect(validateFieldValue(emailSpec, 'very-long-address@example.com').errors[0]?.code).toBe(
      CORE_ERROR_CODES.MAX_LENGTH,
    );
    expect(validateFieldValue(emailSpec, 'a'.repeat(5000)).errors[0]?.code).toBe(
      CORE_ERROR_CODES.MAX_LENGTH,
    );

    const phoneSpec = {
      id: 'phone',
      kind: 'phone' as const,
      label: 'Phone',
      required: true,
      minLength: 8,
      maxLength: 16,
    };
    expect(validateFieldValue(phoneSpec, 12345).errors[0]?.code).toBe(
      CORE_ERROR_CODES.INVALID_TYPE,
    );
    expect(validateFieldValue(phoneSpec, '   ').errors[0]?.code).toBe(
      CORE_ERROR_CODES.REQUIRED_FIELD,
    );
    expect(validateFieldValue(phoneSpec, '+12345').errors[0]?.code).toBe(
      CORE_ERROR_CODES.MIN_LENGTH,
    );
    expect(validateFieldValue(phoneSpec, '+12345678901234567').errors[0]?.code).toBe(
      CORE_ERROR_CODES.MAX_LENGTH,
    );

    const dateSpec = { id: 'dt', kind: 'date' as const, label: 'Date', required: false };
    expect(validateFieldValue(dateSpec, 20261219).errors[0]?.code).toBe(
      CORE_ERROR_CODES.INVALID_TYPE,
    );
    expect(validateFieldValue(dateSpec, '   ').valid).toBe(true);

    const registry = createValidatorRegistry();
    registry.registerFieldValidator('name', () => ({ valid: true }));
    registry.registerFieldValidator('name', () => ({
      valid: false,
      errors: [
        {
          code: CORE_ERROR_CODES.CUSTOM_VALIDATOR_FAILED,
          message: 'Second validator failed.',
          recoverable: true,
        },
      ],
    }));
    registry.registerKindValidator('string', () => ({ valid: true }));
    registry.registerKindValidator('string', () => ({ valid: true }));

    const engine = createFormEngine({
      schema: REGISTRATION_SCHEMA,
      sessionId: 'sess-val-multi',
      validatorRegistry: registry,
    });
    expect(engine.setField('fullName', 'Ada').ok).toBe(true);
    engine.dispose();
  });
});
