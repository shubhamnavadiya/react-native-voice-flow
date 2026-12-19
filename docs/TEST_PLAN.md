# Test Plan

## Strategy

| Layer                    | Tooling                                                    | Phase         | Purpose                                                                         |
| ------------------------ | ---------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------- |
| Pure Core & Contracts    | Vitest `5.1.2` + `@vitest/coverage-v8`                     | Phase 0+      | Entrypoints, core purity, limits, errors, validation, reducer, fuzzing          |
| Provider Contract Suite  | Vitest (`tests/contract/`)                                 | Phase 0+      | Shared capability, lifecycle, error, and no-network invariants for all adapters |
| Static & Hygiene Checks  | ESLint 10, Prettier 3, `tsc`, custom Node scripts          | Phase 0+      | Boundaries, secrets, repo integrity, formatting, strict typing                  |
| React Native Components  | Jest `30.x` + `jest-expo@~58` + RNTL `14.1.x` (async APIs) | Phase 3+      | Accessibility, manual edits, review/confirm, double-tap submit, cleanup         |
| External Tarball Smoke   | `pnpm pack` + isolated consumer install                    | Phase 4+      | Export maps, declarations, consumer `tsc`, Metro bundling                       |
| Token Broker Integration | Node TS tests with mocked upstream provider                | Phase 5+      | Auth fail-closed, 429/timeout, no secret logging                                |
| Physical Device QA       | Manual checklist (`pnpm run test:device`)                  | Phase 3, 6, 9 | Mic permissions, background stop, network drop, TalkBack, 20-session cleanup    |

## Coverage Targets vs Actuals

- **SRS NFR-04 Target (Phase 1+):** `>= 80%` branch coverage for core and adapters; `100%` scenario coverage for critical submission, permission, and cleanup invariants.
- **Actual Measured Coverage:**
  - Phase 0: Recorded in [docs/evidence/phase-00.md](evidence/phase-00.md).
  - Phase 1: `95.18%` Stmts / `90.13%` Branch / `100%` Funcs / `97.03%` Lines across 13 test files / 51 tests (recorded in [docs/evidence/phase-01.md](evidence/phase-01.md)).
  - Phase 2: `92.44%` Stmts / `87.42%` Branch / `96.51%` Funcs / `93.90%` Lines across 18 test files / 75 tests (recorded in [docs/evidence/phase-02.md](evidence/phase-02.md)).
  - Phase 3 (`@shubhamnavadiya/react-native-voice-flow` Jest/RNTL v14): `87.35%` Stmts / `80.38%` Branch / `85.24%` Funcs / `89.73%` Lines across 3 test suites / 14 tests (recorded in [docs/evidence/phase-03.md](evidence/phase-03.md)).

## Test Fixture Rules

- Use deterministic synthetic fixtures only (`tests/fixtures/`).
- Never use real personal data, client schemas, live API keys, or recorded user audio.
- Mock/simulated tests never count as real voice verification.

## Physical Android Checklist (Phase 3 / Phase 6 — Not Run in Phase 0)

- [ ] App launches cleanly on physical Android device via USB ADB
- [ ] Mock mode clearly displays simulation banner and requests zero mic permissions
- [ ] Manual edit, validation error, review confirmation, explicit submit, and cancel work
- [ ] (Phase 6) Mic permission granted, denied, and revoked mid-session
- [ ] (Phase 6) App backgrounding immediately stops microphone capture
- [ ] (Phase 6) Offline/reconnect falls back cleanly to manual mode without unintended submit
- [ ] (Phase 6) 20 repeated start/stop/dispose sessions release resources cleanly
- [ ] TalkBack accessibility label, role, focus, and font scaling sanity check
