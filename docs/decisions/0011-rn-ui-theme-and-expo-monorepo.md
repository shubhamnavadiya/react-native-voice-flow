# ADR-0011: React Native UI, Theming, Localization, and Expo Monorepo Exports

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

Expo SDK 58 / Metro monorepo resolution does not map TypeScript `.js` relative import specifiers back to `.ts`/`.tsx` source files when `"react-native"` points directly at `./src/index.ts`. Heavy UI, icon, font, or navigation dependencies would also bloat the SDK.

## Decision

1. Point `@shubhamnavadiya/react-native-voice-flow` `"react-native"` and `exports["."]["react-native"]` to compiled `./dist/index.js` (matching `@shubhamnavadiya/voice-flow-core` and `@shubhamnavadiya/voice-flow-adapter-mock`) with zero speculative Metro resolver overrides.
2. Keep `examples/expo-demo/metro.config.js` as the official minimal `expo/metro-config` default.
3. Build lightweight, dependency-free theme (`defaultLightTheme`, `defaultDarkTheme`, `resolveTheme`), localization (`defaultEnglishStrings`, `hindiExampleStrings`, `resolveStrings`), and built-in React Native primitive components.
4. Keep `react` and `react-native` strictly as required peer dependencies; keep navigation strictly outside the SDK.
5. Guard `AppState` cleanup safely for mocked test environments (e.g., `jest-expo` defaults returning `undefined`).

## Verification

- `expo install --check`: `Dependencies are up to date`.
- `expo export --platform android`: 747 modules bundled into `2.4MB` Hermes `.hbc` with zero errors.
