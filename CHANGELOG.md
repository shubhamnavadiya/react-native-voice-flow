# Changelog

All notable changes to React Native Voice Flow will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and future published versions will follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0-beta.1] - 2026-12-20

> **Mock conversational SDK beta.** Published to npm under `@shubhamnavadiya/*` (`beta` dist-tag; npm also set initial `latest` on first publish). Includes deterministic zero-network simulation (`@shubhamnavadiya/voice-flow-adapter-mock`). Real-time speech recognition, microphone capture, and live AI providers (OpenAI Realtime, LiveKit, Pipecat) are **not** included. Public APIs may evolve during beta development.

### Added (Phase 4 — Release Engineering & Public Beta)

- Adopted verified personal npm scope `@shubhamnavadiya` (Option B, `ADR-0005` updated):
  - `@shubhamnavadiya/voice-flow-core@0.1.0-beta.1`
  - `@shubhamnavadiya/voice-flow-adapter-mock@0.1.0-beta.1`
  - `@shubhamnavadiya/react-native-voice-flow@0.1.0-beta.1`
- Removed `"private": true` from those 3 publishable SDK packages only (root monorepo and `examples/expo-demo` remain `"private": true`).
- Completed package manifest metadata (`repository`, `homepage`, `bugs`, `keywords`, `engines`, `publishConfig`) and tightened `@shubhamnavadiya/react-native-voice-flow` `files` allowlist to exclude `src/` (shipping `dist/`, `README.md`, `LICENSE` only).
- Added cross-platform release scripts: `release:build`, `release:pack`, `release:inspect`, `release:smoke`, `release:licenses`, `release:security`, and `release:check` (zero auto-publish).
- Verified isolated offline consumer smoke test and live npm registry consumer smoke test.
- Hardened `.github/workflows/ci.yml`, `.github/workflows/release-manual.yml`, and added manual-only `.github/workflows/release.yml` (OIDC-ready for _subsequent_ releases after first manual publish) with all GitHub Actions pinned to verified immutable commit SHAs.
- Added documentation: `docs/GETTING_STARTED.md`, `docs/INSTALLATION.md`, `docs/TROUBLESHOOTING.md`, `docs/RELEASE_PROCESS.md`, `docs/RELEASE_RECOVERY.md`, `docs/OSS_READINESS.md`, `docs/assets/README.md`, `docs/evidence/phase-04-prepublish.md`, and `docs/evidence/phase-04.md`.

### Known Limitations in `0.1.0-beta.1`

- Initial manual 2FA publish does not include OIDC provenance (configured for `0.1.0-beta.2+` via `.github/workflows/release.yml`).
- Physical Android device QA, TalkBack, dynamic font scaling, New Architecture runtime, and iOS/VoiceOver are **not yet tested**.
- Two moderate transitive `minimatch` advisories exist inside `examples/expo-demo` (`expo` → `@expo/fingerprint`), not inside shipped SDK tarballs.

### Added (Phase 3 — React Native SDK, Headless Hooks, Reusable UI & Expo Demo)

- Fixed referential snapshot caching inside `@shubhamnavadiya/voice-flow-core` (`FormEngine` and `ConversationController`) required by React 19 `useSyncExternalStore`.
- Implemented `@shubhamnavadiya/react-native-voice-flow` (`status: 'sdk-ready-mock-only'`, still `private: true` and unpublished; required peers `react@^19.3.0`, `react-native@>=0.88.0 <0.89.0`):
  - Hooks: `useVoiceForm` (SDK-owned + host-owned controller modes, Strict Mode safe deferred disposal, draft safety, single in-flight submission), `useVoiceField`, `useVoiceSession`, `useVoiceReview`, `useVoiceFlowContext`, plus `VoiceFlowProvider`.
  - Lifecycle: `useAppStateLifecycle` (pause on background, never auto-resume, safe cleanup).
  - Components: `VoiceForm`, `FieldEditor`, `ConversationPanel`, `VoiceButton` (mock simulation label, no mic), `ReviewSummary` (masked sensitive values), `ProgressIndicator`, `StatusBanner`, `ErrorMessage`, `FormActions`, plus schema-driven field editors (`string`, `email`, `phone`, `number`, `integer`, `boolean`, `date`, `enum`).
  - Theme & Localization: `defaultLightTheme`, `defaultDarkTheme`, `resolveTheme`, `defaultEnglishStrings`, `hindiExampleStrings`, `resolveStrings`, `formatTemplate`, `translateErrorCode`.
