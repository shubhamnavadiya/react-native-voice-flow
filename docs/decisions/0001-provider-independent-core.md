# ADR-0001: Provider-Independent Core Architecture

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

Conversational AI SDKs change rapidly (OpenAI Realtime, LiveKit, Pipecat, local/text-only flows) and often depend on heavy native modules or platform-specific WebRTC transports. Coupling form state, validation, and confirmation logic directly to any single provider or React Native runtime locks developers in, makes deterministic testing expensive, and breaks zero-cost offline simulation.

## Considered Alternatives

1. **Tightly couple core directly to OpenAI Realtime SDK** — rejected (vendor lock-in, paid test requirement, breaks offline/text mode, native compatibility risk).
2. **Single monolithic package combining core + RN + provider** — rejected (forces native deps and provider SDKs on all consumers, violates separation of concerns).
3. **Pure TypeScript core package + isolated adapter packages via dependency inversion** — selected.

## Decision

Keep `@shubhamnavadiya/voice-flow-core` pure TypeScript with zero React, React Native, Expo, native module, I/O, or AI provider dependencies. Define typed `VoiceProvider` and `ProviderSession` ports in core. Implement every provider (including `@shubhamnavadiya/voice-flow-adapter-mock`) and the React Native binding (`@shubhamnavadiya/react-native-voice-flow`) in separate workspace packages that depend on core.

## Reasoning

- Enables deterministic, zero-network, zero-cost unit and contract testing.
- Protects the core engine from provider breaking changes and native module instability.
- Allows developers to adopt only the core engine or swap providers without rewriting form logic.

## Consequences

- Slight upfront monorepo and contract coordination overhead.
- Each future provider requires its own isolated package and compatibility spike before release.
- Architecture boundaries are enforced automatically via ESLint `no-restricted-imports` and `scripts/check-boundaries.mjs`.

## Risks

- Contract drift between core and adapters — mitigated by the shared provider contract suite in `tests/contract/`.
- Over-abstraction — mitigated by minimal, explicitly typed interfaces aligned with `docs/ARCHITECTURE.md`.

## Verification Status

- Verified in Phase 0: `scripts/check-boundaries.mjs`, ESLint restriction rules, and `tests/core-foundation.test.ts` confirm `packages/core` depends only on `zod`.
