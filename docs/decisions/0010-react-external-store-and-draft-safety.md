# ADR-0010: React External-Store Subscriptions, Ownership, and Draft Safety

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

React 19 `useSyncExternalStore` requires `getSnapshot()` to return referentially stable cached objects while external state is unchanged; otherwise React enters an infinite update loop. Mobile form inputs also encounter incomplete/invalid drafts (e.g., `-`, `1.`, `2026-02`) that must not corrupt core state or silently submit stale valid values.

## Decision

1. Cache immutable snapshots inside both `FormEngine` (keyed by `InternalFormState` ref) and `ConversationController` (`snapshotDirty` + `form` ref).
2. Bind `useVoiceForm` exclusively via `useSyncExternalStore` — zero competing React `useState` copies of form or session state.
3. Support SDK-owned controllers (stable across ordinary re-renders; rebuilt only on explicit `configKey` change; deferred microtask disposal safe under React 19 Strict Mode) and host-owned controllers (never disposed by child unmount).
4. Isolate incomplete/invalid text edits in per-field `drafts` state; any invalid draft displays the user's actual text and blocks `canConfirmReview` and `canSubmit`.

## Verification

- Confirmed live by RNTL v14 + React 19.3 catching and validating cached snapshots (`hooks.test.tsx`, `components.test.tsx`, `coverage-and-edge-cases.test.tsx` — 14/14 passed, 20 repeated mount/start/unmount cycles disposed cleanly).
