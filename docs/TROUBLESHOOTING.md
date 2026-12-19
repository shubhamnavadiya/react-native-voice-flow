# Troubleshooting

## Windows PowerShell: `pnpm.ps1` / `npm.ps1` Blocked

PowerShell ExecutionPolicy may block `.ps1` shims. Invoke `pnpm.cmd` and `npm.cmd` directly rather than changing machine-wide execution policies.

## Expo CLI `EPERM` Writing `~/.expo/state.json`

Disable Expo telemetry in restricted environments:

```powershell
$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run export:android
```

## Expo `install:check` or `pnpm install` Permission / Network Errors

`expo install --check` writes to `%USERPROFILE%\.expo\native-modules-cache` and checks the network. Run outside restricted sandboxes with internet connectivity when validating Expo SDK compatibility.

## Metro Resolution Errors in Monorepo

Ensure workspace packages are built (`pnpm.cmd run build`) so `packages/react-native/dist/index.js` exists. `@shubhamnavadiya/react-native-voice-flow` points its `"react-native"` export directly to `./dist/index.js` because Expo SDK 58 Metro does not map `.js` relative imports to `.ts`/`.tsx` source files.

## `useSyncExternalStore` Infinite Loop Warnings

Keep snapshots referentially cached when subscribing to external stores. Both `FormEngine.getSnapshot()` and `ConversationController.getSnapshot()` cache immutable snapshots in `0.1.0-beta.1+`.

## `workspace:*` Appears in Custom Consumer App

Never copy raw `packages/*/package.json` manifests into an external project. Always pack tarballs via `pnpm.cmd run release:pack` (which resolves `workspace:*` to `0.1.0-beta.1`) and verify with `pnpm.cmd run release:inspect`.

## `npm install @shubhamnavadiya/voice-flow-core` Returns 404 or No Matching Version

1. Before public beta release, packages are unpublished (`private: true`).
2. After beta-only publication, specify `@beta` or an exact version (`@0.1.0-beta.1`) because beta prereleases are not tagged `latest`.

## Android `java` Hangs

If Gradle/Java hangs because Oracle `javapath` precedes JDK 17 on `PATH`, run `& "$env:JAVA_HOME\bin\java.exe"` or prioritize `%JAVA_HOME%\bin` in your user `PATH`.

## iOS Builds on Windows

Native iOS builds and VoiceOver testing require macOS/Xcode or an owner-approved cloud build service.
