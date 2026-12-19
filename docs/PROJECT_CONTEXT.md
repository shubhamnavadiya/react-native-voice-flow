# Project Context (Agent Memory)

Concise technical memory for future sessions. Authoritative specs remain [docs/SRS.md](SRS.md) and [docs/ARCHITECTURE.md](ARCHITECTURE.md).

## Current Phase & Scope

- **Completed:**
  - Phase 0 — Monorepo foundation, toolchain ADRs, CI, security baseline, OSS docs (`d570da6`).
  - Phase 1 — `@voiceflow-rn/core` deterministic form engine (`acbd413`).
  - Phase 2 — Provider abstraction, conversation controller, zero-network `@voiceflow-rn/adapter-mock` (`962629e`).
  - Phase 3 — `@voiceflow-rn/react-native` (`sdk-ready-mock-only`), cached external-store snapshots, 5 hooks, 9 UI components, EN/HI localization, light/dark themes, `examples/expo-demo` (7 screens, Android Hermes bundle verified; pending owner review/commit).
- **Next phase:** Phase 4 — Public beta candidate (`0.1.0-beta.1`, mock/text only), packaging audit, release notes, owner approval gate.
- **Not implemented yet:** Live voice adapters (OpenAI/LiveKit/Pipecat), microphone/audio capture, token broker, physical device QA.

## Key Technical Notes

- `packages/react-native` exports `./dist/index.js` for `"react-native"` (Expo 58 Metro does not map `.js` relative specifiers to `.ts`/`.tsx`).
- Both `FormEngine` and `ConversationController` cache immutable snapshots for React 19 `useSyncExternalStore`.
- Pinned versions: Node `v26.12.1`, pnpm `12.29.0`, TS `6.0.3`, Zod `4.6.7`, Expo `58.1.4`, RN `0.88.2`, React `19.3.0`, RNTL `14.1.1`, `jest-expo@58.0.17`, Jest `30.5.2`, Vitest `5.1.2`.
- `pnpm-workspace.yaml` sets `allowBuilds: { '@parcel/watcher': false }`.
- Use `$env:EXPO_NO_TELEMETRY="1"` for Expo CLI commands.
- Provisional npm scope `@voiceflow-rn/*` remains `"private": true` until owner confirms `ADR-0005`.
