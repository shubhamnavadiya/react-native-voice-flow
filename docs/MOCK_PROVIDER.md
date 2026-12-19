# Mock Provider Guide (`@shubhamnavadiya/voice-flow-adapter-mock`)

> **Simulation Notice:** `@shubhamnavadiya/voice-flow-adapter-mock` is a **deterministic, zero-network text simulation**. It performs **no** speech recognition, **no** LLM inference, **no** audio capture, and **no** outbound networking.

## Capabilities

- `isSimulated: true`
- `supportsSpeechRecognition: false`
- `text: true`, `audio: false`, `partialTranscript: true`, `finalTranscript: true`, `structuredProposals: true`, `contextUpdates: true`

## Defining Scenarios

```ts
import { defineMockScenario, createMockProvider } from '@shubhamnavadiya/voice-flow-adapter-mock';

const scenario = defineMockScenario({
  id: 'my-demo',
  steps: [
    {
      input: 'My name is Alex Example',
      events: [
        { kind: 'partialTranscript', text: 'My name is Alex...' },
        { kind: 'finalTranscript', text: 'My name is Alex Example' },
        { kind: 'proposal', changes: [{ fieldId: 'fullName', value: 'Alex Example' }] },
      ],
    },
  ],
});

const provider = createMockProvider({ scenario });
```

Input matching normalizes outer whitespace, collapses internal whitespace, and lowercases. Unmatched inputs emit a harmless simulation notice `message`. Session IDs, generations, schema versions, and turn revisions are materialized automatically from the active session (with explicit `override*` flags available for negative-test fixtures only).

## Built-In Synthetic Scenarios

- `REGISTRATION_SCENARIO`
- `FITNESS_ONBOARDING_SCENARIO`
- `FIELD_SERVICE_SCENARIO`
- `SENSITIVE_FIELD_SCENARIO`
- `PROVIDER_FAILURE_SCENARIO`
- `REVISION_CONFLICT_SCENARIO`
- `CANCELLATION_SCENARIO`

Limits (`MOCK_SCENARIO_LIMITS`): max 50 steps, 25 events per step, 50 proposal changes, 60,000 ms delay.
