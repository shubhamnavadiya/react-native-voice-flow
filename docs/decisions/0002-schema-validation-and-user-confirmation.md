# ADR-0002: Schema Validation and User Confirmation

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

LLM/voice model outputs are probabilistic and untrusted. Allowing partial transcripts or malformed tool calls to mutate confirmed form values or trigger irreversible submissions creates severe safety, privacy, and data-integrity risks.

## Considered Alternatives

1. **Trust provider JSON tool output directly** — rejected (vulnerable to hallucination, prompt injection, prototype pollution, stale overwrites).
2. **Hand-rolled ad-hoc type checks only** — rejected (error-prone boundary handling and duplicated validation code).
3. **Runtime validation with Zod + strict proposal envelope + explicit user review & confirmation** — selected.

## Decision

1. Use `zod` (`4.6.7`, MIT license) in `@shubhamnavadiya/voice-flow-core` for strict runtime validation at untrusted boundaries.
2. Enforce SRS NFR-07 limits (`CORE_LIMITS`) and reject prototype-pollution keys (`__proto__`, `constructor`, `prototype`) rather than silently truncating values.
3. Require every provider mutation to arrive as a `ProposedPatch` envelope carrying `schemaId`, `schemaVersion`, `sessionId`, `eventId`, and `baseRevision`.
4. Never extract committed data from partial transcripts and never expose a submit action to providers.
5. Require explicit user review and confirmation of the exact current revision before the host submit callback can be invoked; the host backend must independently validate.

## Reasoning

- Eliminates entire classes of untrusted-input and stale-race defects.
- Keeps validation portable and dependency-minimal (`zod` has zero runtime dependencies).
- Preserves human agency over irreversible actions.

## Consequences

- Slight extra friction in the UX (explicit review step), which is an intentional safety invariant.
- Full schema/constraint validation, reducer logic, and bounded event deduplication will be implemented in Phase 1.

## Risks

- Developers might try to skip confirmation in custom UIs — mitigated by explicit state invariants in the Phase 1 core engine and documentation.
- Zod major version upgrades may introduce API changes — mitigated by exact version pinning (`4.6.7`).

## Verification Status

- Verified in Phase 0: `PACKAGE_METADATA_SCHEMA` (`z.strictObject`), `CORE_LIMITS`, `FORBIDDEN_KEYS`, and `isForbiddenKey` implemented and unit tested. Full form validation scheduled for Phase 1.
