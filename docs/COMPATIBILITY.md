# Compatibility Matrix

Strictly separates **tested and passed**, **not tested**, and **planned support** environments.

## Verified (2026-12-20 — `v0.1.0-beta.1` Candidate)

| Target                                     | Version                           | Status                                     | Evidence                                                         |
| ------------------------------------------ | --------------------------------- | ------------------------------------------ | ---------------------------------------------------------------- |
| Windows PowerShell 5.1                     | `26100.10248`                     | Tested and passed                          | Phases 0–4 (`pnpm.cmd`)                                          |
| Node.js LTS                                | `v26.12.1`                        | Tested and passed                          | Phases 0–4                                                       |
| pnpm                                       | `12.29.0`                         | Tested and passed                          | `pnpm.cmd install --frozen-lockfile`                             |
| npm CLI                                    | `12.2.1`                          | Verified installed                         | Ready for manual initial publish (satisfies `>=11.5.1`)          |
| TypeScript                                 | `6.0.3`                           | Tested and passed                          | Strict builds across 3 packages, tests, demo & consumer smoke    |
| Vitest (`core` + `adapter-mock`)           | `5.1.2`                           | Tested and passed                          | 18/18 suites, 75/75 passed (`92.39%` / `87.43%` / `96.63%`)      |
| Jest + `jest-expo` + RNTL (`react-native`) | `30.5.2` / `58.0.17` / `14.1.1`   | Tested and passed                          | 3/3 suites, 15/15 passed (`89.43%` / `81.09%` / `87.02%`)        |
| Offline Tarball Consumer Smoke             | `0.1.0-beta.1` `.tgz`             | Tested and passed                          | `release:inspect` + `release:smoke` (Node ESM + TS `.d.ts`)      |
| Expo SDK (`expo install --check`)          | `58.1.4`                          | Tested and passed                          | `Dependencies are up to date`                                    |
| Expo Android Hermes Metro export           | RN `0.88.2`, React `19.3.0`       | Tested and passed (bundle only)            | 747 modules → `2.4MB` `.hbc` (does **not** verify device launch) |
| GitHub Actions (Linux + Windows)           | `ubuntu-latest`, `windows-latest` | Configured (SHA-pinned) / Not run remotely | Awaits owner-approved push                                       |

## Not Tested / Planned Support

| Target                                  | Version / Scope                     | Status                                                |
| --------------------------------------- | ----------------------------------- | ----------------------------------------------------- |
| Physical Android Device (USB ADB)       | API 24+ (compile 37 / target 36)    | **Not tested** (no device attached during Phases 3–4) |
| Android TalkBack / Font Scaling QA      | Physical Android                    | **Not tested**                                        |
| React Native New Architecture (runtime) | Enabled default in RN 0.88          | **Not tested** (target only until device run)         |
| Physical iOS Device / VoiceOver         | Xcode 26.4+ / iOS 27                | **Not tested** (macOS unavailable on Windows)         |
| React Native CLI                        | `0.88.x`                            | **Not tested**                                        |
| Public npm Registry Install (`@beta`)   | `0.1.0-beta.1`                      | **Not tested** (not yet published)                    |
| Live AI Voice Providers                 | OpenAI Realtime / LiveKit / Pipecat | **Planned support** (Phases 5–6; not implemented)     |
