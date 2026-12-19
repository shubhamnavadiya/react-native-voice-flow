import {
  REGISTRATION_SCENARIO,
  createMockProvider,
} from '../../packages/adapter-mock/dist/index.js';
import { createConversationController, defineSchema } from '../../packages/core/dist/index.js';

/**
 * Framework-independent simulated conversation example.
 * Clearly labeled SIMULATION — performs zero speech recognition, LLM inference,
 * audio capture, or network requests. Requires no API keys or backend.
 */
console.log('=== React Native Voice Flow — DETERMINISTIC MOCK SIMULATION DEMO ===');
console.log('NOTE: Simulated text fixtures only. No real speech recognition or AI API used.\n');

const schema = defineSchema({
  id: 'registration-mock-demo',
  version: 1,
  fields: [
    { id: 'fullName', kind: 'string', label: 'Full name', required: true, minLength: 2 },
    { id: 'email', kind: 'email', label: 'Email address', required: true },
    { id: 'city', kind: 'string', label: 'City', required: true },
  ],
});

const provider = createMockProvider({ scenario: REGISTRATION_SCENARIO });
const controller = createConversationController({
  schema,
  provider,
  sessionId: 'mock-demo-001',
});

const started = await controller.start();
if (!started.ok) {
  throw new Error(`Failed to start mock session: ${started.error.providerCode}`);
}
console.log('1. Connected:', {
  providerId: started.value.providerId,
  isSimulated: started.value.isSimulated,
  supportsSpeechRecognition: started.value.supportsSpeechRecognition,
  capabilities: started.value.capabilities,
});

await controller.sendText('My name is Alex Example');
console.log('2. After turn 1 (proposed, not yet confirmed):', {
  fullName: controller.getSnapshot().form.fields.find((f) => f.id === 'fullName'),
  progress: controller.getSnapshot().form.progress,
});

await controller.sendText('My email is alex@example.com and city is Pune');
controller.acceptProposal('fullName');
controller.acceptProposal('email');
controller.setField('city', 'Mumbai'); // manual user correction
controller.acceptProposal('city');

const review = controller.requestReview();
if (!review.ok) {
  throw new Error(`Review failed: ${review.error.detailCode}`);
}
const confirmed = controller.confirmReview();
if (!confirmed.ok) {
  throw new Error(`Confirm failed: ${confirmed.error.detailCode}`);
}
const prepared = controller.prepareSubmission();
if (!prepared.ok) {
  throw new Error(`Prepare submission failed: ${prepared.error.detailCode}`);
}

console.log('3. Prepared submission payload:', {
  schemaId: prepared.value.schemaId,
  revision: prepared.value.revision,
  idempotencyKey: prepared.value.idempotencyKey,
  values: prepared.value.values,
});

await controller.stop();
await controller.dispose();
console.log('4. Mock session stopped and disposed cleanly.');