- Implemented 7-screen Expo SDK 58 mock demo (`examples/expo-demo/`): Home, Session, Manual Form Editor, Review & Confirm, Local Submission Result, Developer Playground, Settings — zero API keys, zero mic permissions (`android.permissions: []`).
- Added Jest + `jest-expo@58.0.17` + RNTL `14.1.1` async test suites (3 suites, 14/14 passing; `87.35%` Stmts / `80.38%` Branch / `85.24%` Funcs).
- Verified `expo install --check` and Android Hermes Metro export (`747` modules, `2.4MB` `.hbc`).
- Added docs (`REACT_NATIVE_SDK.md`, `HOOKS_API.md`, `COMPONENTS_API.md`, `THEMING.md`, `ACCESSIBILITY.md`, `LOCALIZATION.md`, `EXPO_DEMO.md`), ADRs 0010–0012, and [docs/evidence/phase-03.md](docs/evidence/phase-03.md).

### Added (Phase 2 — Provider Abstraction and Mock AI Engine)

- Added provider abstraction layer in `@shubhamnavadiya/voice-flow-core` (`providers/`): `ConversationVoiceProvider`, `ConversationProviderSession`, `ExtendedProviderCapabilities`, `normalizeCapabilities`, `assertCapability`, `NormalizedProviderEvent`, `validateProviderEvent`, `PROVIDER_ERROR_CODES`, `ProviderSdkError`, and pure ES2022 `createManualAbortController`.
- Added conversation orchestration in `@shubhamnavadiya/voice-flow-core` (`conversation/`): `projectProviderContext`, `projectContextUpdate`, `SchedulerPort` with bounded retry/jitter and cancellable `runWithTimeout`, deterministic `routeProviderEvent`, and `createConversationController` (serialized events, generation protection, duplicate-start guard, pause/resume, reconnect, manual fallback, idempotent disposal).
- Implemented zero-network deterministic `@shubhamnavadiya/voice-flow-adapter-mock` (`status: 'mock-ready'`, `isSimulated: true`, `supportsSpeechRecognition: false`): `createMockProvider`, `defineMockScenario`, `parseMockScenario`, `materializeMockEvent`, and 7 synthetic scenarios.
- Added reusable capability-aware provider contract suite (`tests/contract/provider-contract-suite.ts`), unit/integration/security tests (18 test files, 75/75 passing, 20 repeated session lifecycles with zero leaked timers), `demo:mock`, `benchmark:phase2`, and Phase 2 isolated tarball smoke test.
- Added docs (`PROVIDER_CONTRACT.md`, `PROVIDER_DEVELOPMENT_GUIDE.md`, `CONVERSATION_CONTROLLER.md`, `MOCK_PROVIDER.md`, `SESSION_LIFECYCLE.md`, `ERROR_HANDLING.md`, `RETRY_POLICY.md`), ADRs 0008–0009, and [docs/evidence/phase-02.md](docs/evidence/phase-02.md).

### Added (Phase 1 — Production-Grade Core Form Engine)

- Implemented `@shubhamnavadiya/voice-flow-core` (`status: 'core-engine-ready'`, still `private: true` and unpublished):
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
  - `@shubhamnavadiya/voice-flow-core` (contracts, `VoiceFlowError`, `CORE_LIMITS`, `FORBIDDEN_KEYS`, Zod metadata check)
  - `@shubhamnavadiya/voice-flow-adapter-mock` (simulation metadata and explicit `VF_NOT_IMPLEMENTED` guard)
  - `@shubhamnavadiya/react-native-voice-flow` (target Expo 58 / RN 0.88 / React 19.3 peer metadata and planned option contracts)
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
