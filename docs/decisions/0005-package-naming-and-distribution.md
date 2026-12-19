# ADR-0005: Package Naming and Distribution Strategy

- **Status:** Provisional (requires owner confirmation before Phase 4 publication)
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

The planning docs provisionally propose the npm scope `@voiceflow-rn` (`@voiceflow-rn/core`, `@voiceflow-rn/adapter-mock`, `@voiceflow-rn/react-native`) and repository `https://github.com/shubhamnavadiya/react-native-voice-flow`. We must verify public npm availability and avoid trademark or brand confusion (notably with the unrelated commercial product **Voiceflow**, which publishes under `@voiceflow/*`).

## Public Registry Check (2026-12-19)

Read-only lookups against `https://registry.npmjs.org/`:

| Package Name                    | Registry Response | Status              |
| ------------------------------- | ----------------- | ------------------- |
| `react-native-voice-flow`       | HTTP `404`        | Unregistered on npm |
| `@voiceflow-rn/core`            | HTTP `404`        | Unregistered on npm |
| `@voiceflow-rn/adapter-mock`    | HTTP `404`        | Unregistered on npm |
| `@voiceflow-rn/react-native`    | HTTP `404`        | Unregistered on npm |
| `@react-native-voice-flow/core` | HTTP `404`        | Unregistered on npm |

## Considered Alternatives

1. **Unscoped `react-native-voice-flow`** — simple, but harder to cleanly split core, mock, RN, and optional live adapters.
2. **Provisional `@voiceflow-rn/*`** — matches existing planning docs, currently unregistered, but **owner must confirm trademark comfort** vs the existing `@voiceflow/*` ecosystem.
3. **Alternative owned scope (e.g., `@react-native-voice-flow/*` or owner's personal scope)** — clear separation from Voiceflow brand, unregistered on npm.

## Decision

Keep `@voiceflow-rn/*` as the **provisional internal workspace scope** during Phases 0–3, with `"private": true` on all packages so no accidental publication can occur. Defer final public scope claim and trademark review to owner approval prior to Phase 4 (`0.1.0-beta.1`).

## Reasoning

- Avoids claiming ownership of an unregistered npm scope or creating external accounts without approval.
- Allows fast local monorepo development while keeping a clean rename path (single workspace alias/package update before any public release).

## Consequences

- Packages cannot be published until the owner claims the chosen scope and removes `"private": true`.
- README and package READMEs must continue to state the scope is provisional and unpublished.

## Risks

- Potential naming similarity with `@voiceflow/*` (Voiceflow Inc.) — owner should explicitly decide whether to switch to `@react-native-voice-flow/*` or another distinct scope before public announcement.

## Verification Status

- Registry HTTP 404 lookups verified on 2026-12-19. Scope ownership **not** claimed.

## Decision Update — 2026-12-20 (Option B Approved by Owner)

Owner Shubham Navadiya explicitly selected **Option B** (verified personal npm scope, avoiding Voiceflow brand similarity) after verifying `npm whoami` → `shubhamnavadiya`:

- `@shubhamnavadiya/voice-flow-core` (HTTP `404` prior to publish)
- `@shubhamnavadiya/voice-flow-adapter-mock` (HTTP `404` prior to publish)
- `@shubhamnavadiya/react-native-voice-flow` (HTTP `404` prior to publish)

GitHub repository name remains `https://github.com/shubhamnavadiya/react-native-voice-flow`. All three packages prepared at synchronized version `0.1.0-beta.1` with `"private": true` removed for approved public beta release (`--access public --tag beta`). Root monorepo and `examples/expo-demo` remain `"private": true`.
