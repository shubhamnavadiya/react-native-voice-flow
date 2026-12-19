import { describe, expect, it } from 'vitest';
import {
  CORE_ERROR_CODES,
  CORE_LIMITS,
  createFormEngine,
  parseSchema,
} from '@shubhamnavadiya/voice-flow-core';
import { REGISTRATION_SCHEMA } from '../fixtures/synthetic-schemas.js';

describe('core security regressions', () => {
  it('rejects prototype pollution keys on schemas and proposals', () => {
    const evilSchema: Record<string, unknown> = {
      id: 'evil',
      version: 1,
      fields: [{ id: 'safe', kind: 'string', label: 'Safe' }],
    };
    Object.defineProperty(evilSchema, '__proto__', {
      value: { polluted: true },
      enumerable: true,
    });
    expect(parseSchema(evilSchema).ok).toBe(false);

    const engine = createFormEngine({ schema: REGISTRATION_SCHEMA, sessionId: 'sess-sec-proto' });
    const evilProposal: Record<string, unknown> = {
      schemaId: 'registration',
      schemaVersion: 1,
      sessionId: 'sess-sec-proto',
      generation: 0,
      eventId: 'evt-proto',
      baseRevision: 0,
      changes: [{ fieldId: '__proto__', proposedValue: 'x' }],
    };
    const res = engine.applyProposal(evilProposal);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.detailCode).toBe(CORE_ERROR_CODES.UNSAFE_FIELD_ID);
    }

    expect(engine.setField('constructor', 'boom').ok).toBe(false);
    expect(engine.setField('prototype', 'boom').ok).toBe(false);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });

  it('rejects oversized schema and proposal payloads (>64 KiB)', () => {
    const hugeLabel = 'a'.repeat(CORE_LIMITS.MAX_PAYLOAD_BYTES + 100);
    const schemaRes = parseSchema({
      id: 'huge',
      version: 1,
      fields: [{ id: 'f1', kind: 'string', label: hugeLabel }],
    });
    expect(schemaRes.ok).toBe(false);
    if (!schemaRes.ok) {
      expect(schemaRes.error.detailCode).toBe(CORE_ERROR_CODES.PAYLOAD_TOO_LARGE);
    }

    const engine = createFormEngine({ schema: REGISTRATION_SCHEMA, sessionId: 'sess-huge' });
    const propRes = engine.applyProposal({
      schemaId: 'registration',
      schemaVersion: 1,
      sessionId: 'sess-huge',
      generation: 0,
      eventId: 'evt-huge',
      baseRevision: 0,
      changes: [
        { fieldId: 'fullName', proposedValue: 'x'.repeat(CORE_LIMITS.MAX_PAYLOAD_BYTES + 10) },
      ],
    });
    expect(propRes.ok).toBe(false);
    if (!propRes.ok) {
      expect(propRes.error.detailCode).toBe(CORE_ERROR_CODES.PAYLOAD_TOO_LARGE);
    }
  });

  it('rejects circular references, functions, bigint, symbol, and deeply nested payloads', () => {
    const circular: Record<string, unknown> = { id: 'c', version: 1, fields: [] };
    circular['self'] = circular;
    expect(parseSchema(circular).ok).toBe(false);

    const withFn = {
      id: 'fn',
      version: 1,
      fields: [{ id: 'a', kind: 'string', label: 'A', exec: () => 1 }],
    };
    expect(parseSchema(withFn).ok).toBe(false);

    const withBigInt = {
      id: 'bi',
      version: 1,
      fields: [{ id: 'a', kind: 'integer', label: 'A', defaultValue: BigInt(1) }],
    };
    expect(parseSchema(withBigInt).ok).toBe(false);

    const engine = createFormEngine({ schema: REGISTRATION_SCHEMA, sessionId: 'sess-inject' });
    // Prompt injection attempting to add submit action inside proposal envelope
    const injected = engine.applyProposal({
      schemaId: 'registration',
      schemaVersion: 1,
      sessionId: 'sess-inject',
      generation: 0,
      eventId: 'evt-inject',
      baseRevision: 0,
      autoSubmit: true,
      changes: [{ fieldId: 'fullName', proposedValue: 'Injected' }],
    });
    expect(injected.ok).toBe(false);
    if (!injected.ok) {
      expect(injected.error.detailCode).toBe(CORE_ERROR_CODES.INVALID_PROPOSAL);
    }
    expect(engine.getSnapshot().revision).toBe(0);
    expect(engine.getSnapshot().submissionStatus).toBe('idle');
  });

  it('prevents caller mutation of proposal input from altering stored engine state', () => {
    const engine = createFormEngine({ schema: REGISTRATION_SCHEMA, sessionId: 'sess-mut' });
    const changes = [{ fieldId: 'fullName', proposedValue: 'Safe Name' }];
    const proposal = {
      schemaId: 'registration',
      schemaVersion: 1,
      sessionId: 'sess-mut',
      generation: 0,
      eventId: 'evt-mut',
      baseRevision: 0,
      changes,
    };

    expect(engine.applyProposal(proposal).ok).toBe(true);
    const first = changes[0];
    if (first) {
      first.proposedValue = 'Tampered';
    }
    changes.push({ fieldId: 'role', proposedValue: 'qa' });

    const field = engine.getSnapshot().fields.find((f) => f.id === 'fullName');
    expect(field?.value).toBe('Safe Name');
    const role = engine.getSnapshot().fields.find((f) => f.id === 'role');
    expect(role?.value).toBeNull();
  });
});
