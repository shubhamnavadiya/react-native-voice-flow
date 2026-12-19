# ADR-0008: Provider Abstraction and Conversation Orchestration Placement

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

Phase 2 requires a provider abstraction layer, context projector, event router, and asynchronous conversation controller coordinating the pure Phase 1 `FormEngine` with interchangeable providers (starting with `@shubhamnavadiya/voice-flow-adapter-mock`).

## Alternatives Considered

1. **Create a new `@voiceflow-rn/conversation` package** — deferred/rejected for Phase 2 to avoid unnecessary monorepo expansion and packaging overhead.
2. **Place async orchestration inside the pure reducer** — rejected (violates purity and determinism).
3. **Place provider contracts & conversation orchestration in dedicated modules inside `@shubhamnavadiya/voice-flow-core` outside `engine/form.reducer.ts`** — selected.

## Decision

- Add `packages/core/src/providers/` (contracts, capabilities, normalized events, typed provider errors) and `packages/core/src/conversation/` (context projector, scheduler, event router, conversation controller).
- Keep `packages/core/src/engine/form.reducer.ts` 100% pure and untouched.
- Implement `@shubhamnavadiya/voice-flow-adapter-mock` strictly against those exported contracts with zero extra dependencies.

## Consequences

- Clean dependency inversion (`adapter-mock` -> `core`; never the reverse).
- Zero new workspace packages or runtime dependencies added.
- Both pure-reducer users and full-controller users import from `@shubhamnavadiya/voice-flow-core`.

## Verification

- Verified via `scripts/check-boundaries.mjs`, `tests/contract/provider-contract.test.ts`, `packages/core/tests/unit/providers-and-conversation.test.ts`, and `packages/core/tests/integration/conversation-flows.test.ts`.
