import { createFormEngine, defineSchema } from '../../packages/core/dist/index.js';

/**
 * Framework-independent runnable example using built @shubhamnavadiya/voice-flow-core output.
 * Requires zero API keys, React Native, Expo, backend, microphone, or network.
 */
const registrationSchema = defineSchema({
  id: 'registration-example',
  version: 1,
  fields: [
    { id: 'fullName', kind: 'string', label: 'Full name', required: true, minLength: 2 },
    { id: 'email', kind: 'email', label: 'Email address', required: true },
    { id: 'age', kind: 'integer', label: 'Age', required: true, min: 18, max: 120 },
    { id: 'role', kind: 'enum', label: 'Role', required: true, options: ['developer', 'designer'] },
    {
      id: 'receiveUpdates',
      kind: 'boolean',
      label: 'Receive updates',
      required: true,
      defaultValue: false,
    },
  ],
});

const engine = createFormEngine({
  schema: registrationSchema,
  sessionId: 'demo-session-001',
});

console.log('1. Initial missing fields:', engine.getMissingFields());

engine.transitionSession('start');
engine.transitionSession('connected');

// Simulated untrusted provider proposal (contains one invalid email)
const proposalRes = engine.applyProposal({
  schemaId: 'registration-example',
  schemaVersion: 1,
  sessionId: 'demo-session-001',
  generation: 0,
  eventId: 'evt-demo-001',
  baseRevision: engine.getSnapshot().revision,
  changes: [
    { fieldId: 'fullName', proposedValue: 'Aarav Demo' },
    { fieldId: 'email', proposedValue: 'invalid-email' },
    { fieldId: 'age', proposedValue: 26 },
  ],
});
console.log('2. Proposal accepted:', proposalRes.ok);
console.log(
  '3. Validation errors after proposal:',
  engine.getValidationErrors().map((e) => `${e.fieldId ?? 'form'}:${e.code}`),
);
console.log('4. Remaining missing fields:', engine.getMissingFields());

// Manual correction + explicit field confirmations
engine.setField('email', 'aarav@example.com');
engine.setField('role', 'developer');
engine.confirmField('fullName');
engine.confirmField('age');

// Explicit review & confirmation
const review = engine.requestReview();
if (!review.ok) {
  throw new Error(`Unexpected review error: ${review.error.detailCode}`);
}
console.log('5. Review snapshot issues:', {
  missing: review.value.missingFieldIds.length,
  invalid: review.value.invalidFieldIds.length,
  pending: review.value.pendingProposalFieldIds.length,
});

const confirmed = engine.confirmReview();
if (!confirmed.ok) {
  throw new Error(`Unexpected confirm error: ${confirmed.error.detailCode}`);
}

const submission = engine.prepareSubmission();
if (!submission.ok) {
  throw new Error(`Unexpected submission error: ${submission.error.detailCode}`);
}

console.log('6. Prepared submission payload:', {
  schemaId: submission.value.schemaId,
  revision: submission.value.revision,
  idempotencyKey: submission.value.idempotencyKey,
  values: submission.value.values,
});

engine.dispose();
console.log('7. Engine disposed cleanly.');
