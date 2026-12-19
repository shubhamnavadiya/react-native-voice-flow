# Project Context (Agent Memory)

Concise technical memory for future sessions. Authoritative specs remain [docs/SRS.md](SRS.md) and [docs/ARCHITECTURE.md](ARCHITECTURE.md).

## Current Phase & Scope

- **Completed:**
  - Phase 0 (`d570da6`) — Monorepo foundation, toolchain ADRs, CI, security baseline, OSS docs.
  - Phase 1 (`acbd413`) — Core deterministic form engine.
  - Phase 2 (`962629e`) — Provider abstraction, conversation controller, zero-network mock adapter.
  - Phase 3 (`df0ab57`) — React Native SDK (`sdk-ready-mock-only`), cached external-store snapshots, 5 hooks, 9 UI components, EN/HI localization, light/dark themes, `examples/expo-demo` (7 screens, Android Hermes bundle verified).
  - Phase 4 (`0.1.0-beta.1`, `0a4cc0f`) — Published all 3 packages under `@shubhamnavadiya/*` (`beta` and initial `latest` set to `0.1.0-beta.1`); GitHub pre-release live at `releases/tag/v0.1.0-beta.1`.
  - Phase 4.1 (`1a77ff3`) — Added `.gitattributes` (`eol=lf`); CI run `#6` passed all 3 jobs (`windows-latest`, `ubuntu-latest`, `audit`).
  - Phase 4.2 (uncommitted) — Organized 6 real `1080×2400` Android screenshots, ignored 53.55 MiB `.mp4` demo video in `.gitignore`, updated `README.md`, `COMPATIBILITY.md`, `docs/assets/README.md`, and `docs/evidence/phase-04-2.md`.
- **Not implemented yet:** Live voice adapters (OpenAI/LiveKit/Pipecat), microphone/audio capture, token broker, full physical device scenario matrix & TalkBack QA.

## Key Technical Notes

- Published package names: `@shubhamnavadiya/voice-flow-core`, `@shubhamnavadiya/voice-flow-adapter-mock`, `@shubhamnavadiya/react-native-voice-flow` (all `0.1.0-beta.1`).
- GitHub repo name unchanged: `https://github.com/shubhamnavadiya/react-native-voice-flow`.
- `packages/react-native` ships `dist/`, `README.md`, `LICENSE` only (no `src/`), and exports `./dist/index.js` for `"react-native"`.
- First-time manual 2FA publish does not include OIDC provenance; configure Trusted Publishing on `npmjs.com` for `0.1.0-beta.2+` using `.github/workflows/release.yml` (`npm-publish` environment).
- Pinned versions: Node `v26.12.1`, pnpm `12.29.0`, npm `12.2.1`, TS `6.0.3`, Zod `4.6.7`, Expo `58.1.4`, RN `0.88.2`, React `19.3.0`, RNTL `14.1.1`, `jest-expo@58.0.17`, Jest `30.5.2`, `@jest/globals@30.5.2`, Vitest `5.1.2`.
- All GitHub Actions workflows pin verified immutable commit SHAs.
- Two moderate transitive `minimatch` advisories exist only in `examples/expo-demo` (`expo` → `@expo/fingerprint`), zero in shipped SDK tarballs.
