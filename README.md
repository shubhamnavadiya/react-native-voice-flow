# React Native Voice Flow

> **Status: Initial Development (Phase 3 — React Native SDK & Expo Mock Demo Implemented)**
> Packages are **not yet published to npm**. Live voice adapters (OpenAI Realtime, LiveKit, Pipecat) and microphone/audio capture are **not implemented yet**. All conversation features currently run through the **deterministic zero-network mock adapter** (no real speech recognition). Android Metro bundling is verified; **physical Android and iOS device testing have not been run yet**.

A provider-independent, MIT-licensed conversational AI form SDK for React Native and Expo that converts traditional forms, onboarding flows, and data-entry workflows into validated, user-confirmed voice or text conversations.

## Implemented Capabilities

| Package / App                | Provisional Name             | Status                                                                                                                                                                                      |
| ---------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Core engine & contracts      | `@voiceflow-rn/core`         | Phase 1–2 implemented (`core-engine-ready`, unpublished; schema, validation, reducer, proposals, review, submission guards, provider contracts, `ConversationController`, cached snapshots) |
| Mock / text adapter          | `@voiceflow-rn/adapter-mock` | Phase 2 implemented (`mock-ready`, unpublished; deterministic zero-network simulation, 7 scenarios, no real speech recognition)                                                             |
| React Native / Expo SDK      | `@voiceflow-rn/react-native` | Phase 3 implemented (`sdk-ready-mock-only`, unpublished; 5 headless hooks, 9 accessible UI components, themes, EN/HI localization, `AppState` lifecycle)                                    |
| Expo demo app                | `examples/expo-demo`         | Phase 3 implemented (7 screens, 3 synthetic use cases, zero permissions/API keys; Android Hermes bundle verified, no physical device test yet)                                              |
| Live voice adapters & broker | Not created yet              | Planned for Phase 5–6 after feasibility spike                                                                                                                                               |

> Package scope `@voiceflow-rn` is **provisional** (HTTP 404 on npm, 2026-12-19; ownership not yet claimed).

## Local Developer Quick-Start (Windows-Native)

Prerequisites: Node.js LTS (`22.13+`, `24.3+`, or `26.x`), `pnpm` (`12.29.0` — use `pnpm.cmd` in PowerShell). No WSL, Docker, or Android emulator required.

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run check
pnpm.cmd run test:rn
pnpm.cmd run demo:core
pnpm.cmd run demo:mock
$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run export:android
```

## Documentation Map

- [docs/REACT_NATIVE_SDK.md](docs/REACT_NATIVE_SDK.md) · [HOOKS_API.md](docs/HOOKS_API.md) · [COMPONENTS_API.md](docs/COMPONENTS_API.md)
- [docs/THEMING.md](docs/THEMING.md) · [ACCESSIBILITY.md](docs/ACCESSIBILITY.md) · [LOCALIZATION.md](docs/LOCALIZATION.md) · [EXPO_DEMO.md](docs/EXPO_DEMO.md)
- [docs/CORE_ENGINE.md](docs/CORE_ENGINE.md) · [PROVIDER_CONTRACT.md](docs/PROVIDER_CONTRACT.md) · [MOCK_PROVIDER.md](docs/MOCK_PROVIDER.md)
- [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md) · [THREAT_MODEL.md](docs/THREAT_MODEL.md) · [TEST_PLAN.md](docs/TEST_PLAN.md)
- [docs/decisions/](docs/decisions/) (ADR-0001 to ADR-0012) · [docs/evidence/phase-03.md](docs/evidence/phase-03.md)

## License & Maintainer

Draft [MIT License](LICENSE) — Copyright (c) 2026 Shubham Navadiya (subject to owner confirmation). Proposed primary maintainer: **Shubham Navadiya** ([GitHub](https://github.com/shubhamnavadiya)).
