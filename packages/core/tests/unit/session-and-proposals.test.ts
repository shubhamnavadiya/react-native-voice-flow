import { describe, expect, it } from 'vitest';
import {
  CORE_ERROR_CODES,
  canTransitionSession,
  createFormEngine,
  isSessionTerminal,
  transitionSession,
} from '@shubhamnavadiya/voice-flow-core';
import { REGISTRATION_SCHEMA } from '../fixtures/synthetic-schemas.js';

describe('session state machine', () => {
  it('enforces allowed transitions and rejects illegal ones', () => {
    expect(canTransitionSession('idle', 'start')).toBe(true);
    expect(transitionSession('idle', 'start')).toEqual({ ok: true, value: 'starting' });
    expect(transitionSession('starting', 'connected')).toEqual({ ok: true, value: 'active' });
    expect(transitionSession('active', 'pause')).toEqual({ ok: true, value: 'paused' });
    expect(transitionSession('paused', 'resume')).toEqual({ ok: true, value: 'starting' });
    expect(transitionSession('active', 'reconnect')).toEqual({ ok: true, value: 'reconnecting' });
    expect(transitionSession('reconnecting', 'reconnectSucceeded')).toEqual({
      ok: true,
      value: 'active',
    });
    expect(transitionSession('active', 'end')).toEqual({ ok: true, value: 'ending' });
    expect(transitionSession('ending', 'ended')).toEqual({ ok: true, value: 'ended' });
    expect(isSessionTerminal('ending')).toBe(true);
    expect(isSessionTerminal('ended')).toBe(true);
    expect(isSessionTerminal('active')).toBe(false);

    // Idempotent ending
    expect(transitionSession('ending', 'cancel')).toEqual({ ok: true, value: 'ending' });
    expect(transitionSession('ended', 'end')).toEqual({ ok: true, value: 'ended' });

    // Illegal transition
    const bad = transitionSession('idle', 'connected');
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.error.detailCode).toBe(CORE_ERROR_CODES.INVALID_TRANSITION);
    }
  });
});

