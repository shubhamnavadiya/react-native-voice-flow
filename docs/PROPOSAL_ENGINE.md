# Proposal Engine Guide

All AI/provider outputs are **untrusted data**. Providers cannot invoke host submission or execute tools directly.

## Strict Proposal Envelope (`ProposalEnvelope`)

```ts
interface ProposalEnvelope {
  readonly schemaId: string;
  readonly schemaVersion: number;
  readonly sessionId: string;
  readonly generation: number;
  readonly eventId: string;
  readonly baseRevision: number;
  readonly changes: readonly { readonly fieldId: string; readonly proposedValue: Scalar }[];
}
```

> Note: Phase 0's `ProposedPatch` contract in `contracts.ts` (`{ fieldId, value }`, no `generation`) remains preserved for backward compatibility. In Phase 2, adapters map `ProposedPatch` + active `generation` into `ProposalEnvelope`.

## Acceptance & Rejection Rules (Atomic)

Before mutating state, `validateProposalEnvelope()` checks:

1. JSON safety (no circular refs, functions, `bigint`, `symbol`, `NaN`, `Infinity`, max depth 6, `<= 64 KiB`).
2. Strict Zod schema (rejects unexpected properties such as `autoSubmit: true`).
3. Exact match of `schemaId`, `schemaVersion`, `sessionId`, and `generation`.
4. `eventId` not already present in the bounded FIFO deduplication cache (`maxEventIdCache`, default `200`).
5. Exact match of `baseRevision === currentRevision` (prevents stale overwrites).
6. Non-empty `changes` with no duplicate `fieldId`, no forbidden keys, and no unknown fields.
7. Sensitive fields blocked by default (`PROPOSAL_SENSITIVE_FIELD_BLOCKED`) unless host opts in with `proposalPolicy: { allowSensitiveProviderProposals: true }`.

If **any** structural/envelope check fails, the entire proposal is rejected with **zero state mutation** and no duplicate event notifications.

When structurally valid:

- Each field change is validated individually.
- Valid changes enter `status: 'proposed'`, `source: 'provider'`, `confirmed: false` (never auto-confirmed).
- Invalid changes enter `status: 'invalid'`, `source: 'provider'`, `confirmed: false` with safe `FieldError` entries so the UI can prompt correction.
- Previous confirmed/manual field state is stored in `rollbackSnapshots` so `rejectProposal(fieldId)` cleanly restores the user's prior value.
- Form `revision` increments once per accepted multi-field proposal, and any active review confirmation is invalidated.
