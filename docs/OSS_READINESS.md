# Open-Source Readiness Summary

> Truthful snapshot as of **2026-12-20** (pre-publication — packages NOT yet published to npm; repository visibility and external settings managed by owner).

- **Proposed Public Repository:** `https://github.com/shubhamnavadiya/react-native-voice-flow`
- **Primary Maintainer:** Shubham Navadiya (`https://github.com/shubhamnavadiya`)
- **License:** MIT (`LICENSE` — draft awaiting owner confirmation)
- **Public npm Package URLs (`0.1.0-beta.1`):**
  - <https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-core>
  - <https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-adapter-mock>
  - <https://www.npmjs.com/package/@shubhamnavadiya/react-native-voice-flow>
- **GitHub Release URL:** Pending owner UI creation of pre-release `v0.1.0-beta.1 — First Public Beta` (`gh` CLI not installed locally)
- **Adoption / Usage Metrics:** None claimed (zero fabricated stars, downloads, users, or reviews)

## Implemented Capabilities (`v0.1.0-beta.1` Candidate)

- `@shubhamnavadiya/voice-flow-core`: Deterministic schema engine, validation, pure reducer, proposal envelope with replay/revision protection, review confirmation, submission guards, provider contracts, and `ConversationController`.
- `@shubhamnavadiya/voice-flow-adapter-mock`: Zero-network deterministic simulation provider (`isSimulated: true`, `supportsSpeechRecognition: false`) with 7 synthetic scenarios.
- `@shubhamnavadiya/react-native-voice-flow`: 5 headless external-store hooks, 9 accessible customizable UI components, `AppState` background pause, light/dark themes, and EN/HI localization example.
- `examples/expo-demo`: 7-screen Expo SDK 58 mock demo (Android Hermes bundle verified; physical device QA pending).

## Community & Triage Readiness

- Issue templates: bug report, feature request, provider adapter request, documentation.
- Pull request template, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `MAINTAINERS.md`, `docs/GITHUB_SETUP.md`.
- Intended maintenance triage cadence (best-effort solo maintainer): acknowledge new reproducible bugs and security reports promptly, label with `docs/GITHUB_SETUP.md` taxonomy, keep roadmap honest.

## OpenAI Codex for Open Source Program Notes

The [Codex for Open Source](https://developers.openai.com/community/codex-for-oss) program is discretionary and has no guaranteed approval. Do **not** submit any application automatically during Phase 4 — Phase 8 prepares the truthful application once a real public release and maintenance history exist. Potential Codex uses: regression test generation, PR review, issue triage, dependency security updates, and release workflow checks.
