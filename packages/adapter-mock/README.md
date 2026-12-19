# `@voiceflow-rn/adapter-mock` (Provisional — Phase 2 Deterministic Simulation)

> Status: **`mock-ready` (not yet published to npm; provisional `@voiceflow-rn` scope).**
> **Explicit simulation:** Does **not** perform real speech recognition, LLM inference, audio capture, or network requests.

Implements `ConversationVoiceProvider` and `ConversationProviderSession` for deterministic, zero-cost testing and demonstrations.

- `createMockProvider(config?)`
- `defineMockScenario(input)` / `parseMockScenario(input)`
- Built-in synthetic scenarios: `REGISTRATION_SCENARIO`, `FITNESS_ONBOARDING_SCENARIO`, `FIELD_SERVICE_SCENARIO`, `SENSITIVE_FIELD_SCENARIO`, `PROVIDER_FAILURE_SCENARIO`, `REVISION_CONFLICT_SCENARIO`, `CANCELLATION_SCENARIO`.
- Capabilities: `{ text: true, audio: false, partialTranscript: true, finalTranscript: true, structuredProposals: true, contextUpdates: true }`.

See [docs/MOCK_PROVIDER.md](../../docs/MOCK_PROVIDER.md) and runnable demo `pnpm.cmd run demo:mock`.
