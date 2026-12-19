---
name: provider-adapter-dev
description: >-
  Use when designing or implementing an isolated AI voice or text provider
  adapter package implementing the VoiceProvider and ProviderSession ports.
---

# Provider Adapter Implementation

## Steps

1. Check current official provider docs and React Native / New Architecture compatibility before writing code; record findings in an ADR.
2. Keep the adapter in its own isolated package (e.g., `packages/adapter-<name>/`); never add provider SDK dependencies to `@shubhamnavadiya/voice-flow-core`.
3. Declare honest `ProviderCapabilities` (`text`, `audio`, `partialTranscript`); throw typed `VF_UNSUPPORTED_CAPABILITY` for unsupported operations.
4. Never embed permanent provider API keys in mobile clients; obtain short-lived secrets or negotiate SDP via a host-owned token broker.
5. Map only final structured proposals into `ProposedPatch` envelopes with `sessionId`, `eventId`, and `baseRevision`. Never extract committed data from partial transcripts.
6. Implement idempotent `dispose()`, bounded retries (max 3 with jitter for transient errors only), AbortSignal cancellation, and sanitized error codes.
7. Pass the shared provider contract suite using offline replay fixtures before claiming support.