describe('proposal engine', () => {
  it('applies valid multi-field proposal atomically and allows confirmation or rejection', () => {
    const engine = createFormEngine({ schema: REGISTRATION_SCHEMA, sessionId: 'sess-p1' });
    engine.setField('fullName', 'Original Name');
    const revBefore = engine.getSnapshot().revision;

    const proposalRes = engine.applyProposal({
      schemaId: 'registration',
      schemaVersion: 1,
      sessionId: 'sess-p1',
      generation: 0,
      eventId: 'evt-1',
      baseRevision: revBefore,
      changes: [
        { fieldId: 'fullName', proposedValue: 'Suggested Name' },
        { fieldId: 'age', proposedValue: 30 },
      ],
    });
    expect(proposalRes.ok).toBe(true);
    expect(engine.getSnapshot().revision).toBe(revBefore + 1);

    const nameField = engine.getSnapshot().fields.find((f) => f.id === 'fullName');
    expect(nameField?.status).toBe('proposed');
    expect(nameField?.confirmed).toBe(false);
    expect(nameField?.value).toBe('Suggested Name');

    // Rejecting restores previous confirmed manual value
    const rejectRes = engine.rejectProposal('fullName');
    expect(rejectRes.ok).toBe(true);
    const restored = engine.getSnapshot().fields.find((f) => f.id === 'fullName');
    expect(restored?.value).toBe('Original Name');
    expect(restored?.status).toBe('confirmed');
    expect(restored?.confirmed).toBe(true);

    // Rejecting when no proposal is pending fails cleanly
    const noPending = engine.rejectProposal('fullName');
    expect(noPending.ok).toBe(false);
    if (!noPending.ok) {
      expect(noPending.error.detailCode).toBe(CORE_ERROR_CODES.PROPOSAL_NOT_PENDING);
    }

    // Confirming valid proposed field moves it to confirmed
    expect(engine.confirmField('age').ok).toBe(true);
    expect(engine.getSnapshot().fields.find((f) => f.id === 'age')?.status).toBe('confirmed');
  });

  it('rejects duplicate events, stale revisions, mismatches, unknown fields, duplicate fields, and sensitive fields atomically', () => {
    const engine = createFormEngine({ schema: REGISTRATION_SCHEMA, sessionId: 'sess-sec' });

    const validBase = {
      schemaId: 'registration',
      schemaVersion: 1,
      sessionId: 'sess-sec',
      generation: 0,
      eventId: 'evt-ok',
      baseRevision: 0,
      changes: [{ fieldId: 'fullName', proposedValue: 'Valid Name' }],
    };
    expect(engine.applyProposal(validBase).ok).toBe(true);

    // Duplicate eventId
    const dupEvt = engine.applyProposal({ ...validBase, baseRevision: 1 });
    expect(dupEvt.ok).toBe(false);
    if (!dupEvt.ok) {
      expect(dupEvt.error.detailCode).toBe(CORE_ERROR_CODES.PROPOSAL_DUPLICATE_EVENT);
    }

    // Stale baseRevision
    const stale = engine.applyProposal({ ...validBase, eventId: 'evt-2', baseRevision: 0 });
    expect(stale.ok).toBe(false);
    if (!stale.ok) {
      expect(stale.error.detailCode).toBe(CORE_ERROR_CODES.PROPOSAL_STALE_REVISION);
    }

    // Schema mismatch
    const badSchema = engine.applyProposal({
      ...validBase,
      eventId: 'evt-3',
      baseRevision: 1,
      schemaVersion: 99,
    });
    expect(badSchema.ok).toBe(false);
    if (!badSchema.ok) {
      expect(badSchema.error.detailCode).toBe(CORE_ERROR_CODES.PROPOSAL_SCHEMA_MISMATCH);
    }

    // Session mismatch
    const badSession = engine.applyProposal({
      ...validBase,
      eventId: 'evt-4',
      baseRevision: 1,
      sessionId: 'other-session',
    });
    expect(badSession.ok).toBe(false);
    if (!badSession.ok) {
      expect(badSession.error.detailCode).toBe(CORE_ERROR_CODES.PROPOSAL_SESSION_MISMATCH);
    }

    // Generation mismatch
    const badGen = engine.applyProposal({
      ...validBase,
      eventId: 'evt-5',
      baseRevision: 1,
      generation: 5,
    });
    expect(badGen.ok).toBe(false);
    if (!badGen.ok) {
      expect(badGen.error.detailCode).toBe(CORE_ERROR_CODES.PROPOSAL_GENERATION_MISMATCH);
    }

    // Atomic rejection when one field is unknown (must not mutate age!)
    const unknownField = engine.applyProposal({
      ...validBase,
      eventId: 'evt-6',
      baseRevision: 1,
      changes: [
        { fieldId: 'age', proposedValue: 25 },
        { fieldId: 'ghostField', proposedValue: 'evil' },
      ],
    });
    expect(unknownField.ok).toBe(false);
    if (!unknownField.ok) {
      expect(unknownField.error.detailCode).toBe(CORE_ERROR_CODES.UNKNOWN_FIELD);
    }
    expect(engine.getSnapshot().fields.find((f) => f.id === 'age')?.value).toBeNull();

    // Duplicate fieldId inside single proposal
    const dupField = engine.applyProposal({
      ...validBase,
      eventId: 'evt-7',
      baseRevision: 1,
      changes: [
        { fieldId: 'age', proposedValue: 20 },
        { fieldId: 'age', proposedValue: 21 },
      ],
    });
    expect(dupField.ok).toBe(false);
    if (!dupField.ok) {
      expect(dupField.error.detailCode).toBe(CORE_ERROR_CODES.PROPOSAL_DUPLICATE_FIELD);
    }

    // Sensitive field blocked by default
    const sensitive = engine.applyProposal({
      ...validBase,
      eventId: 'evt-8',
      baseRevision: 1,
      changes: [{ fieldId: 'governmentIdSynthetic', proposedValue: 'SYNTH-0001' }],
    });
    expect(sensitive.ok).toBe(false);
    if (!sensitive.ok) {
      expect(sensitive.error.detailCode).toBe(CORE_ERROR_CODES.PROPOSAL_SENSITIVE_FIELD_BLOCKED);
    }

    // Opt-in policy allows sensitive field proposal
    const optInEngine = createFormEngine({
      schema: REGISTRATION_SCHEMA,
      sessionId: 'sess-opt',
      proposalPolicy: { allowSensitiveProviderProposals: true },
    });
    const allowed = optInEngine.applyProposal({
      schemaId: 'registration',
      schemaVersion: 1,
      sessionId: 'sess-opt',
      generation: 0,
      eventId: 'evt-opt',
      baseRevision: 0,
      changes: [{ fieldId: 'governmentIdSynthetic', proposedValue: 'SYNTH-0001' }],
    });
    expect(allowed.ok).toBe(true);
  });

  it('evicts oldest event IDs when bounded cache limit is exceeded', () => {
    const engine = createFormEngine({
      schema: REGISTRATION_SCHEMA,
      sessionId: 'sess-cache',
      limits: { maxEventIdCache: 2 },
    });

    for (let i = 0; i < 3; i++) {
      const res = engine.applyProposal({
        schemaId: 'registration',
        schemaVersion: 1,
        sessionId: 'sess-cache',
        generation: 0,
        eventId: `evt-${String(i)}`,
        baseRevision: i,
        changes: [{ fieldId: 'fullName', proposedValue: `Name ${String(i)}` }],
      });
      expect(res.ok).toBe(true);
    }

    // evt-1 and evt-2 remain cached; evt-0 evicted
    const replay1 = engine.applyProposal({
      schemaId: 'registration',
      schemaVersion: 1,
      sessionId: 'sess-cache',
      generation: 0,
      eventId: 'evt-1',
      baseRevision: 3,
      changes: [{ fieldId: 'fullName', proposedValue: 'Again' }],
    });
    expect(replay1.ok).toBe(false);
    if (!replay1.ok) {
      expect(replay1.error.detailCode).toBe(CORE_ERROR_CODES.PROPOSAL_DUPLICATE_EVENT);
    }

    const evicted0 = engine.applyProposal({
      schemaId: 'registration',
      schemaVersion: 1,
      sessionId: 'sess-cache',
      generation: 0,
      eventId: 'evt-0',
      baseRevision: 3,
      changes: [{ fieldId: 'fullName', proposedValue: 'Reused After Eviction' }],
    });
    expect(evicted0.ok).toBe(true);
  });
});
