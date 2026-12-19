# Requirements Traceability Matrix

Maps [docs/SRS.md](SRS.md) requirements to implementation modules, tests, and current Phase 1 status. Updated at the end of every phase.

## Functional Requirements

| ID    | Priority | Target Phase  | Phase 1 Status                  | Implementation & Verification                                                                                                                       |
| ----- | -------- | ------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-01 | P0       | Phase 1       | **Implemented & Verified**      | `packages/core/src/schema/schema.validator.ts`; `packages/core/tests/unit/schema.test.ts`                                                           |
| FR-02 | P0       | Phase 1       | **Implemented & Verified**      | `packages/core/src/utils/safe-data.ts`, `schema.validator.ts`; `packages/core/tests/security/security.test.ts`                                      |
| FR-03 | P0       | Phase 1       | **Implemented & Verified**      | `packages/core/src/fields/field.types.ts`, `form.reducer.ts`; `validation.test.ts`, `engine.test.ts`                                                |
| FR-04 | P0       | Phase 1       | **Implemented & Verified**      | `packages/core/src/engine/form.selectors.ts`; `engine.test.ts`, `selectors-and-utils.test.ts`, `invariants.test.ts`                                 |
| FR-05 | P0       | Phase 1–2     | **Core Implemented & Verified** | `packages/core/src/proposals/proposal.validator.ts`, `form.reducer.ts`; `session-and-proposals.test.ts`, `invariants.test.ts` (live adapter Ph 2)   |
| FR-06 | P0       | Phase 1       | **Implemented & Verified**      | `form.reducer.ts` (manual set/clear/confirm/reject rollback); `session-and-proposals.test.ts`, `workflows.test.ts`                                  |
| FR-07 | P0       | Phase 1, 3    | **Core Implemented & Verified** | `form.reducer.ts`, `review.types.ts`; `review-and-submission.test.ts`, `workflows.test.ts` (RN UI in Ph 3)                                          |
| FR-08 | P0       | Phase 1       | **Core Implemented & Verified** | `form.reducer.ts` (`submission/prepare`), `submission.types.ts`; `review-and-submission.test.ts` (host callback integration in Ph 3)                |
| FR-09 | P0       | Phase 1–2     | **Core Implemented & Verified** | `packages/core/src/session/session.machine.ts`, `form.reducer.ts`; `session-and-proposals.test.ts` (async teardown in Ph 2)                         |
| FR-10 | P0       | Phase 2       | Boundary only                   | `packages/adapter-mock` throws `VF_NOT_IMPLEMENTED` (scheduled for Phase 2)                                                                         |
| FR-11 | P0       | Phase 3       | Boundary only                   | `packages/react-native` option/status contracts only (hooks/UI in Phase 3)                                                                          |
| FR-12 | P0       | Phase 0–1     | **Implemented & Verified**      | `packages/core/src/errors/error.codes.ts`, `sdk-error.ts`, `errors.ts`; unit & security tests                                                       |
| FR-13 | P1       | Phase 6       | Not started                     | Native mic lifecycle requires Phase 5 spike + physical Android device                                                                               |
| FR-14 | P1       | Phase 6       | Not started                     | Live streaming transcript/proposal mapping requires live adapter                                                                                    |
| FR-15 | P1       | Phase 5       | Documented only                 | Token broker design in `docs/THREAT_MODEL.md` & `.env.example`                                                                                      |
| FR-16 | P1       | Phase 2, 6    | Not started                     | Bounded retry/backoff coordinator in Phase 2                                                                                                        |
| FR-17 | P1       | Phase 2       | Contract foundation             | `VoiceProvider`, `ProviderCapabilities`, `tests/contract/`                                                                                          |
| FR-18 | P1       | Phase 1, 2, 5 | **Core sensitive guard done**   | Provider proposals blocked for `sensitive: true` by default (`PROPOSAL_SENSITIVE_FIELD_BLOCKED`); context projector in Phase 2, storage opt-in Ph 5 |
| FR-19 | P2       | Phase 7       | Not started                     | Optional RHF bridge                                                                                                                                 |
| FR-20 | P2       | Phase 7       | Not started                     | Additional verified adapters                                                                                                                        |
| FR-21 | P2       | Phase 7       | Not started                     | Conditional visibility/cross-field validation                                                                                                       |
| FR-22 | P2       | Phase 7       | Not started                     | Optional encrypted host persistence                                                                                                                 |

## Non-Functional Requirements

| ID     | Phase 1 Status                   | Evidence / Notes                                                                                                             |
| ------ | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| NFR-01 | **Verified**                     | Strict TS 6.0.3, ESLint `no-restricted-imports`, `check:boundaries`, `public-api/types.test.ts`                              |
| NFR-02 | **Measured — Well Under Target** | 30-field `field.set`: `0.0141 ms` median / `0.0192 ms` p95 (target `< 50 ms` p95); see `docs/evidence/phase-01.md`           |
| NFR-03 | Implemented (CI not pushed)      | `.github/workflows/ci.yml` (Linux + Windows, frozen lockfile, Node 26 LTS)                                                   |
| NFR-04 | **Verified — Exceeds Target**    | V8 coverage: `95.18%` Stmts / `90.13%` Branch / `100%` Funcs / `97.03%` Lines (target >= 90% stmts / 85% branch / 90% funcs) |
| NFR-05 | Core listener cleanup done       | Idempotent `dispose()` + `CoreEventBus.clear()`; 20-session native audio teardown deferred to Phase 2/6                      |
| NFR-06 | **Verified**                     | Zero network spy in `workflows.test.ts`, zero telemetry, `check:secrets` passed                                              |
| NFR-07 | **Implemented & Verified**       | `CORE_LIMITS` + `resolveLimits()` enforced in schema, validation, proposals, and FIFO cache                                  |
| NFR-08 | Deferred to Phase 3              | Accessibility rules in `.agents/rules/react-native.md`                                                                       |
| NFR-09 | Documented honestly              | [docs/COMPATIBILITY.md](COMPATIBILITY.md)                                                                                    |
| NFR-10 | Verified (Phase 1 deps)          | `zod@4.6.7` only runtime dep; `pnpm audit --prod --audit-level=high` = 0 vulnerabilities                                     |
| NFR-11 | **Verified**                     | Windows-native only; no WSL, Docker, emulator, or paid spend                                                                 |
| NFR-12 | **Core tarball smoke passed**    | `pnpm.cmd run test:pack` verified packed `@voiceflow-rn/core` outside workspace (offline zod copy)                           |
