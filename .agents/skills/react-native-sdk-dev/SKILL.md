---
name: react-native-sdk-dev
description: >-
  Use when implementing React Native hooks, UI components, or Expo demo screens
  in @shubhamnavadiya/react-native-voice-flow or examples/expo-demo.
---

# React Native SDK Development

## Steps

1. Verify target compatibility in `docs/COMPATIBILITY.md` against current official Expo/React Native docs.
2. Keep `react` and `react-native` as peer dependencies; never bundle React or native modules into `@shubhamnavadiya/voice-flow-core`.
3. Avoid `react-native/Libraries/*` deep imports (strict TS API in React Native 0.88+).
4. Expose headless hooks with immutable snapshots and deterministic subscription cleanup alongside optional customizable UI components.
5. Add accessibility labels, roles, dynamic font support, keyboard navigation, and non-color-only state cues.
6. Stop audio capture on background, cancel, error, and unmount; show an explicit simulation banner in mock mode.
7. Run RNTL v14 async tests (`await render(...)`, `await fireEvent(...)`) and document any physical-device checks not yet executed.
