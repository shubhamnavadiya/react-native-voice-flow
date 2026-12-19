# Phase 0 Evidence — Project Foundation & Engineering Setup

- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya
- **Repository:** `https://github.com/shubhamnavadiya/react-native-voice-flow`
- **Branch / Base Commit:** `main` @ `97ac1f5` (`first commit`) — working tree dirty with uncommitted Phase 0 foundation changes (no push, tag, or publish performed)
- **Phase Status:** **COMPLETE (pending human review and commit approval)**

## 1. Phase Objective

Establish the reproducible, Windows-native `pnpm` workspace monorepo, strict TypeScript/ESLint/Prettier/Vitest tooling, minimal Phase 0 package boundaries (`core`, `adapter-mock`, `react-native`), CI/CD workflows, community templates, Antigravity rules/skills, ADRs, security baseline, open-source governance docs, and project memory. Do **not** implement Phase 1+ features, live voice adapters, or publish packages.

## 2. Environment Verification (Actual Local Output)

- **OS / Shell:** Windows PowerShell `5.1.26100.10248`
- **Git:** `2.56.0.windows.4` (`origin` = `https://github.com/shubhamnavadiya/react-native-voice-flow.git`)
- **Node.js:** `v26.12.1` (Active LTS "Lithium")
- **npm:** `12.2.1` (via `npm.cmd`; `npm.ps1` blocked by ExecutionPolicy)
- **pnpm:** `12.29.0` (via `pnpm.cmd`; `pnpm.ps1` blocked by ExecutionPolicy; latest upstream noted as `12.30.1`)
- **Java / JDK:** `17.0.12+8-LTS` at `C:\Program Files\Java\jdk-17` (`JAVA_HOME` set)
- **ADB:** `1.0.41` / Platform-Tools `37.0.1-15733141` at `C:\Users\thesh\AppData\Local\Android\Sdk\platform-tools\adb.exe`
- **Android SDK:** `C:\Users\thesh\AppData\Local\Android\Sdk` (`ANDROID_HOME` set; platforms `android-34`, `35`, `36`, `37.0`; build-tools `34.0.0`–`37.0.0`; NDK `26.1`, `27.1`, `30.0`)
- **Not verified in Phase 0:** Physical Android device connection, exact system RAM via `Get-CimInstance` (blocked in sandbox), macOS/Xcode/iOS tooling (unavailable on Windows).

## 3. Selected Dependency Versions

### Installed in Phase 0 (exact pinned)

- Runtime (`@voiceflow-rn/core`): `zod@4.6.7` (MIT)
- Dev (root): `typescript@6.0.3`, `vitest@5.1.2`, `@vitest/coverage-v8@5.1.2`, `eslint@10.17.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.76.0`, `eslint-config-prettier@10.2.0`, `globals@17.15.0`, `prettier@3.10.3`, `@types/node@26.6.12`
- Package manager pin: `pnpm@12.29.0`

### Deferred Targets (documented, not installed in Phase 0)

- Expo SDK `58.1.4`, React Native `0.88.2`, React `19.3.0`, `@testing-library/react-native@14.1.1`, `jest-expo@~58.0.17`, `jest@^30.5.2` (Phase 3)

### Registry Name Availability Check (2026-12-19, read-only)

- `react-native-voice-flow`: HTTP `404`
- `@voiceflow-rn/core`: HTTP `404`
- `@voiceflow-rn/adapter-mock`: HTTP `404`
- `@voiceflow-rn/react-native`: HTTP `404`
- `@react-native-voice-flow/core`: HTTP `404`
- Ownership is **not claimed**; all packages remain `"private": true`.

## 4. Created & Modified Files

### Modified

- `AGENTS.md` (preserved all original rules; added pointers to `.agents/rules/`, `.agents/skills/`, project memory, and Windows `pnpm.cmd` note)

### Created

