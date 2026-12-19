import { describe, expect, it } from 'vitest';
import {
  CORE_ERROR_CODES,
  CORE_LIMITS,
  SchemaError,
  defineSchema,
  parseSchema,
  resolveLimits,
} from '@shubhamnavadiya/voice-flow-core';

describe('schema engine', () => {
  it('parses and compiles a valid schema with immutable fields and sets', () => {
    const res = parseSchema({
      id: 'valid_schema.v1',
      version: 1,
      fields: [
        { id: 'name', kind: 'string', label: 'Name', required: true, minLength: 1, maxLength: 50 },
        { id: 'pin', kind: 'string', label: 'Ref', sensitive: true },
        { id: 'tier', kind: 'enum', label: 'Tier', options: ['free', 'pro'], defaultValue: 'free' },
      ],
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.value.id).toBe('valid_schema.v1');
    expect(res.value.version).toBe(1);
    expect(res.value.fieldOrder).toEqual(['name', 'pin', 'tier']);
    expect(res.value.requiredFieldIds).toEqual(['name']);
    expect(res.value.sensitiveFieldIds.has('pin')).toBe(true);
    expect(Object.isFrozen(res.value.schema)).toBe(true);
    expect(Object.isFrozen(res.value.schema.fields)).toBe(true);
  });

  it('throws SchemaError from defineSchema on invalid configuration', () => {
    expect(() =>
      defineSchema({
        id: 'bad',
        version: 1,
        fields: [],
      }),
    ).toThrow(SchemaError);
  });

  it('rejects duplicate field IDs', () => {
    const res = parseSchema({
      id: 'dup',
      version: 1,
      fields: [
        { id: 'a', kind: 'string', label: 'A' },
        { id: 'a', kind: 'string', label: 'A2' },
      ],
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.detailCode).toBe(CORE_ERROR_CODES.DUPLICATE_FIELD);
  });

  it('rejects unknown field types and extra unknown properties', () => {
    const badKind = parseSchema({
      id: 'unknown-kind',
      version: 1,
      fields: [{ id: 'a', kind: 'regex', label: 'A' }],
    });
    expect(badKind.ok).toBe(false);

    const extraProp = parseSchema({
      id: 'extra-prop',
      version: 1,
      fields: [{ id: 'a', kind: 'string', label: 'A', validatorFn: 'alert(1)' }],
    });
    expect(extraProp.ok).toBe(false);
  });

  it('rejects unsupported constraints for field kinds and impossible bounds', () => {
    expect(
      parseSchema({
        id: 'str-minmax',
        version: 1,
        fields: [{ id: 'a', kind: 'string', label: 'A', min: 1 }],
      }).ok,
    ).toBe(false);

    expect(
      parseSchema({
        id: 'num-len',
        version: 1,
        fields: [{ id: 'a', kind: 'number', label: 'A', minLength: 1 }],
      }).ok,
    ).toBe(false);

    expect(
      parseSchema({
        id: 'bad-bounds',
        version: 1,
        fields: [{ id: 'a', kind: 'integer', label: 'A', min: 10, max: 5 }],
      }).ok,
    ).toBe(false);

    expect(
      parseSchema({
        id: 'bad-len-bounds',
        version: 1,
        fields: [{ id: 'a', kind: 'string', label: 'A', minLength: 10, maxLength: 5 }],
      }).ok,
    ).toBe(false);

    expect(
      parseSchema({
        id: 'maxlen-over-limit',
        version: 1,
        fields: [
          {
            id: 'a',
            kind: 'string',
            label: 'A',
            maxLength: CORE_LIMITS.MAX_STRING_VALUE_LENGTH + 1,
          },
        ],
      }).ok,
    ).toBe(false);

    expect(
      parseSchema({
        id: 'str-options',
        version: 1,
        fields: [{ id: 'a', kind: 'string', label: 'A', options: ['x'] }],
      }).ok,
    ).toBe(false);
  });

  it('rejects missing or duplicate enum options and invalid default values', () => {
    const missingOpts = parseSchema({
      id: 'enum-no-opts',
      version: 1,
      fields: [{ id: 'e', kind: 'enum', label: 'E' }],
    });
    expect(missingOpts.ok).toBe(false);

    const dupOpts = parseSchema({
      id: 'enum-dup',
      version: 1,
      fields: [{ id: 'e', kind: 'enum', label: 'E', options: ['x', 'x'] }],
    });
    expect(dupOpts.ok).toBe(false);
    if (!dupOpts.ok) {
      expect(dupOpts.error.detailCode).toBe(CORE_ERROR_CODES.DUPLICATE_ENUM_OPTION);
    }

    const badDefault = parseSchema({
      id: 'bad-default',
      version: 1,
      fields: [{ id: 'age', kind: 'integer', label: 'Age', min: 18, defaultValue: 10 }],
    });
    expect(badDefault.ok).toBe(false);
    if (!badDefault.ok) {
      expect(badDefault.error.detailCode).toBe(CORE_ERROR_CODES.INVALID_DEFAULT);
    }
  });

  it('rejects unsafe identifiers, excessive field count, and invalid schema ID', () => {
    const unsafeId = parseSchema({
      id: 'safe',
      version: 1,
      fields: [{ id: 'constructor', kind: 'string', label: 'Bad' }],
    });
    expect(unsafeId.ok).toBe(false);
    if (!unsafeId.ok) {
      expect(unsafeId.error.detailCode).toBe(CORE_ERROR_CODES.UNSAFE_FIELD_ID);
    }

    const badSchemaId = parseSchema({
      id: '123-invalid',
      version: 1,
      fields: [{ id: 'ok', kind: 'string', label: 'OK' }],
    });
    expect(badSchemaId.ok).toBe(false);
    if (!badSchemaId.ok) {
      expect(badSchemaId.error.detailCode).toBe(CORE_ERROR_CODES.UNSAFE_FIELD_ID);
    }

    const tooManyFields = parseSchema({
      id: 'many',
      version: 1,
      fields: Array.from({ length: CORE_LIMITS.MAX_FIELDS + 1 }, (_, i) => ({
        id: `f_${String(i)}`,
        kind: 'string',
        label: 'F',
      })),
    });
    expect(tooManyFields.ok).toBe(false);
  });

  it('clamps custom limits strictly below default ceilings', () => {
    const limits = resolveLimits({ maxFields: 5, maxPayloadBytes: 999999999, maxIdLength: 0 });
    expect(limits.maxFields).toBe(5);
    expect(limits.maxPayloadBytes).toBe(CORE_LIMITS.MAX_PAYLOAD_BYTES);
    expect(limits.maxIdLength).toBe(CORE_LIMITS.MAX_ID_LENGTH);
  });
});
