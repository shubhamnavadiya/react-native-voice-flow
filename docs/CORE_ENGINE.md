# Core Engine Guide

The `@shubhamnavadiya/voice-flow-core` package implements a pure TypeScript, platform-independent deterministic form engine. It has **one** runtime dependency (`zod@4.6.7`) and zero dependencies on React, React Native, Expo, native modules, I/O, or AI provider SDKs.

## Architecture

- **Pure reducer (`reduceFormState`)**: Accepts `(state, action, context)` and returns `Result<{ state, events }, SdkError>`. Never mutates inputs, never invokes `Date.now()` or `Math.random()`, and performs zero network or side-effect calls.
- **Engine facade (`createFormEngine`)**: Holds the current immutable `InternalFormState` for one isolated instance, injects optional `ClockPort` / `IdGeneratorPort`, and dispatches domain event descriptors through an instance-scoped `CoreEventBus`.
- **No global singletons**: Multiple form instances run concurrently with zero shared mutable state.

## Quick Example (Framework-Independent)

Run the included demo:

```powershell
pnpm.cmd run demo:core
```

See [examples/core-demo/run-demo.mjs](../examples/core-demo/run-demo.mjs) for the full working code covering `defineSchema`, `createFormEngine`, `applyProposal`, manual correction, `confirmField`, `requestReview`, `confirmReview`, `prepareSubmission`, and `dispose`.

## Immutable Snapshots & Structural Sharing

Every snapshot (`FormSnapshot`), field record (`CoreFieldState`), review snapshot (`ReviewSnapshot`), and submission payload (`PreparedSubmission`) is recursively frozen (`Object.freeze` / `deepFreeze`). Previously returned snapshots never change after subsequent actions. `PreparedSubmission.values` uses a null-prototype frozen object built with `Object.defineProperty` so field keys can never touch `Object.prototype`.

## Review & Submission Invariants

1. `requestReview()` records an immutable `ReviewSnapshot` pinned to the current `revision`.
2. `confirmReview()` succeeds only when:
   - `reviewState === 'review'` and `reviewRevision === state.revision`
   - Zero required fields are missing
   - Zero fields (required or optional) have validation errors
   - Zero fields remain in `'proposed'` status
3. Any subsequent field mutation increments `revision`, transitions `reviewState` back to `'editing'`, emits `review.invalidated`, and clears any previously prepared submission.
4. `prepareSubmission()` returns a frozen payload with a stable `idempotencyKey` for repeated calls on the same confirmed revision. Changing data forces a new review and a new key.
5. The engine **never** sends HTTP requests or invokes host submission callbacks automatically.

## Known Limitations

- Synchronous trusted custom validators only (async/remote validation is outside Phase 1).
- Local engine cannot authenticate a remote AI provider or enforce server-side authorization.
- Conditional field visibility and cross-field validation are deferred (Phase 7 / FR-21).