- **Workspace & tooling:** `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `.npmrc`, `tsconfig.base.json`, `tsconfig.json`, `tsconfig.tests.json`, `eslint.config.mjs`, `.prettierrc.json`, `.prettierignore`, `.editorconfig`, `.gitignore`, `.env.example`, `vitest.config.ts`
- **Packages (all `private: true`, `status: 'foundation-only'`):**
  - `packages/core/` (`package.json`, `tsconfig.json`, `tsconfig.build.json`, `README.md`, `src/contracts.ts`, `src/errors.ts`, `src/limits.ts`, `src/index.ts`)
  - `packages/adapter-mock/` (`package.json`, `tsconfig.json`, `tsconfig.build.json`, `README.md`, `src/index.ts`)
  - `packages/react-native/` (`package.json`, `tsconfig.json`, `tsconfig.build.json`, `README.md`, `src/index.ts`)
  - `examples/expo-demo/README.md` (deferred notice only)
- **Scripts & tests:** `scripts/clean.mjs`, `scripts/check-boundaries.mjs`, `scripts/check-secrets.mjs`, `scripts/check-repo.mjs`, `tests/fixtures/synthetic-schema.ts`, `tests/contract/provider-contract.test.ts`, `tests/core-foundation.test.ts`, `tests/packages-foundation.test.ts`
- **GitHub CI & templates:** `.github/workflows/ci.yml`, `.github/workflows/release-manual.yml`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/{bug_report,feature_request,provider_adapter_request,documentation}.yml`
- **Antigravity customizations (no executable hooks):**
  - `.agents/rules/{architecture,typescript,react-native,security-privacy,testing,git-release,documentation,dependencies}.md`
  - `.agents/skills/{architecture-review,typescript-package-dev,react-native-sdk-dev,unit-test-creation,provider-adapter-dev,security-review,documentation-generation,release-preparation}/SKILL.md`
- **OSS governance:** `README.md`, `LICENSE` (draft MIT), `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `MAINTAINERS.md`, `CHANGELOG.md`, `ROADMAP.md`, `THIRD_PARTY_NOTICES.md`
- **Docs, memory & ADRs:** `docs/ENVIRONMENT.md`, `docs/LOCAL_SETUP_WINDOWS.md`, `docs/PROJECT_CONTEXT.md`, `docs/DEVELOPMENT_STATUS.md`, `docs/DECISIONS.md`, `docs/BLOCKERS.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/COMPATIBILITY.md`, `docs/TEST_PLAN.md`, `docs/THREAT_MODEL.md`, `docs/API.md`, `docs/RELEASE_CHECKLIST.md`, `docs/GITHUB_SETUP.md`, `docs/decisions/0001-0005*.md`, `docs/evidence/phase-00.md`

### Preserved Planning Docs (Untouched)

- `START-HERE.md`, `docs/SRS.md`, `docs/ARCHITECTURE.md`, `docs/RELEASE-PLAN.md`, `prompts/PHASES.md`

## 5. Architecture Decisions

- [ADR-0001](../decisions/0001-provider-independent-core.md) — Provider-Independent Core Architecture
- [ADR-0002](../decisions/0002-schema-validation-and-user-confirmation.md) — Schema Validation and User Confirmation
- [ADR-0003](../decisions/0003-monorepo-and-toolchain-selection.md) — Monorepo and Toolchain Selection
- [ADR-0004](../decisions/0004-security-and-privacy-principles.md) — Security and Privacy Principles
- [ADR-0005](../decisions/0005-package-naming-and-distribution.md) — Package Naming and Distribution Strategy (provisional)

## 6. Commands Executed & Actual Results

| Command                                                            | Exit Code | Actual Result Summary                                                                                                                                                                    |
| ------------------------------------------------------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm.cmd install`                                                 | `0`       | Resolved 323 packages (81% reused from store) in 15.2s; no peer errors                                                                                                                   |
| `pnpm.cmd run format`                                              | `0`       | Formatted 26 files with Prettier                                                                                                                                                         |
| `pnpm.cmd run check`                                               | `0`       | All 8 gates passed: `format:check`, `build` (3 pkgs), `lint`, `typecheck` (3 pkgs + tests), `check:boundaries`, `check:secrets`, `check:repo` (49 files), `test` (3 files, 10/10 passed) |
| `pnpm.cmd run test:coverage`                                       | `0`       | 3 test files, 10/10 passed; V8 coverage: **100% Stmts / 100% Branch / 100% Funcs / 100% Lines** across runtime Phase 0 files (`contracts.ts` excluded as pure types)                     |
| `pnpm.cmd install --frozen-lockfile`                               | `0`       | Lockfile passed supply-chain policies; up to date (107ms)                                                                                                                                |
| `pnpm.cmd audit --prod --audit-level=high`                         | `0`       | `No known vulnerabilities found`                                                                                                                                                         |
| `pnpm.cmd -r --filter "./packages/*" exec pnpm.cmd pack --dry-run` | `0`       | All 3 tarballs contain only `dist/`, `LICENSE`, `package.json`, `README.md`                                                                                                              |
| ESM `dist/index.js` smoke import (`node -e ...`)                   | `0`       | Verified runtime exports from all 3 compiled packages                                                                                                                                    |

