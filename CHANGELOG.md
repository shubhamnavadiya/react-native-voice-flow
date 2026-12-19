# Changelog

All notable changes to React Native Voice Flow will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and future published versions will follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added (Phase 2 — Provider Abstraction and Mock AI Engine)

- Added provider abstraction layer in `@voiceflow-rn/core` (`providers/`): `ConversationVoiceProvider`, `ConversationProviderSession`, `ExtendedProviderCapabilities`, `normalizeCapabilities`, `assertCapability`, `NormalizedProviderEvent`, `validateProviderEvent`, `PROVIDER_ERROR_CODES`, `ProviderSdkError`, and pure ES2022 `createManualAbortController`.
- Added conversation orchestration in `@voiceflow-rn/core` (`conversation/`): `projectProviderContext`, `projectContextUpdate`, `SchedulerPort` with bounded retry/jitter and cancellable `runWithTimeout`, deterministic `routeProviderEvent`, and `createConversationController` (serialized events, generation protection, duplicate-start guard, pause/resume, reconnect, manual fallback, idempotent disposal).
- Implemented zero-network deterministic `@voiceflow-rn/adapter-mock` (`status: 'mock-ready'`, `isSimulated: true`, `supportsSpeechRecognition: false`): `createMockProvider`, `defineMockScenario`, `parseMockScenario`, `materializeMockEvent`, and 7 synthetic scenarios.
- Added reusable capability-aware provider contract suite (`tests/contract/provider-contract-suite.ts`), unit/integration/security tests (18 test files, 75/75 passing, 20 repeated session lifecycles with zero leaked timers), `demo:mock`, `benchmark:phase2`, and Phase 2 isolated tarball smoke test.
- Added docs (`PROVIDER_CONTRACT.md`, `PROVIDER_DEVELOPMENT_GUIDE.md`, `CONVERSATION_CONTROLLER.md`, `MOCK_PROVIDER.md`, `SESSION_LIFECYCLE.md`, `ERROR_HANDLING.md`, `RETRY_POLICY.md`), ADRs 0008–0009, and [docs/evidence/phase-02.md](docs/evidence/phase-02.md).

### Added (Phase 1 — Production-Grade Core Form Engine)

- Implemented `@voiceflow-rn/core` (`status: 'core-engine-ready'`, still `private: true` and unpublished):
  - Schema engine (`defineSchema`, `parseSchema`, static type inference, strict Zod v4 + `checkJsonSafety`, constraints, duplicate/unsafe ID checks, defaults).
  - Validation engine for `string`, `email`, `phone` (explicit country policy, no guessing), `number`, `integer`, `boolean`, `date` (strict Gregorian leap-year ISO checks), `enum`, plus per-instance `ValidatorRegistry`.
  - Pure deterministic reducer (`reduceFormState`), selectors, immutable snapshots (`deepFreeze` / `toSafeFrozenRecord`), and isolated `createFormEngine` facade with `ClockPort` and `IdGeneratorPort`.
  - Orthogonal session state machine (`transitionSession`, `canTransitionSession`, `isSessionTerminal`).
  - Strict atomic `ProposalEnvelope` validation with bounded FIFO event deduplication (200), revision/generation checks, sensitive-field blocking by default, and rollback snapshot on `rejectProposal`.
  - Explicit review confirmation and submission preparation guards with stable `idempotencyKey`.
  - Instance-scoped typed `CoreEventBus` with exception isolation and disposal cleanup.
  - Consistent `Result<T, SdkError>` error strategy with `CORE_ERROR_CODES` and named error subclasses.
- Added unit, integration (15-step registration + field-service), seeded property-based, security regression, and public API TypeScript inference tests (13 test files, 51 tests passing).
- Added runnable core demo (`pnpm.cmd run demo:core`), deterministic benchmark (`pnpm.cmd run benchmark:core`), and isolated tarball smoke test (`pnpm.cmd run test:pack`).
- Added docs (`CORE_ENGINE.md`, `SCHEMA_GUIDE.md`, `VALIDATION_GUIDE.md`, `STATE_MACHINE.md`, `PROPOSAL_ENGINE.md`, `SECURITY.md`), ADRs 0006–0007, and [docs/evidence/phase-01.md](docs/evidence/phase-01.md).

### Added (Phase 0 — Project Foundation & Engineering Setup)

- Initialized private `pnpm` workspace monorepo (`packageManager: pnpm@12.29.0`) with strict TypeScript (`6.0.3`), ESLint (`10.17.0` + `typescript-eslint@8.76.0`), Prettier (`3.10.3`), EditorConfig, and Vitest (`5.1.2`).
- Created minimal Phase 0 foundation packages (all `private: true`, `status: 'foundation-only'`, provisional `@voiceflow-rn` scope):
  - `@voiceflow-rn/core` (contracts, `VoiceFlowError`, `CORE_LIMITS`, `FORBIDDEN_KEYS`, Zod metadata check)
  - `@voiceflow-rn/adapter-mock` (simulation metadata and explicit `VF_NOT_IMPLEMENTED` guard)
  - `@voiceflow-rn/react-native` (target Expo 58 / RN 0.88 / React 19.3 peer metadata and planned option contracts)
- Added cross-platform verification scripts (`check-boundaries.mjs`, `check-secrets.mjs`, `check-repo.mjs`, `clean.mjs`), synthetic fixtures, provider contract test foundation, and initial Vitest tests.
- Added least-privilege GitHub Actions workflows (`ci.yml` for Linux + Windows, `release-manual.yml` manual validation only) and GitHub issue/PR templates.
- Added Antigravity workspace rules (`.agents/rules/`) and reusable skills (`.agents/skills/`).
- Added ADRs 0001–0005, `docs/ENVIRONMENT.md`, `docs/LOCAL_SETUP_WINDOWS.md`, `docs/THREAT_MODEL.md`, `docs/COMPATIBILITY.md`, `docs/TEST_PLAN.md`, `docs/API.md`, `docs/RELEASE_CHECKLIST.md`, `docs/GITHUB_SETUP.md`, project memory docs, and open-source governance files.
- Added draft MIT `LICENSE` (Copyright 2026 Shubham Navadiya, subject to owner confirmation).

### Not Included in Phase 0

- No npm publication or public releases
- No core reducer or full schema/proposal validation engine (Phase 1)
- No working mock simulation session (Phase 2)
- No React Native hooks, UI components, or Expo demo app (Phase 3)
- No live AI voice adapters or token broker (Phase 5–6)
