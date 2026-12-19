# Conversation Controller Guide

`createConversationController(options)` coordinates the pure Phase 1 `FormEngine` with an isolated `ConversationVoiceProvider` session without pulling in React, React Native, or global state.

## Public API

- `getSnapshot(): ConversationSnapshot`
- `subscribe(listener): Unsubscribe` (idempotent unsubscribe; listener errors isolated)
- `start(): Promise<Result<ConversationSnapshot, ProviderSdkError>>` (guards against duplicate starts)
- `sendText(input): Promise<Result<ConversationSnapshot, ProviderSdkError>>` (checks `text` capability; never auto-replays)
- `pause()` / `resume()` (releases session on pause; resumes with a fresh session generation)
- `stop()` (cancels active ops, clears transcripts, releases session resources)
- `switchToManual()` (cancels/releases provider session while preserving valid form state)
- `setField`, `clearField`, `acceptProposal`, `rejectProposal`, `requestReview`, `confirmReview`, `prepareSubmission` (delegates directly to `FormEngine`)
- `dispose(): Promise<Result<true, ProviderSdkError>>` (idempotent best-effort cleanup)

## Ordering & Concurrency Guarantees

- Provider events are queued sequentially inside a per-controller `eventQueue` promise chain so concurrent callbacks cannot corrupt state.
- `activeRunId` and `generation` suppress late connect completions, proposals, errors, and context updates after stop, pause, reconnect, or dispose.
- Context synchronization runs after approved form mutations, deduplicates identical revisions, and omits sensitive fields.
- Manual fallback remains fully functional even with zero provider configured or after retry exhaustion.

## Runnable Example

```powershell
pnpm.cmd run demo:mock
```

See [examples/mock-conversation/run-mock-demo.mjs](../examples/mock-conversation/run-mock-demo.mjs).
