# Environment Verification & Compatibility Decisions

Verified on: **2026-12-19** (Windows-native host, no WSL, no Docker, no Android emulator).

## Local Machine Verification

| Tool                    | Detected Version / Path                                          | Status       | Notes                                                                                                                        |
| ----------------------- | ---------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| OS / Shell              | Windows (PowerShell `5.1.26100.10248`)                           | Verified     | `Get-CimInstance` blocked in sandbox; exact RAM not queried via CIM                                                          |
| Git                     | `2.56.0.windows.4`                                               | Verified     | `user.name=Shubham Navadiya`, branch `main`, clean working tree                                                              |
| Git Remote              | `https://github.com/shubhamnavadiya/react-native-voice-flow.git` | Verified     | `origin/main` configured (commit `97ac1f5 first commit`)                                                                     |
| Node.js                 | `v26.12.1` (`C:\Program Files\nodejs\node.exe`)                  | Verified     | Active LTS ("Lithium", entered LTS Oct 28, 2026)                                                                             |
| npm                     | `12.2.1` (`npm.cmd`)                                             | Verified     | `npm.ps1` blocked by PowerShell ExecutionPolicy; use `npm.cmd`                                                               |
| pnpm                    | `12.29.0` (`pnpm.cmd`)                                           | Verified     | `pnpm.ps1` blocked by PowerShell ExecutionPolicy; latest on pnpm.io is `12.30.1`                                             |
| Java / JDK              | `17.0.12+8-LTS` (`C:\Program Files\Java\jdk-17`)                 | Verified     | `JAVA_HOME` set; Oracle `javapath` entry appeared earlier in `PATH`                                                          |
| ADB                     | `1.0.41` / Platform-Tools `37.0.1-15733141`                      | Verified     | `C:\Users\thesh\AppData\Local\Android\Sdk\platform-tools\adb.exe`                                                            |
| Android SDK             | `C:\Users\thesh\AppData\Local\Android\Sdk`                       | Verified     | `ANDROID_HOME` set; platforms: `android-34`, `35`, `36`, `37.0`; build-tools: `34.0.0`–`37.0.0`; NDK: `26.1`, `27.1`, `30.0` |
| Physical Android Device | Not checked in Phase 0                                           | Not verified | Required in Phase 3 / Phase 6                                                                                                |
| macOS / Xcode / iOS     | Unavailable on Windows                                           | Not verified | Requires macOS or owner-approved EAS cloud build                                                                             |

## Selected & Compatible Versions (Verified via Official Docs & npm Registry)

| Component                       | Selected / Target Version                                    | Role                | Source / Rationale                                                                                                                                                 |
| ------------------------------- | ------------------------------------------------------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Node.js LTS                     | `^22.13.0 \|\| ^24.3.0 \|\| >=26.0.0` (local: `26.12.1`)     | Runtime             | Matches Expo SDK 58, ESLint 10, Vitest 5, RNTL 14                                                                                                                  |
| pnpm                            | `12.29.0` (pinned via `packageManager`)                      | Package manager     | Matches locally installed version without forcing global upgrade                                                                                                   |
| TypeScript                      | `6.0.3` (exact pin)                                          | Compiler            | Matches `expo-template-blank-typescript@58.0.40` (`~6.0.3`) and satisfies `typescript-eslint@8.76.0` peer `>=4.8.4 <6.1.0` (`7.1.2` rejected due to peer mismatch) |
| Zod                             | `4.6.7` (exact pin)                                          | Runtime validation  | Installed in `@shubhamnavadiya/voice-flow-core`                                                                                                                    |
| ESLint                          | `10.17.0` + `@eslint/js@10.0.1` + `typescript-eslint@8.76.0` | Linting             | Flat config mandatory in ESLint 10                                                                                                                                 |
| Prettier                        | `3.10.3` + `eslint-config-prettier@10.2.0`                   | Formatting          | Compatible with ESLint 10                                                                                                                                          |
| Vitest                          | `5.1.2` + `@vitest/coverage-v8@5.1.2`                        | Core/contract tests | Supports Node 26 LTS                                                                                                                                               |
| Expo SDK                        | `58.1.4` (target for Phase 3)                                | Mobile platform     | Official stable SDK; requires `compileSdkVersion 37`, `targetSdkVersion 36`, `minSdkVersion 24`, JDK 17                                                            |
| React Native                    | `0.88.2` (target for Phase 3)                                | Mobile runtime      | Bundled with Expo SDK 58; strict TS API enabled by default                                                                                                         |
| React                           | `19.3.0` (target for Phase 3)                                | UI runtime          | Bundled with Expo SDK 58                                                                                                                                           |
| `@testing-library/react-native` | `14.1.1` (target for Phase 3)                                | RN component tests  | Async v14 APIs for React 19 / RN 0.88                                                                                                                              |
| `jest-expo` / `jest`            | `~58.0.17` / `^30.5.2` (target for Phase 3)                  | RN test runner      | Peer-matched to Expo SDK 58                                                                                                                                        |

## Missing or Attention Items

1. **PowerShell ExecutionPolicy**: Running `npm` or `pnpm` without `.cmd` fails with `PSSecurityException`. Use `pnpm.cmd` and `npm.cmd` (or adjust user-scoped ExecutionPolicy manually if desired — agents do not modify OS settings).
2. **Global `java` on `PATH`**: Oracle `javapath` appears before `jdk-17\bin` and hung when invoked bare in the sandbox. Prefer `& "$env:JAVA_HOME\bin\java.exe"` or place `%JAVA_HOME%\bin` earlier in user `PATH` if Gradle encounters issues in Phase 3+.
3. **Physical Device**: Not connected/tested during Phase 0.
4. **iOS Tooling**: Unavailable on Windows native.

## Official Documentation References

- Node.js releases: https://nodejs.org/
- Expo SDK docs & monorepo guide: https://docs.expo.dev/guides/monorepos/
- Expo SDK 58 build requirements: https://docs.expo.dev/build/setup/
- pnpm docs: https://pnpm.io/
- ESLint v10 docs: https://eslint.org/
- typescript-eslint docs: https://typescript-eslint.io/
- Zod v4 docs: https://zod.dev/
