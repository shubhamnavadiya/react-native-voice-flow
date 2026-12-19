# ADR-0009: Retry, Timeout, Generation Protection, and Mock Determinism

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

Asynchronous provider interactions introduce race conditions (late connections after stop, delayed proposals after manual edits), hanging promises, duplicate/unsafe retries, and noisy tests.

## Alternatives Considered

1. **Unbounded retries and automatic `sendText` replay** — rejected (DoS/cost risk and duplicate side effects).
2. **Real-time `setTimeout` sleeps in automated tests** — rejected (slow and flaky CI).
3. **Injectable `SchedulerPort` + `RandomPort` + `activeRunId`/generation guards + bounded retries + deterministic mock scenario engine** — selected.

## Decision

1. Use pure ES2022 `createManualAbortController()` and injectable `SchedulerPort` / `RandomPort` so tests run deterministically with fake schedulers and zero real sleeps.
2. Guard all async callbacks and retries with both `activeRunId` and session `generation`; serialize incoming events through a per-controller promise queue.
3. Enforce bounded retries (default max 3, 500 ms -> 5000 ms exponential backoff + jitter) on recoverable connections only; never auto-replay `sendText`.
4. Implement `@shubhamnavadiya/voice-flow-adapter-mock` using strictly validated normalized-text scenarios that materialize session/generation/turn revision dynamically with zero network access and explicit `isSimulated: true`, `supportsSpeechRecognition: false`.
5. Run best-effort idempotent `dispose()` with `disposeTimeoutMs` so one cleanup failure never skips remaining cleanup.

## Verification

- Verified across 18 test files / 75 tests (`92.44%` Stmts / `87.42%` Branch / `96.51%` Funcs), 20 repeated session lifecycles with 0 leaked timers, and `scripts/benchmark-phase2.mjs`.
