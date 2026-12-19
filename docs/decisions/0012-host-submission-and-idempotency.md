# ADR-0012: Explicit Host Submission Ownership and Idempotency

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

Duplicate button taps, unmount races, and host network failures can produce unintended duplicate submissions or false success messages if submission is coupled loosely to UI state.

## Decision

1. Separate `confirmReview()` from `submit()`.
2. Guard `submit()` with `submitInFlightRef` (single local in-flight attempt), `hasInvalidDrafts`, and `controller.prepareSubmission()`.
3. Preserve the core-generated `idempotencyKey` across unchanged retry attempts after host callback failure.
4. Never display success until the host `onSubmit` promise resolves `{ ok: true }`.
5. Ignore late promise resolutions after unmount.
6. Document clearly that exactly-once external side effects remain the host backend's responsibility.

## Verification

- Verified in `packages/react-native/tests/components.test.tsx` (rapid double-tap executes callback once; rejection preserves identical `idempotencyKey` on retry).
