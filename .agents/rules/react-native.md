---
description: React Native, Expo, accessibility, and physical-device development rules.
---

# React Native Development Rule

- Declare `react` and `react-native` as peer dependencies; never bundle duplicate React instances.
- Target Expo SDK 58 / React Native 0.88 / React 19.3 compatibility, but label New Architecture and device support as unverified until actually tested.
- Provide headless hooks plus optional customizable UI components; do not force Redux, Zustand, or navigation libraries on consumers.
- Ensure accessibility labels, roles, dynamic font scaling, keyboard usability, and non-color-only state indicators.
- Stop microphone capture on background, cancel, error teardown, or unmount (Phase 3/6+).
- Clearly distinguish simulated mock mode from real voice recognition in UI banners and docs.
- Use Windows-native tooling and physical Android devices; never require WSL, Docker, or Android emulator.
