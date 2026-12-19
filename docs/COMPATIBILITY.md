# Compatibility Matrix

Strictly separates **verified/tested** environments from **not tested** and **planned** targets.

## Verified (2026-12-19)

| Target                            | Version                           | Status                        | Evidence                                                          |
| --------------------------------- | --------------------------------- | ----------------------------- | ----------------------------------------------------------------- |
| Windows PowerShell 5.1            | `26100.10248`                     | Tested / Pass                 | Phases 0–3 (`pnpm.cmd`)                                           |
| Node.js LTS                       | `v26.12.1`                        | Tested / Pass                 | Phases 0–3                                                        |
| pnpm                              | `12.29.0`                         | Tested / Pass                 | `pnpm.cmd install --frozen-lockfile`                              |
| TypeScript                        | `6.0.3`                           | Tested / Pass                 | Strict builds across all 3 packages + Expo demo                   |
| Vitest                            | `5.1.2`                           | Tested / Pass                 | 18 test files, 75/75 passed                                       |
| Jest + `jest-expo` + RNTL         | `30.5.2` / `58.0.17` / `14.1.1`   | Tested / Pass                 | 3 test suites, 14/14 passed                                       |
| Expo SDK (`expo install --check`) | `58.1.4`                          | Tested / Pass                 | `Dependencies are up to date`                                     |
| Expo Android Hermes Metro export  | RN `0.88.2`, React `19.3.0`       | Tested / Pass (bundle only)   | 747 modules -> `2.4MB` `.hbc` (does **not** verify device launch) |
| GitHub Actions (Linux + Windows)  | `ubuntu-latest`, `windows-latest` | Configured / Not run remotely | Awaits owner-approved push                                        |

## NOT Yet Tested / Unverified

| Target                                  | Planned Version                     | Status                                             |
| --------------------------------------- | ----------------------------------- | -------------------------------------------------- |
| Physical Android Device (USB ADB)       | API 24+ (compile 37 / target 36)    | **Not tested** (no device attached during Phase 3) |
| Android TalkBack / Font Scaling QA      | Physical Android                    | **Not tested**                                     |
| React Native New Architecture (runtime) | Enabled default in RN 0.88          | **Target — Unverified on device**                  |
| Physical iOS Device / VoiceOver         | Xcode 26.4+ / iOS 27                | **Not tested** (macOS unavailable on Windows)      |
| React Native CLI                        | `0.88.x`                            | **Not tested**                                     |
| Live AI Voice Providers                 | OpenAI Realtime / LiveKit / Pipecat | **Not implemented** (Phase 5–6+)                   |
