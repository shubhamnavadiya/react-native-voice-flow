# `@voiceflow-rn/core` (Provisional — Phase 1 Core Engine)

> Status: **`core-engine-ready` (not yet published to npm; provisional `@voiceflow-rn` scope).**
> Zero React, React Native, Expo, native module, I/O, or AI provider dependencies. Only runtime dependency: `zod@4.6.7`.

## Implemented in Phase 1

- Declarative, versioned, JSON-safe schema engine (`defineSchema`, `parseSchema`, static type inference)
- Field engine with immutable state, defaults, clearing, confirmation, and deterministic ordering
- Validation engine for `string`, `email`, `phone`, `number`, `integer`, `boolean`, `date`, `enum` + per-instance trusted host `ValidatorRegistry`
- Pure deterministic reducer (`reduceFormState`) and isolated facade (`createFormEngine`)
- Orthogonal session lifecycle state machine (`transitionSession`)
- Strict atomic AI proposal envelope validation, bounded FIFO event deduplication, rollback on reject, and sensitive-field blocking by default
- Explicit review confirmation and submission preparation guards with stable `idempotencyKey`
- Instance-scoped typed event bus (`CoreEventBus`) with exception isolation and disposal cleanup

See [docs/API.md](../../docs/API.md), [docs/CORE_ENGINE.md](../../docs/CORE_ENGINE.md), and runnable demo `pnpm.cmd run demo:core`.
