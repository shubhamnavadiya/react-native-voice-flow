# Roadmap

Estimates are planning targets from [docs/RELEASE-PLAN.md](docs/RELEASE-PLAN.md). Quality gates override dates.

| Phase       | Target        | Scope                                                                                                                    | Status                                              |
| ----------- | ------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| **Phase 0** | Day 1         | Monorepo foundation, toolchain ADRs, CI, security baseline, OSS docs, initial contracts                                  | Completed (`d570da6`)                               |
| **Phase 1** | Days 2–3      | Core schema validation, pure deterministic reducer, proposal envelope, revision/dedup, fuzz tests, 30-field benchmark    | Completed (`acbd413`)                               |
| **Phase 2** | Days 3–4      | Provider session lifecycle coordinator, sanitized context projection, working deterministic mock adapter, contract suite | Completed (`962629e`)                               |
| **Phase 3** | Days 4–6      | `@shubhamnavadiya/react-native-voice-flow` headless hook + accessible components, Expo SDK 58 demo app, RNTL v14 tests   | Completed (device QA pending; pending owner review) |
| **Phase 4** | Days 6–7      | Public beta (`0.1.0-beta.1`, mock/text only), `@shubhamnavadiya/*` published, release docs & tag `v0.1.0-beta.1`         | Complete (GitHub pre-release UI step pending)       |
| **Phase 5** | Days 7–9      | Live voice transport feasibility spike (OpenAI Realtime vs LiveKit vs Pipecat), reference Node TS token broker           | Planned (requires owner opt-in for paid/live tests) |
| **Phase 6** | Days 9–12+    | First verified live voice adapter + physical Android E2E QA (`0.2.0` candidate)                                          | Planned                                             |
| **Phase 7** | Days 12–15+   | Optional React Hook Form bridge, localization, second verified adapter (Pipecat or LiveKit)                              | Planned                                             |
| **Phase 8** | Post-release  | OSS readiness audit, community support cadence, optional Codex for OSS application                                       | Planned                                             |
| **Phase 9** | Post-feedback | Stable `1.0.0` public contract, multi-platform device matrix (Android + iOS)                                             | Planned                                             |

## Future Provider Adapters (Unimplemented — Roadmap Only)

- OpenAI Realtime adapter (`@shubhamnavadiya/voice-flow-adapter-openai`) — requires Phase 5 RN WebRTC/New Architecture spike
- LiveKit adapter (`@shubhamnavadiya/voice-flow-adapter-livekit`) — requires native dev build verification
- Pipecat adapter (`@shubhamnavadiya/voice-flow-adapter-pipecat`) — requires official mobile transport verification
- React Hook Form bridge (`@shubhamnavadiya/voice-flow-react-hook-form`) — optional peer integration
