# Compatibility Matrix

This file strictly separates **verified/tested** environments from **intended targets** and **untested** platforms. Do not claim support until verified with recorded evidence.

## Verified in Phase 0 (2026-12-19)

| Target                           | Version                           | Status                                     | Notes                                       |
| -------------------------------- | --------------------------------- | ------------------------------------------ | ------------------------------------------- |
| Windows (native PowerShell 5.1)  | `26100.10248`                     | Tested / Pass (see `evidence/phase-00.md`) | Pure TS/Node checks only; use `pnpm.cmd`    |
| Node.js LTS                      | `v26.12.1`                        | Tested / Pass                              | Active LTS ("Lithium")                      |
| pnpm                             | `12.29.0`                         | Tested / Pass                              | Pinned in `packageManager`                  |
| TypeScript                       | `6.0.3`                           | Tested / Pass                              | Strict config + declarations                |
| Vitest                           | `5.1.2`                           | Tested / Pass                              | Pure TS unit & contract foundation          |
| Zod                              | `4.6.7`                           | Tested / Pass                              | Boundary validation in `@voiceflow-rn/core` |
| GitHub Actions (Linux + Windows) | `ubuntu-latest`, `windows-latest` | Configured / Not yet run remotely          | Awaits owner-approved push                  |

## Intended Targets — NOT Yet Tested or Implemented

| Target                           | Planned Version                         | Status                              | Phase                                   |
| -------------------------------- | --------------------------------------- | ----------------------------------- | --------------------------------------- |
| Expo SDK                         | `58.1.4`                                | Target — Not tested                 | Phase 3                                 |
| React Native                     | `0.88.2`                                | Target — Not tested                 | Phase 3                                 |
| React                            | `19.3.0`                                | Target — Not tested                 | Phase 3                                 |
| React Native New Architecture    | Enabled default in RN 0.88              | Target — Unverified                 | Phase 3 / Phase 6                       |
| Expo Go (mock only)              | SDK 58                                  | Not tested                          | Phase 3                                 |
| Expo Development Build (Android) | API 37 compile / API 36 target / JDK 17 | Not tested                          | Phase 3 / Phase 6                       |
| Physical Android Device          | USB ADB                                 | Not tested                          | Phase 3 / Phase 6                       |
| React Native CLI                 | `0.88.x`                                | Not tested                          | Phase 9                                 |
| Physical iOS Device              | Xcode 26.4+ / iOS 27                    | Not tested (unavailable on Windows) | Phase 9 (requires macOS / approved EAS) |
| Live AI Voice Providers          | OpenAI Realtime / LiveKit / Pipecat     | Not implemented                     | Phase 5–6+                              |

## Explicitly Unsupported / Out of Scope

- WSL, Docker, or Android emulator workflows (project targets Windows-native + physical devices)
- Real speech recognition claims in `@voiceflow-rn/adapter-mock`
- TypeScript `7.x` with current `typescript-eslint@8.76.0` (peer capped at `<6.1.0`)
- Universal React Native version compatibility claims
