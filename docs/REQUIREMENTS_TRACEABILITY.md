# Requirements Traceability Matrix

Maps [docs/SRS.md](SRS.md) requirements to implementation phase, tests, and current Phase 0 status. Updated at the end of every phase.

## Functional Requirements

| ID    | Priority | Target Phase | Phase 0 Status                     | Evidence / Notes                                                                          |
| ----- | -------- | ------------ | ---------------------------------- | ----------------------------------------------------------------------------------------- |
| FR-01 | P0       | Phase 1      | Contract types defined             | `FieldSpec`, `FormSchema`, `FieldKind` in `packages/core/src/contracts.ts`                |
| FR-02 | P0       | Phase 1      | Limits & forbidden keys foundation | `CORE_LIMITS`, `FORBIDDEN_KEYS`, `isForbiddenKey`, `PACKAGE_METADATA_SCHEMA` (Zod strict) |
| FR-03 | P0       | Phase 1      | Contract types defined             | `FieldState`, `FieldStatus`, `FieldSource` types                                          |
| FR-04 | P0       | Phase 1      | Planned                            | Reducer/ordering implemented in Phase 1                                                   |
| FR-05 | P0       | Phase 1–2    | Contract types defined             | `ProposedPatch`, `ProviderEvent` types                                                    |
| FR-06 | P0       | Phase 1      | Planned                            | Manual edit/reject/confirm actions in Phase 1                                             |
| FR-07 | P0       | Phase 1, 3   | Contract types defined             | `ReviewState` type                                                                        |
| FR-08 | P0       | Phase 1      | Contract types defined             | `Submission` type (no provider submit tool)                                               |
| FR-09 | P0       | Phase 1–2    | Contract types defined             | `SessionState` type                                                                       |
| FR-10 | P0       | Phase 2      | Boundary only                      | `packages/adapter-mock` throws `VF_NOT_IMPLEMENTED`                                       |
| FR-11 | P0       | Phase 3      | Boundary only                      | `VoiceFormOptions`, `VoiceFormStatusSnapshot` in `packages/react-native`                  |
| FR-12 | P0       | Phase 0–1    | Foundation implemented             | `VoiceFlowError`, `VOICE_FLOW_ERROR_CODES` with `recoverable` flag                        |
| FR-13 | P1       | Phase 6      | Not started                        | Requires Phase 5 spike + physical Android device                                          |
| FR-14 | P1       | Phase 6      | Not started                        | Requires live provider adapter                                                            |
| FR-15 | P1       | Phase 5      | Documented only                    | Token broker design in `docs/THREAT_MODEL.md` & `.env.example`                            |
| FR-16 | P1       | Phase 2, 6   | Not started                        | Retry/backoff coordinator in Phase 2                                                      |
| FR-17 | P1       | Phase 2      | Contract foundation                | `ProviderCapabilities`, `VoiceProvider`, `tests/contract/`                                |
| FR-18 | P1       | Phase 2, 5   | Documented only                    | Privacy rules in `.agents/rules/security-privacy.md` & `docs/THREAT_MODEL.md`             |
| FR-19 | P2       | Phase 7      | Not started                        | Optional RHF bridge                                                                       |
| FR-20 | P2       | Phase 7      | Not started                        | Additional verified adapters                                                              |
| FR-21 | P2       | Phase 7      | Not started                        | Conditional visibility/cross-field validation                                             |
| FR-22 | P2       | Phase 7      | Not started                        | Optional encrypted host persistence                                                       |

## Non-Functional Requirements

| ID     | Phase 0 Status                              | Evidence / Notes                                                                                 |
| ------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| NFR-01 | Foundation verified                         | Strict `tsconfig.base.json`, ESLint `no-restricted-imports`, `scripts/check-boundaries.mjs`      |
| NFR-02 | Deferred to Phase 1                         | 30-field benchmark scheduled for Phase 1                                                         |
| NFR-03 | Implemented                                 | `.github/workflows/ci.yml` (Linux + Windows, frozen lockfile, Node 26 LTS)                       |
| NFR-04 | Foundation verified (100% on Phase 0 stubs) | Vitest V8 coverage measured; actual results in [docs/evidence/phase-00.md](evidence/phase-00.md) |
| NFR-05 | Deferred to Phase 2–3                       | Lifecycle disposal tests in Phase 2/3/6                                                          |
| NFR-06 | Verified for Phase 0                        | Zero outbound network in core/mock/tests; `scripts/check-secrets.mjs`                            |
| NFR-07 | Constants defined                           | `CORE_LIMITS` in `packages/core/src/limits.ts` (enforcement in Phase 1)                          |
| NFR-08 | Deferred to Phase 3                         | Accessibility rules documented in `.agents/rules/react-native.md`                                |
| NFR-09 | Documented honestly                         | [docs/COMPATIBILITY.md](COMPATIBILITY.md) separates target vs verified                           |
| NFR-10 | Initial review done                         | `THIRD_PARTY_NOTICES.md` + CI `pnpm audit --prod --audit-level=high`                             |
| NFR-11 | Verified                                    | Windows-native only; no WSL, Docker, emulator, or paid spend                                     |
| NFR-12 | Foundation started                          | Clean-checkout docs & `scripts/check-repo.mjs`; external tarball smoke in Phase 4                |
