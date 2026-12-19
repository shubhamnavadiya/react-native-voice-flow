# Requirements Traceability Matrix

Maps [docs/SRS.md](SRS.md) requirements to implementation modules, tests, and current Phase 2 status.

## Functional Requirements

| ID    | Priority | Target Phase  | Phase 2 Status              | Implementation & Verification                                                                                                                   |
| ----- | -------- | ------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-01 | P0       | Phase 1       | Verified (Phase 1)          | `schema.validator.ts`; `schema.test.ts`                                                                                                         |
| FR-02 | P0       | Phase 1       | Verified (Phase 1)          | `safe-data.ts`, `schema.validator.ts`; `security.test.ts`                                                                                       |
| FR-03 | P0       | Phase 1       | Verified (Phase 1)          | `field.types.ts`, `form.reducer.ts`; `validation.test.ts`, `engine.test.ts`                                                                     |
| FR-04 | P0       | Phase 1       | Verified (Phase 1)          | `form.selectors.ts`; `selectors-and-utils.test.ts`, `invariants.test.ts`                                                                        |
| FR-05 | P0       | Phase 1–2     | **Implemented & Verified**  | `proposal.validator.ts`, `event.router.ts`, `conversation.controller.ts`; `session-and-proposals.test.ts`, `conversation-flows.test.ts`         |
| FR-06 | P0       | Phase 1       | Verified (Phase 1)          | `form.reducer.ts`; `workflows.test.ts`, `conversation-flows.test.ts` (Flow 2 stale edit)                                                        |
| FR-07 | P0       | Phase 1, 3    | Core verified (UI Ph 3)     | `form.reducer.ts`, `review.types.ts`; `review-and-submission.test.ts`                                                                           |
| FR-08 | P0       | Phase 1       | Core verified (Host Ph 3)   | `form.reducer.ts` (`submission/prepare`); `review-and-submission.test.ts`                                                                       |
| FR-09 | P0       | Phase 1–2     | **Implemented & Verified**  | `session.machine.ts`, `conversation.controller.ts`; `providers-and-conversation.test.ts`, `phase2-lifecycle-coverage.test.ts`                   |
| FR-10 | P0       | Phase 2       | **Implemented & Verified**  | `@voiceflow-rn/adapter-mock` (`createMockProvider`, 7 scenarios); `mock-provider.test.ts`, `conversation-flows.test.ts` (no-network spy)        |
| FR-11 | P0       | Phase 3       | Boundary only               | `packages/react-native` option/status contracts (hooks/UI in Phase 3)                                                                           |
| FR-12 | P0       | Phase 0–2     | **Implemented & Verified**  | `provider.errors.ts`, `sdk-error.ts`, `error.codes.ts`; unit & lifecycle tests                                                                  |
| FR-13 | P1       | Phase 6       | Not started                 | Native mic lifecycle requires Phase 5 spike + physical Android device (mock != real voice)                                                      |
| FR-14 | P1       | Phase 6       | Partial (contract/sim only) | Transcript isolation verified on mock events (`event.router.ts`); live provider mapping deferred to Phase 6                                     |
| FR-15 | P1       | Phase 5       | Documented only             | Token broker design in `THREAT_MODEL.md` & `.env.example`                                                                                       |
| FR-16 | P1       | Phase 2, 6    | **Core/Mock Verified**      | `scheduler.ts` (`computeRetryDelayMs`, `runWithTimeout`), `conversation.controller.ts`; Flow 3 retry exhaustion (live network tests in Phase 6) |
| FR-17 | P1       | Phase 2       | **Implemented & Verified**  | `provider.capabilities.ts`, `provider.types.ts`, `tests/contract/provider-contract-suite.ts`                                                    |
| FR-18 | P1       | Phase 1, 2, 5 | **Core/Context Verified**   | `context.projector.ts` omits sensitive definitions & values; `conversation-flows.test.ts` Flow 5 (storage opt-in Ph 5+)                         |
| FR-19 | P2       | Phase 7       | Not started                 | Optional RHF bridge                                                                                                                             |
| FR-20 | P2       | Phase 7       | Not started                 | Additional verified adapters                                                                                                                    |
| FR-21 | P2       | Phase 7       | Not started                 | Conditional visibility/cross-field validation                                                                                                   |
| FR-22 | P2       | Phase 7       | Not started                 | Optional encrypted host persistence                                                                                                             |

## Non-Functional Requirements

| ID     | Phase 2 Status                   | Evidence / Notes                                                                                                       |
| ------ | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| NFR-01 | **Verified**                     | Strict TS 6.0.3, ESLint `no-restricted-imports`, `check:boundaries`, `public-api/types.test.ts`                        |
| NFR-02 | **Measured — Well Under Target** | Phase 2 30-field `context.project` `0.2413 ms` p95, `controller.snapshot` `0.0094 ms` p95; see `evidence/phase-02.md`  |
| NFR-03 | Implemented (CI not pushed)      | `.github/workflows/ci.yml`                                                                                             |
| NFR-04 | **Verified — Exceeds Target**    | V8 coverage: `92.44%` Stmts / `87.42%` Branch / `96.51%` Funcs / `93.90%` Lines (18 files, 75/75 passed)               |
| NFR-05 | **Core/Mock 20-loop verified**   | 20 repeated session lifecycles with `0` leaked timers (`conversation-flows.test.ts`); native audio deferred to Phase 6 |
| NFR-06 | **Verified**                     | `fetch` spies in `mock-provider.test.ts` & `conversation-flows.test.ts`; zero telemetry; `check:secrets` passed        |
| NFR-07 | **Implemented & Verified**       | `CORE_LIMITS` & `MOCK_SCENARIO_LIMITS` enforced at schema, context, event, proposal, and scenario boundaries           |
| NFR-08 | Deferred to Phase 3              | Accessibility rules in `.agents/rules/react-native.md`                                                                 |
| NFR-09 | Documented honestly              | [docs/COMPATIBILITY.md](COMPATIBILITY.md)                                                                              |
| NFR-10 | Verified (Phase 2 deps)          | Zero new dependencies added; `pnpm audit --prod --audit-level=high` = 0 vulnerabilities                                |
| NFR-11 | **Verified**                     | Windows-native only; no WSL, Docker, emulator, or paid spend                                                           |
| NFR-12 | **Phase 2 tarball smoke pass**   | `pnpm.cmd run test:pack` verified packed `core` + `adapter-mock` tarballs in isolated temp consumer                    |
