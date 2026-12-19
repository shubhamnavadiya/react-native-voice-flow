import { describe, expect, it } from 'vitest';
import { CORE_ERROR_CODES, createFormEngine } from '@shubhamnavadiya/voice-flow-core';
import { REGISTRATION_SCHEMA } from '../fixtures/synthetic-schemas.js';

function fillValidRegistration(engine: ReturnType<typeof createFormEngine>): void {
  engine.setField('fullName', 'Ada Lovelace');
  engine.setField('email', 'ada@example.com');
  engine.setField('age', 36);
  engine.setField('role', 'developer');
}

describe('review and submission guards', () => {
  it('blocks review confirmation while missing, invalid, or unconfirmed proposals exist', () => {
    const engine = createFormEngine({ schema: REGISTRATION_SCHEMA, sessionId: 'sess-rev' });

    // Confirm without requestReview fails
    const noReq = engine.confirmReview();
    expect(noReq.ok).toBe(false);
    if (!noReq.ok) {
      expect(noReq.error.detailCode).toBe(CORE_ERROR_CODES.REVIEW_STALE);
    }

    // Request review on incomplete form returns snapshot listing missing fields
    const req1 = engine.requestReview();
    expect(req1.ok).toBe(true);
    if (req1.ok) {
      expect(req1.value.missingFieldIds).toEqual(['fullName', 'email', 'age', 'role']);
      expect(Object.isFrozen(req1.value)).toBe(true);
    }

    const confirmIncomplete = engine.confirmReview();
    expect(confirmIncomplete.ok).toBe(false);
    if (!confirmIncomplete.ok) {
      expect(confirmIncomplete.error.detailCode).toBe(CORE_ERROR_CODES.REVIEW_INCOMPLETE);
    }

    // Invalid optional field blocks confirmation
    fillValidRegistration(engine);
    engine.setField('birthDate', '2026-02-31');
    engine.requestReview();
    const confirmInvalidOpt = engine.confirmReview();
    expect(confirmInvalidOpt.ok).toBe(false);
    if (!confirmInvalidOpt.ok) {
      expect(confirmInvalidOpt.error.detailCode).toBe(CORE_ERROR_CODES.REVIEW_INCOMPLETE);
    }

    // Pending proposal blocks confirmation
    engine.clearField('birthDate');
    const rev = engine.getSnapshot().revision;
    engine.applyProposal({
      schemaId: 'registration',
      schemaVersion: 1,
      sessionId: 'sess-rev',
      generation: 0,
      eventId: 'evt-pend',
      baseRevision: rev,
      changes: [{ fieldId: 'fullName', proposedValue: 'Grace Hopper' }],
    });
    engine.requestReview();
    const confirmPending = engine.confirmReview();
    expect(confirmPending.ok).toBe(false);
    if (!confirmPending.ok) {
      expect(confirmPending.error.detailCode).toBe(CORE_ERROR_CODES.REVIEW_PENDING_PROPOSALS);
    }
  });

  it('preserves idempotency key for unchanged confirmed revision and invalidates on edit/cancel/dispose', () => {
    const engine = createFormEngine({ schema: REGISTRATION_SCHEMA, sessionId: 'sess-sub' });
    fillValidRegistration(engine);

    // Unconfirmed submission blocked
    const blocked = engine.prepareSubmission();
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) {
      expect(blocked.error.detailCode).toBe(CORE_ERROR_CODES.SUBMISSION_NOT_CONFIRMED);
    }

    expect(engine.requestReview().ok).toBe(true);
    expect(engine.confirmReview().ok).toBe(true);

    const sub1 = engine.prepareSubmission();
    const sub2 = engine.prepareSubmission();
    expect(sub1.ok).toBe(true);
    expect(sub2.ok).toBe(true);
    if (!sub1.ok || !sub2.ok) return;

    expect(sub1.value.idempotencyKey).toBe(sub2.value.idempotencyKey);
    expect(sub1.value.values['acceptUpdates']).toBe(false);
    expect(Object.isFrozen(sub1.value)).toBe(true);
    expect(Object.isFrozen(sub1.value.values)).toBe(true);

    // Subsequent edit invalidates review confirmation and forces a new idempotency key
    engine.setField('fullName', 'Ada Byron');
    expect(engine.getSnapshot().reviewState).toBe('editing');
    expect(engine.prepareSubmission().ok).toBe(false);

    expect(engine.requestReview().ok).toBe(true);
    expect(engine.confirmReview().ok).toBe(true);
    const sub3 = engine.prepareSubmission();
    expect(sub3.ok).toBe(true);
    if (!sub3.ok) return;
    expect(sub3.value.idempotencyKey).not.toBe(sub1.value.idempotencyKey);

    // Cancel blocks submission
    engine.transitionSession('start');
    engine.transitionSession('cancel');
    const afterCancel = engine.prepareSubmission();
    expect(afterCancel.ok).toBe(false);
    if (!afterCancel.ok) {
      expect(afterCancel.error.detailCode).toBe(CORE_ERROR_CODES.SESSION_CANCELLED);
    }
  });
});
