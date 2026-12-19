# Requirements Traceability Matrix

Maps [docs/SRS.md](SRS.md) requirements to implementation modules, tests, and current Phase 3 status.

## Functional Requirements

| ID        | Priority | Target Phase | Phase 3 Status             | Implementation & Verification                                                                                     |
| --------- | -------- | ------------ | -------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| FR-01..05 | P0       | Phase 1–2    | Verified (Phases 1–2)      | `@voiceflow-rn/core` schema, validation, proposals, reducer                                                       |
| FR-06     | P0       | Phase 1, 3   | **Implemented & Verified** | `FieldEditor`, `VoiceForm`, `useVoiceForm`; `components.test.tsx`, `coverage-and-edge-cases.test.tsx`             |
| FR-07     | P0       | Phase 1, 3   | **Implemented & Verified** | `ReviewSummary`, `useVoiceReview`, draft guard; `components.test.tsx`                                             |
| FR-08     | P0       | Phase 1, 3   | **Implemented & Verified** | `useVoiceForm.submit()` (single in-flight, idempotency key preserved on retry); `components.test.tsx`             |
| FR-09     | P0       | Phase 1–3    | **Implemented & Verified** | `useAppStateLifecycle`, `useVoiceSession`, cached snapshots; `hooks.test.tsx`, `coverage-and-edge-cases.test.tsx` |
| FR-10     | P0       | Phase 2–3    | **Implemented & Verified** | `@voiceflow-rn/adapter-mock` + `ConversationPanel` mock notice + `VoiceButton`                                    |
| FR-11     | P0       | Phase 3      | **Implemented & Verified** | 5 headless hooks + 9 accessible components + two isolated instances (`hooks.test.tsx`)                            |
| FR-12     | P0       | Phase 0–3    | **Implemented & Verified** | `ErrorMessage`, `StatusBanner`, `translateErrorCode` safe error mapping                                           |
| FR-13..15 | P1       | Phase 5–6    | Not started                | Live voice, native mic lifecycle, and token broker deferred                                                       |
| FR-16     | P1       | Phase 2, 6   | Core/mock verified         | Bounded retries tested in Phase 2                                                                                 |
| FR-17     | P1       | Phase 2      | Verified                   | Provider contract suite (`tests/contract/provider-contract-suite.ts`)                                             |
| FR-18     | P1       | Phase 1–3, 5 | Core/RN privacy done       | Sensitive fields masked in `ReviewSummary`, excluded from provider context; storage opt-in Ph 5+                  |
| FR-19..22 | P2       | Phase 7      | Not started                | Future expansion                                                                                                  |

## Non-Functional Requirements

| ID     | Phase 3 Status                          | Evidence / Notes                                                                                       |
| ------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| NFR-01 | **Verified**                            | Strict TS 6.0.3, RN 0.88 strict TS API, ESLint boundaries, zero `react-native/Libraries/*`             |
| NFR-02 | Verified (Node host)                    | Phase 1–2 benchmarks well under 50 ms p95; Hermes device profiling pending                             |
| NFR-03 | Implemented (CI not pushed)             | `.github/workflows/ci.yml`                                                                             |
| NFR-04 | **Verified — Exceeds Targets**          | Core/Mock Vitest: `92.44%`/`87.42%`/`96.51%`; RN Jest: `87.35%`/`80.38%`/`85.24%`                      |
| NFR-05 | **20-cycle RN disposal verified**       | 20 mount/start/unmount cycles disposed cleanly (`coverage-and-edge-cases.test.tsx`); native audio Ph 6 |
| NFR-06 | **Verified**                            | Zero network in mock/tests, `EXPO_NO_TELEMETRY=1`, `check:secrets` passed                              |
| NFR-07 | Verified                                | `CORE_LIMITS` & `MOCK_SCENARIO_LIMITS` enforced                                                        |
| NFR-08 | **RN controls done; device QA pending** | Labels/roles/states/non-color cues implemented; TalkBack & VoiceOver **not tested on device**          |
| NFR-09 | Documented honestly                     | [docs/COMPATIBILITY.md](COMPATIBILITY.md) (Android bundle passed; device untested)                     |
| NFR-10 | Verified                                | `pnpm audit --prod --audit-level=high` reviewed; `allowBuilds` denies `@parcel/watcher` script         |
| NFR-11 | **Verified**                            | Windows-native only; no WSL, Docker, emulator, or paid EAS builds                                      |
| NFR-12 | Docs & export verified                  | `expo install --check` + `expo export --platform android` + `pnpm pack --dry-run`                      |
