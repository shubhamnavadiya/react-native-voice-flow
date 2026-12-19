# Requirements Traceability Matrix

Maps [docs/SRS.md](SRS.md) requirements to implementation modules, tests, and current Phase 4 (`0.1.0-beta.1` candidate) status.

## Functional Requirements

| ID        | Priority | Target Phase | Phase 4 Status       | Implementation & Verification                                                                                     |
| --------- | -------- | ------------ | -------------------- | ----------------------------------------------------------------------------------------------------------------- |
| FR-01..05 | P0       | Phase 1–2    | Verified             | `@shubhamnavadiya/voice-flow-core` schema, validation, proposals, reducer                                         |
| FR-06     | P0       | Phase 1, 3   | Verified             | `FieldEditor`, `VoiceForm`, `useVoiceForm`; `components.test.tsx`, `coverage-and-edge-cases.test.tsx`             |
| FR-07     | P0       | Phase 1, 3   | Verified             | `ReviewSummary`, `useVoiceReview`, draft guard; `components.test.tsx`                                             |
| FR-08     | P0       | Phase 1, 3   | Verified             | `useVoiceForm.submit()` (single in-flight, idempotency key preserved on retry); `components.test.tsx`             |
| FR-09     | P0       | Phase 1–3    | Verified             | `useAppStateLifecycle`, `useVoiceSession`, cached snapshots; `hooks.test.tsx`, `coverage-and-edge-cases.test.tsx` |
| FR-10     | P0       | Phase 2–3    | Verified             | `@shubhamnavadiya/voice-flow-adapter-mock` + `ConversationPanel` mock notice + `VoiceButton`                      |
| FR-11     | P0       | Phase 3      | Verified             | 5 headless hooks + 9 accessible components + two isolated instances (`hooks.test.tsx`)                            |
| FR-12     | P0       | Phase 0–3    | Verified             | `ErrorMessage`, `StatusBanner`, `translateErrorCode` safe error mapping                                           |
| FR-13..15 | P1       | Phase 5–6    | Not started          | Live voice, native mic lifecycle, and token broker deferred                                                       |
| FR-16     | P1       | Phase 2, 6   | Core/mock verified   | Bounded retries tested in Phase 2                                                                                 |
| FR-17     | P1       | Phase 2      | Verified             | Provider contract suite (`tests/contract/provider-contract-suite.ts`)                                             |
| FR-18     | P1       | Phase 1–3, 5 | Core/RN privacy done | Sensitive fields masked in `ReviewSummary`, excluded from provider context; storage opt-in Ph 5+                  |
| FR-19..22 | P2       | Phase 7      | Not started          | Future expansion                                                                                                  |

## Non-Functional Requirements

| ID     | Phase 4 Status                          | Evidence / Notes                                                                                                                                    |
| ------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-01 | **Verified**                            | Strict TS 6.0.3, RN 0.88 strict TS API, ESLint boundaries, zero `react-native/Libraries/*`                                                          |
| NFR-02 | Verified (Node host)                    | Benchmarks refreshed Phase 4 (`controller.snapshot` `0.0002 ms` median at 100 fields); device profiling pending                                     |
| NFR-03 | Hardened (CI not pushed)                | `.github/workflows/ci.yml`, `release-manual.yml`, `release.yml` — all pinned to immutable commit SHAs                                               |
| NFR-04 | **Verified — Exceeds Targets**          | Core/Mock Vitest: `92.39%`/`87.43%`/`96.63%`; RN Jest: `89.43%`/`81.09%`/`87.02%` (15/15)                                                           |
| NFR-05 | **20-cycle disposal verified**          | 20 RN cycles + 20 controller lifecycles (`97.31 ms`); native audio Ph 6                                                                             |
| NFR-06 | **Verified**                            | Zero network in mock/tests, `EXPO_NO_TELEMETRY=1`, `check:secrets` + `git log` scan passed                                                          |
| NFR-07 | Verified                                | `CORE_LIMITS` & `MOCK_SCENARIO_LIMITS` enforced                                                                                                     |
| NFR-08 | **RN controls done; device QA pending** | Labels/roles/states/non-color cues implemented; TalkBack & VoiceOver **not tested on device**                                                       |
| NFR-09 | Documented honestly                     | [docs/COMPATIBILITY.md](COMPATIBILITY.md) (Android bundle passed; device untested)                                                                  |
| NFR-10 | **Verified**                            | `release:licenses` passed (SDK runtime: `zod@4.6.7` MIT only); `pnpm audit --prod --audit-level=high` exited `0` (2 moderate demo-only `minimatch`) |
| NFR-11 | **Verified**                            | Windows-native only; no WSL, Docker, emulator, or paid EAS builds                                                                                   |
| NFR-12 | **Tarball & consumer smoke verified**   | `release:pack` + `release:inspect` + `release:smoke` + `expo install --check` + `export:android` passed; registry publish pending approval          |
