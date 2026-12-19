# Blockers & Open Risks

Last updated: **2026-12-19**.

## Active Blockers for Phase 0

None blocking Phase 0 foundation setup. All items below are **non-blocking for Phase 0** or **future-phase prerequisites**:

| ID   | Area                        | Description                                                                                                                                       | Severity | Impacted Phase    | Mitigation / Owner Action                                                                                     |
| ---- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------- | ------------------------------------------------------------------------------------------------------------- |
| B-01 | npm Scope Ownership         | `@voiceflow-rn` returned HTTP 404 on npm registry (2026-12-19), meaning unregistered — owner must claim or pick an owned scope before publishing. | Medium   | Phase 4           | Packages stay `"private": true` until owner confirms scope in ADR-0005.                                       |
| B-02 | PowerShell ExecutionPolicy  | `npm.ps1` and `pnpm.ps1` blocked by local Windows ExecutionPolicy.                                                                                | Low      | All               | Use `pnpm.cmd` and `npm.cmd` directly (documented in `docs/LOCAL_SETUP_WINDOWS.md`).                          |
| B-03 | `java` on PATH              | Oracle `javapath` precedes `jdk-17\bin` and hung in sandbox when invoked bare.                                                                    | Low      | Phase 3 / Phase 6 | Invoke `& "$env:JAVA_HOME\bin\java.exe"` or prioritize `JAVA_HOME\bin` in user PATH manually if Gradle hangs. |
| B-04 | Physical Android Device     | Not connected/tested in Phase 0.                                                                                                                  | Info     | Phase 3 / Phase 6 | Connect physical Android phone via USB ADB before RN/voice QA.                                                |
| B-05 | iOS Native Tooling          | macOS/Xcode unavailable on Windows host.                                                                                                          | Info     | Phase 9           | Keep iOS labelled "not tested" until macOS or approved EAS build + physical iOS device testing.               |
| B-06 | GitHub Action SHA Pinning   | `.github/workflows/*.yml` currently use major tags (`@v4`); immutable commit SHA pinning recommended before public release.                       | Low      | Phase 4           | Pin actions to reviewed commit SHAs in Phase 4 hardening.                                                     |
| B-07 | Live Provider Compatibility | Real-time RN WebRTC / New Architecture transport compatibility not yet spiked.                                                                    | Info     | Phase 5           | Keep mock-only until Phase 5 spike confirms official docs and native build.                                   |
