# ADR-0007: Proposal Envelope, Field Normalization, and Replay Protection

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

Untrusted model proposals must never silently overwrite user edits, bypass validation, inject unknown fields, mutate sensitive fields by default, or replay stale events. Phase 0 defined a basic `ProposedPatch`; Phase 1 requires generation tracking and explicit `proposedValue` naming without breaking existing packages.

## Alternatives Considered

1. **Mutate Phase 0 `ProposedPatch` with breaking rename** — rejected (unnecessary churn on `contracts.ts`).
2. **Coerce loose strings into booleans/numbers and guess phone country codes** — rejected (silent corruption and hallucination risk).
3. **Separate strict `ProposalEnvelope` + conservative normalization + rollback snapshots + bounded FIFO event cache** — selected.

## Decision

1. Define `ProposalEnvelope` (`schemaId`, `schemaVersion`, `sessionId`, `generation`, `eventId`, `baseRevision`, `changes: [{ fieldId, proposedValue }]`) alongside preserved Phase 0 `ProposedPatch`. Adapters map patches in Phase 2.
2. Validate envelopes atomically before mutation; reject unknown/duplicate/sensitive fields (unless explicit host opt-in), mismatched identity/generation, duplicate `eventId` (bounded 200-item FIFO cache), and stale `baseRevision`.
3. Store prior field state in `rollbackSnapshots` so `rejectProposal(fieldId)` cleanly restores confirmed/manual values.
4. Apply conservative normalization only: trim outer whitespace for email/phone/date; strip spaces/hyphens/parens for phone (never guess country code); never truncate strings; never coerce booleans or numbers; validate ISO dates strictly against Gregorian leap years without `Date` timezone drift.
5. Keep review confirmation separate from submission preparation; preserve the same `idempotencyKey` across unchanged confirmed-revision retries and invalidate on any mutation.

## Consequences

- Strong defense against replay, stale-race, and prompt-injection payloads.
- Explicit clarification required for ambiguous local phone numbers unless host supplies `phonePolicy.defaultCountryCode`.

## Risks & Verification

- Bounded 200-item FIFO cache could allow replay of very old event IDs only if `baseRevision` somehow matched (already prevented by monotonic revision checks in normal flow).
- Verified by unit, security, and seeded property-based tests in `packages/core/tests/`.