### Initial Issues Encountered & Resolved (1 Attempt Each)

1. `AbortSignal` unavailable under pure `"lib": ["ES2022"]` → introduced portable `AbortSignalLike` interface in `packages/core/src/contracts.ts` (avoids pulling full DOM types into core).
2. Relative import typo in `tests/core-foundation.test.ts` (`../fixtures/...` → `./fixtures/...`).
3. ESLint `projectService` couldn't locate root `tests/` / `vitest.config.ts` → added root `tsconfig.json` extending `tsconfig.tests.json` and path aliases.
4. `packages/adapter-mock` ESLint needed built `core/dist/*.d.ts` → ordered `build` before `lint`/`typecheck` in `package.json` `check` script and `ci.yml`.
5. Prettier flagged 26 newly written files → fixed via `pnpm.cmd run format`.
6. Minor ESLint rule adjustments (`prefer-optional-chain` in `scripts/check-repo.mjs`, `restrict-template-expressions` for plain JS `scripts/*.mjs`).

## 7. Build & Test Coverage Summary

- **Build outputs:** `.js`, `.js.map`, `.d.ts`, and `.d.ts.map` emitted cleanly in `packages/core/dist/`, `packages/adapter-mock/dist/`, and `packages/react-native/dist/`.
- **Coverage note:** Measured 100% reflects only minimal Phase 0 foundation code (`errors.ts`, `limits.ts`, `index.ts` entrypoints). Phase 1 will enforce the >=80% branch target on substantive schema/reducer logic.

## 8. Security Review Findings

- Zero secrets, `.env` files, recordings, transcripts, or personal data detected (`check:secrets` passed).
- `pnpm audit --prod --audit-level=high` reported 0 known vulnerabilities.
- Only one runtime dependency exists (`zod@4.6.7`, MIT license).
- GitHub Actions workflows use least-privilege `permissions: contents: read`, `persist-credentials: false`, frozen lockfile, and no PR secrets.
- `release-manual.yml` is manual validation only (no automatic npm publication).
- Note: GitHub Actions currently reference `@v4` tags; immutable commit SHA pinning is tracked as non-blocking item `B-06` for Phase 4.

## 9. Known Limitations & Remaining Blockers

- **Non-blocking Phase 0 items (see [docs/BLOCKERS.md](../BLOCKERS.md)):**
  - `B-01`: `@voiceflow-rn` scope ownership not yet claimed; trademark check vs `@voiceflow/*` pending owner decision.
  - `B-02`: PowerShell ExecutionPolicy blocks `.ps1` shims (`pnpm.cmd` / `npm.cmd` required).
  - `B-03`: Oracle `javapath` appears before JDK 17 in `PATH` and hung in sandbox when invoked bare.
  - `B-04`: Physical Android device not tested in Phase 0.
  - `B-05`: iOS native builds unavailable on Windows.
  - `B-06`: Action commit-SHA pinning deferred to Phase 4.
  - `B-07`: Live voice provider transport compatibility not yet spiked (Phase 5).
- **Manual checks not run:** Remote GitHub Actions execution (not pushed yet), physical Android testing, iOS testing, Expo bundling (Phase 3), external tarball consumer install (Phase 4).

## 10. Suggested Git Commit Message

```text
chore: initialize voice flow SDK monorepo and engineering foundation
```

## 11. Phase 1 Prerequisites

1. Owner reviews Phase 0 deliverables, draft MIT `LICENSE`, and provisional `@voiceflow-rn` scope decision (`ADR-0005`).
2. Owner approves commit/push (optional) and authorizes starting Phase 1.
3. Phase 1 scope (`prompts/PHASES.md`): core schema/constraint/default validation with Zod, pure deterministic reducer, proposal envelope, revision/event deduplication, explicit review & submit guard, property/fuzz tests, and 30-field benchmark.
