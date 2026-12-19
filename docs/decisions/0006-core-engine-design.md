# ADR-0006: Deterministic Core Engine, Error Strategy, and Event Architecture

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

Phase 1 implements the complete core engine inside `@shubhamnavadiya/voice-flow-core`: schema compilation, field normalization/validation, pure reducer, session lifecycle machine, review/submission guards, typed errors, and events.

## Alternatives Considered

1. **Throw exceptions for all expected failures** — rejected (forces try/catch boilerplate and blurs programmer bugs vs expected validation/stale errors).
2. **Mix thrown exceptions and `Result` values inconsistently** — rejected (confusing public contract).
3. **Mutable class-based store with global singleton event bus** — rejected (breaks multi-instance isolation and deterministic replay testing).
4. **Pure reducer returning `Result<{ state, events }, SdkError>` + thin facade with instance-scoped `CoreEventBus` + `Result` API** — selected.

## Decision

1. **Error Strategy**: All expected runtime failures return `Result<T, SdkError>`. Only `defineSchema()` throws `SchemaError` for static developer-authored configuration errors (use `parseSchema()` for dynamic/untrusted schemas).
2. **Pure Reducer & Ports**: `reduceFormState` performs zero mutation, zero I/O, zero `Date.now()`, and zero randomness. `ClockPort` and `IdGeneratorPort` (defaulting to instance-scoped monotonic sequential IDs) are injected at the facade.
3. **Immutability Strategy**: `deepFreeze` on state nodes, `Object.freeze` snapshots, and null-prototype frozen `PreparedSubmission.values` via `toSafeFrozenRecord` — zero `JSON.parse(JSON.stringify(...))` cloning overhead.
4. **Schema Compilation**: Strict Zod v4 validation + pre-parse `checkJsonSafety` + precomputed `fieldOrder`, `fieldsById` `Map`, `requiredFieldIds`, `sensitiveFieldIds`, and enum `optionSet`.
5. **Event Architecture**: Pure reducer returns event descriptors; the engine facade emits them synchronously through an instance-scoped `CoreEventBus` with idempotent `unsubscribe()`, exception isolation, zero emission on rejected actions, and cleanup on `dispose()`.

## Consequences

- Deterministic, reproducible replay and property-based invariant testing.
- Sub-millisecond typical update latency on 8 GB RAM hardware.
- Slightly more verbose caller handling (`if (!res.ok) ...`), which improves safety and TypeScript narrowing.

## Risks & Verification

- Verified across 51 unit/integration/security/property/type tests (`95.18%` stmts, `90.13%` branches, `100%` functions) and benchmarked in `docs/evidence/phase-01.md`.
