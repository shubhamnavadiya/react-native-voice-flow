# Project Context (Agent Memory)

Concise technical memory for future sessions. Authoritative specs remain [docs/SRS.md](SRS.md) and [docs/ARCHITECTURE.md](ARCHITECTURE.md).

## Product Vision

Provider-independent, MIT-licensed conversational AI form SDK for React Native and Expo. Converts structured forms, onboarding, and data-entry workflows into validated, user-reviewed voice or text conversations.

## Core Invariants

- `packages/core` is pure TypeScript (`zod@4.6.7` only): no React, React Native, Expo, native modules, Node I/O, or AI provider SDK imports.
- Model/provider output is untrusted proposal data only — strict envelope, ID, revision, generation, session, type, and size validation required.
- Partial transcripts never mutate fields; final transcripts never directly commit values without a validated proposal.
- No automatic form submission or arbitrary tool execution by any model or transcript.
- Sensitive fields stay manual/local by default and are excluded from provider context; zero default persistence or telemetry.
- No permanent provider API keys in mobile client bundles (`EXPO_PUBLIC_*` never holds secrets).

## Current Phase & Scope

- **Completed:**
  - Phase 0 — Monorepo foundation, toolchain ADRs, CI, security baseline, rules/skills, OSS docs (`d570da6`).
  - Phase 1 — `@voiceflow-rn/core` deterministic form engine (`acbd413`).
  - Phase 2 — Provider abstraction, conversation controller, zero-network `@voiceflow-rn/adapter-mock` with 7 scenarios, reusable contract suite (pending owner review/commit).
- **Next phase:** Phase 3 — `@voiceflow-rn/react-native` headless hook + customizable accessible UI components + Expo SDK 58 demo app.
- **Not implemented yet:** RN hook/components, Expo demo, live voice adapters (OpenAI/LiveKit/Pipecat), token broker.

## Environment & Versions

- Windows-native only; no WSL, Docker, or emulator; physical Android phone for device QA.
- Hardware benchmark host: Intel i7-1065G7 @ 1.30GHz, 7.77 GiB RAM, Node `v26.12.1` (LTS), pnpm `12.29.0` (use `pnpm.cmd` in PowerShell).
- Pinned toolchain: `typescript@6.0.3`, `zod@4.6.7`, `vitest@5.1.2`, `eslint@10.17.0`, `typescript-eslint@8.76.0`, `prettier@3.10.3`.
- Target RN stack (Phase 3): Expo `58.1.4`, React Native `0.88.2`, React `19.3.0`, RNTL `14.1.1`, `jest-expo@~58.0.17`.

## Naming & Publication

- Repository: `https://github.com/shubhamnavadiya/react-native-voice-flow`
- Provisional npm scope: `@voiceflow-rn/*` (HTTP 404 on 2026-12-19; ownership **not** claimed). All packages remain `"private": true`.
- Owner approval required before git push, tag, GitHub release, npm publish, paid API calls, or EAS builds.
