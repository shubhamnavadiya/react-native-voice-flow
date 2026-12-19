import { describe, expect, it, vi } from 'vitest';
import { createFormEngine } from '@shubhamnavadiya/voice-flow-core';
import { FIELD_SERVICE_SCHEMA, REGISTRATION_SCHEMA } from '../fixtures/synthetic-schemas.js';

describe('core integration workflows', () => {
  it('completes the 15-step synthetic registration workflow with zero network calls', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      throw new Error('Network call forbidden inside core engine');
    });

    try {
      const engine = createFormEngine({
        schema: REGISTRATION_SCHEMA,
        sessionId: 'sess-int-reg',
        phonePolicy: { requireInternationalPrefix: false, defaultCountryCode: '+91' },
      });

      // 3. Start logical session
      expect(engine.transitionSession('start').ok).toBe(true);
      expect(engine.transitionSession('connected').ok).toBe(true);
      expect(engine.getSnapshot().sessionState).toBe('active');

      // 4. Apply structured provider proposal (with one invalid email)
      const prop1 = engine.applyProposal({
        schemaId: 'registration',
        schemaVersion: 1,
        sessionId: 'sess-int-reg',
        generation: 0,
        eventId: 'evt-reg-1',
        baseRevision: 0,
        changes: [
          { fieldId: 'fullName', proposedValue: 'Riya Synthetic' },
          { fieldId: 'email', proposedValue: 'not-an-email' },
          { fieldId: 'age', proposedValue: 28 },
        ],
      });
      expect(prop1.ok).toBe(true);

      // 5. Missing required fields still include role (and email is invalid)
      expect(engine.getMissingFields()).toEqual(['role']);
      expect(engine.getValidationErrors().map((e) => e.fieldId)).toEqual(['email']);

      // 6. Manually correct invalid email and set missing role & optional phone
      expect(engine.setField('email', 'riya@example.com').ok).toBe(true);
      expect(engine.setField('role', 'developer').ok).toBe(true);
      expect(engine.setField('phone', '98765-43210').ok).toBe(true);

      // 7. Reject obsolete provider proposal
      const stale = engine.applyProposal({
        schemaId: 'registration',
        schemaVersion: 1,
        sessionId: 'sess-int-reg',
        generation: 0,
        eventId: 'evt-reg-stale',
        baseRevision: 1,
        changes: [{ fieldId: 'fullName', proposedValue: 'Obsolete Name' }],
      });
      expect(stale.ok).toBe(false);

      // 8. Confirm suggested field values
      expect(engine.confirmField('fullName').ok).toBe(true);
      expect(engine.confirmField('age').ok).toBe(true);

      // 9. Request review
      const review = engine.requestReview();
      expect(review.ok).toBe(true);
      if (review.ok) {
        expect(review.value.missingFieldIds).toEqual([]);
        expect(review.value.invalidFieldIds).toEqual([]);
        expect(review.value.pendingProposalFieldIds).toEqual([]);
      }

      // 10. Confirm review
      expect(engine.confirmReview().ok).toBe(true);

      // 11. Prepare submission payload
      const sub1 = engine.prepareSubmission();
      expect(sub1.ok).toBe(true);
      if (!sub1.ok) return;
      expect(sub1.value.values['phone']).toBe('+919876543210');
      expect(sub1.value.values['acceptUpdates']).toBe(false);

      // 12. Modify a field
      expect(engine.setField('role', 'qa').ok).toBe(true);

      // 13. Previous confirmation invalidated
      expect(engine.getSnapshot().reviewState).toBe('editing');
      expect(engine.prepareSubmission().ok).toBe(false);

      // 14. Reconfirm and prepare fresh submission
      expect(engine.requestReview().ok).toBe(true);
      expect(engine.confirmReview().ok).toBe(true);
      const sub2 = engine.prepareSubmission();
      expect(sub2.ok).toBe(true);
      if (!sub2.ok) return;
      expect(sub2.value.idempotencyKey).not.toBe(sub1.value.idempotencyKey);
      expect(sub2.value.values['role']).toBe('qa');

      // 15. Dispose
      engine.dispose();
      expect(engine.getSnapshot().disposed).toBe(true);
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('completes a synthetic field-service workflow with zero meter reading and boolean false', () => {
    const engine = createFormEngine({ schema: FIELD_SERVICE_SCHEMA, sessionId: 'sess-fs-1' });
    expect(engine.transitionSession('start').ok).toBe(true);
    expect(engine.transitionSession('connected').ok).toBe(true);

    expect(engine.setField('siteCode', 'SITE-042').ok).toBe(true);
    expect(engine.setField('visitDate', '2024-02-29').ok).toBe(true); // valid leap date
    expect(engine.setField('reading', 0).ok).toBe(true); // zero is valid and non-empty
    expect(engine.setField('resolved', false).ok).toBe(true); // false is valid and non-empty
    expect(engine.setField('severity', 'high').ok).toBe(true);

    expect(engine.getMissingFields()).toEqual([]);
    expect(engine.requestReview().ok).toBe(true);
    expect(engine.confirmReview().ok).toBe(true);

    const sub = engine.prepareSubmission();
    expect(sub.ok).toBe(true);
    if (!sub.ok) return;
    expect(sub.value.values['reading']).toBe(0);
    expect(sub.value.values['resolved']).toBe(false);
    expect(sub.value.values['notes']).toBeNull();
    engine.dispose();
  });
});
