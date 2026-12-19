# Changelog

All notable changes to React Native Voice Flow will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and future published versions will follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
