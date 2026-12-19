# Provider Development Guide

Guide for building isolated provider adapters (e.g., future OpenAI Realtime, LiveKit, or Pipecat packages) without modifying `@shubhamnavadiya/voice-flow-core`.

## Steps

1. Verify current official provider docs, authentication model (server-issued short-lived token or SDP broker), licensing, and React Native / New Architecture compatibility. Record findings in an ADR.
2. Create an isolated package under `packages/adapter-<name>/` depending on `@shubhamnavadiya/voice-flow-core`. Never add provider SDKs to `@shubhamnavadiya/voice-flow-core`.
3. Implement `ConversationVoiceProvider` and `ConversationProviderSession` with honest `capabilities`, `isSimulated: false`, and `supportsSpeechRecognition: true` only after real device verification.
4. Reject unsupported methods with `ProviderSdkError(PROVIDER_ERROR_CODES.UNSUPPORTED_CAPABILITY)`.
5. Map provider outputs strictly into `NormalizedProviderEvent`s:
   - Never extract committed field values from partial transcripts.
   - Always attach active `sessionId`, `generation`, unique `eventId`, and captured turn `baseRevision` to `proposal` envelopes.
   - Never embed permanent API keys in mobile clients or error messages.
6. Implement idempotent `dispose()` releasing listeners, timers, tracks, and sockets.
7. Reuse the shared contract suite in `tests/contract/provider-contract-suite.ts`:

```ts
import { registerProviderContractSuite } from '../../tests/contract/provider-contract-suite.js';
import { createMyProvider } from '@shubhamnavadiya/voice-flow-adapter-my-provider';

registerProviderContractSuite({
  name: '@shubhamnavadiya/voice-flow-adapter-my-provider',
  createProvider: () => createMyProvider({/* offline fixture config */}),
  sampleTextInput: 'synthetic test input',
});
```

8. Pass `pnpm.cmd run check` and physical-device QA before claiming provider support.
