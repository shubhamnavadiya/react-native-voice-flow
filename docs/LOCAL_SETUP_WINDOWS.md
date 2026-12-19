# Local Setup Guide (Windows-Native)

This guide uses **Windows-native tooling only**. No WSL, Docker, or Android emulator is required.

## Prerequisites

| Tool                                  | Required Version                                  | Verified Local Reference |
| ------------------------------------- | ------------------------------------------------- | ------------------------ |
| Node.js LTS                           | `22.13+`, `24.3+`, or `26.x`                      | `v26.12.1`               |
| pnpm                                  | `12.29.0` (exact `packageManager` pin)            | `12.29.0`                |
| Git                                   | Recent Git for Windows                            | `2.56.0.windows.4`       |
| Java JDK (Phase 3+ Android builds)    | JDK 17                                            | `17.0.12` (`JAVA_HOME`)  |
| Android SDK (Phase 3+ Android builds) | API 37 compile / API 36 target / `platform-tools` | `ANDROID_HOME`           |

If any tool is missing, install manually from official sources (do not let scripts silently alter global tooling):

- Node.js LTS: https://nodejs.org/ (Windows installer `.msi`)
- pnpm: `npm.cmd install -g pnpm@12.29.0` (or enable via Corepack after owner approval)
- Git for Windows: https://git-scm.com/download/win
- JDK 17 (Phase 3+): Eclipse Temurin 17 MSI from https://adoptium.net/
- Android Studio / SDK Command-Line Tools (Phase 3+): https://developer.android.com/studio

## PowerShell `.cmd` Note

If Windows PowerShell reports:

```text
File ... pnpm.ps1 cannot be loaded because running scripts is disabled on this system.
```

Run `pnpm.cmd` and `npm.cmd` directly instead of changing machine-wide execution policies.

## Workspace Setup

```powershell
git status
pnpm.cmd install --frozen-lockfile
```

## Common Commands

| Command                         | Purpose                                               |
| ------------------------------- | ----------------------------------------------------- |
| `pnpm.cmd run format`           | Format files with Prettier                            |
| `pnpm.cmd run format:check`     | Check formatting                                      |
| `pnpm.cmd run lint`             | Run ESLint across workspace                           |
| `pnpm.cmd run lint:fix`         | Auto-fix lint issues                                  |
| `pnpm.cmd run typecheck`        | Typecheck all packages and tests                      |
| `pnpm.cmd run test`             | Run Vitest unit & contract tests                      |
| `pnpm.cmd run test:coverage`    | Run tests with V8 coverage                            |
| `pnpm.cmd run build`            | Compile ESM `.js`, `.d.ts`, and maps for all packages |
| `pnpm.cmd run check:boundaries` | Verify `packages/core` stays pure                     |
| `pnpm.cmd run check:secrets`    | Scan workspace for committed secrets / `.env`         |
| `pnpm.cmd run check:repo`       | Verify required files and package metadata            |
| `pnpm.cmd run check`            | Run all automated Phase 0 checks sequentially         |
| `pnpm.cmd run clean`            | Remove build outputs and coverage directory           |

## Physical Android Device Setup (Phase 3+)

1. Enable **Developer Options** and **USB Debugging** on your physical Android phone.
2. Connect via USB cable and approve the RSA debugging prompt on the phone.
3. Verify visibility:
   ```powershell
   & "$env:ANDROID_HOME\platform-tools\adb.exe" devices
   ```
4. No emulator is needed. Keep RAM usage light on 8 GB laptops by running checks sequentially rather than keeping multiple Metro/Gradle daemons open.

## iOS Build Verification Note

Local iOS native compilation requires **macOS + Xcode 26.4+**. Windows developers cannot run local iOS builds; iOS verification requires an authorized macOS machine or an owner-approved Expo EAS cloud build plus a physical iOS device.

## Troubleshooting

- **`ERR_PNPM_LOCKFILE_CONFIG_MISMATCH` or missing deps**: Run `pnpm.cmd install` only after confirming intended `package.json` changes.
- **Bare `java -version` hangs**: Ensure `C:\Program Files\Java\jdk-17\bin` comes before `Oracle\Java\javapath` in your user `PATH`, or invoke `& "$env:JAVA_HOME\bin\java.exe"`.
- **High memory usage on 8 GB RAM**: Avoid parallel heavy watchers; run `pnpm.cmd run check` sequentially.
- **CRLF vs LF warnings**: `.editorconfig` and Prettier enforce LF for source/docs and CRLF for `.ps1/.bat/.cmd`.

## Contribution Workflow

See [../CONTRIBUTING.md](../CONTRIBUTING.md) and run `pnpm.cmd run check` before opening a pull request.
