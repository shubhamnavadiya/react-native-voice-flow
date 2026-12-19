# Compatibility Matrix

Strictly separates **tested and passed**, **tested and failed**, **not tested**, and **planned support** environments.

## Verified (2026-12-20 — `v0.1.0-beta.1` Post-Release Stabilization)

| Target                                     | Version                         | Status                                                 | Evidence                                                                                                                                        |
| ------------------------------------------ | ------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Windows PowerShell 5.1                     | `26100.10248`                   | Tested and passed                                      | Phases 0–4.1 (`pnpm.cmd`)                                                                                                                       |
| Node.js LTS                                | `v26.12.1`                      | Tested and passed                                      | Phases 0–4.1                                                                                                                                    |
| pnpm                                       | `12.29.0`                       | Tested and passed                                      | `pnpm.cmd install --frozen-lockfile`                                                                                                            |
| npm CLI                                    | `12.2.1`                        | Tested and passed                                      | Used for manual 2FA publish & registry checks                                                                                                   |
| TypeScript                                 | `6.0.3`                         | Tested and passed                                      | Strict builds across 3 pkgs, tests, demo & consumer smoke                                                                                       |
| Vitest (`core` + `adapter-mock`)           | `5.1.2`                         | Tested and passed                                      | 18/18 suites, 75/75 passed (`92.39%` / `87.43%` / `96.63%`)                                                                                     |
| Jest + `jest-expo` + RNTL (`react-native`) | `30.5.2` / `58.0.17` / `14.1.1` | Tested and passed                                      | 3/3 suites, 15/15 passed (`89.43%` / `81.09%` / `87.02%`)                                                                                       |
| Public npm Registry Install (`@beta`)      | `0.1.0-beta.1`                  | Tested and passed                                      | Fresh temp consumer: ESM runtime + strict TS `.d.ts` (`LIVE_REGISTRY_ESM_OK`, `LIVE_REGISTRY_TSC_OK`)                                           |
| Expo SDK (`expo install --check`)          | `58.1.4`                        | Tested and passed                                      | `Dependencies are up to date`                                                                                                                   |
| Expo Android Hermes Metro export           | RN `0.88.2`, React `19.3.0`     | Tested and passed (bundle only)                        | 747 modules → `2.4MB` `.hbc` (does **not** verify device launch)                                                                                |
| GitHub Actions `Verify (ubuntu-latest)`    | Node `26`, pnpm `12.29.0`       | Tested and passed (remote)                             | Passed on all 5 CI runs (#1–#5)                                                                                                                 |
| GitHub Actions `Dependency security audit` | `--audit-level=high`            | Tested and passed (remote)                             | Passed on all 5 CI runs (#1–#5)                                                                                                                 |
| GitHub Actions `Verify (windows-latest)`   | Node `26`, pnpm `12.29.0`       | Tested and failed (runs #1–#5) — **fix ready locally** | Failed at `Check formatting` due to missing `.gitattributes` + `core.autocrlf=true`; `.gitattributes` added locally (pending push verification) |

## Not Tested / Planned Support

| Target                                  | Version / Scope                     | Status                                                  |
| --------------------------------------- | ----------------------------------- | ------------------------------------------------------- |
| Physical Android Device (USB ADB)       | API 24+ (compile 37 / target 36)    | **Not tested** (no device attached during Phases 3–4.1) |
| Android TalkBack / Font Scaling QA      | Physical Android                    | **Not tested**                                          |
| React Native New Architecture (runtime) | Enabled default in RN 0.88          | **Not tested** (target only until device run)           |
| Physical iOS Device / VoiceOver         | Xcode 26.4+ / iOS 27                | **Not tested** (macOS unavailable on Windows)           |
| React Native CLI                        | `0.88.x`                            | **Not tested**                                          |
| Live AI Voice Providers                 | OpenAI Realtime / LiveKit / Pipecat | **Planned support** (Phases 5–6; not implemented)       |
