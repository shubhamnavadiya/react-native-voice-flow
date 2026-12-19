# React Native Voice Flow

> **Status: Initial Development (Phase 2 — Provider Abstraction & Deterministic Mock Engine Implemented)**
> Packages are **not yet published to npm**. The mock provider is a **deterministic text simulation** (no real speech recognition, LLM inference, or network calls). React Native hooks/components, Expo demo app (Phase 3), and live voice adapters (Phase 5–6) are **not implemented yet**.

A provider-independent, MIT-licensed conversational AI form SDK for React Native and Expo that converts traditional forms, onboarding flows, and data-entry workflows into validated, user-confirmed voice or text conversations.

## Problem Statement

Adding voice-assisted data entry to mobile forms repeatedly forces teams to solve the same fragile problems: provider lock-in, unsafe model outputs, lost manual edits during streaming updates, accidental submissions, insecure client-side API keys, and broken microphone lifecycles.

## Vision

React Native Voice Flow isolates provider transport from a pure TypeScript deterministic form engine. AI providers can only propose structured field updates — the core validates every schema constraint, revision, and limit, and the user always reviews and explicitly confirms before the host submits.

## Planned SDK Features

- Declarative, versioned form schemas (`string`, `email`, `phone`, `number`, `integer`, `boolean`, `date`, `enum`)
- Strict runtime boundary validation (prototype-key rejection, payload/field limits, typed errors)
- Deterministic state machine and proposal revision tracking (no stale overwrites)
- Explicit user review and confirmation before host-only submission (no model auto-submit)
- Isolated provider adapter contract (zero-cost mock/text simulation first, then verified live adapters)
- Headless React Native hooks plus customizable, accessible UI components
- Sensitive fields manual/local by default; zero default persistence or telemetry

## Architecture Overview

```mermaid
flowchart TD
  UI["Host RN / Expo App"] --> RN["@voiceflow-rn/react-native (Phase 3)"]
  UI --> Host["Host Submit API"]
  RN --> Core["@voiceflow-rn/core (pure TS)"]
  Core --> Port["VoiceProvider Contract"]
  Port --> Mock["@voiceflow-rn/adapter-mock (Phase 2)"]
  Port --> Live["Future Verified Live Adapters (Phase 5+)"]
```

Core invariants:

1. `packages/core` has zero React, React Native, native module, I/O, or AI provider dependencies.
2. Provider outputs are untrusted proposals — never direct submissions or arbitrary tool calls.
3. Sensitive values stay manual/local by default; permanent provider secrets never ship in the mobile app.

## Current Implementation Status

| Package / Area               | Provisional Name             | Status                                                                                                                            |
| ---------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Core engine & contracts      | `@voiceflow-rn/core`         | Phase 1 implemented (`core-engine-ready`, unpublished; schema, validation, reducer, proposals, review, submission guards, events) |
| Mock / text adapter          | `@voiceflow-rn/adapter-mock` | Phase 2 implemented (`mock-ready`, unpublished; deterministic zero-network simulation, 7 scenarios, no real speech recognition)   |
| React Native / Expo SDK      | `@voiceflow-rn/react-native` | Phase 0 boundary only (target compatibility metadata; scheduled for Phase 3)                                                      |
| Expo demo app                | `examples/expo-demo`         | Deferred to Phase 3 (README only)                                                                                                 |
| Live voice adapters & broker | Not created yet              | Planned for Phase 5–6 after feasibility spike                                                                                     |

> Package scope `@voiceflow-rn` is **provisional**. Registry availability was checked on 2026-12-19 (HTTP 404), and scope ownership is not yet claimed. See [ADR-0005](docs/decisions/0005-package-naming-and-distribution.md).

## Planned Installation Workflow (Future Beta — Not Available Yet)

Once Phase 4 publishes a verified beta under the confirmed npm scope, installation will look like:

```bash
pnpm add @voiceflow-rn/core @voiceflow-rn/react-native @voiceflow-rn/adapter-mock
```

These packages are **not on npm today**. Do not run this command expecting a published release.

## Local Development Setup (Windows-Native)

Prerequisites verified in [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md):

- Node.js LTS (`22.13+`, `24.3+`, or `26.x`)
- `pnpm` (`12.29.0` pinned via `packageManager`)
- Git

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run check
```

> On Windows PowerShell where ExecutionPolicy blocks `.ps1` shims, use `pnpm.cmd` and `npm.cmd`. No WSL, Docker, or Android emulator is required. See [docs/LOCAL_SETUP_WINDOWS.md](docs/LOCAL_SETUP_WINDOWS.md).

## Documentation Map

- [docs/SRS.md](docs/SRS.md) — Software Requirements Specification
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System & API Architecture
- [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md) — Verified Local Environment & Tool Versions
- [docs/LOCAL_SETUP_WINDOWS.md](docs/LOCAL_SETUP_WINDOWS.md) — Windows-Native Setup Guide
- [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md) — Honest Compatibility Matrix
- [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md) — Security & Privacy Threat Model
- [docs/TEST_PLAN.md](docs/TEST_PLAN.md) — Testing Strategy & Coverage Targets
- [docs/API.md](docs/API.md) — Phase 0 Public API Reference
- [docs/decisions/](docs/decisions/) — Architecture Decision Records (ADR-0001 to ADR-0005)
- [docs/evidence/phase-00.md](docs/evidence/phase-00.md) — Phase 0 Verification Evidence
- [ROADMAP.md](ROADMAP.md) — Phased Development Roadmap

## Contributing

Contributions will be welcomed once the project is published. Read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md).

## License

Draft [MIT License](LICENSE) — Copyright (c) 2026 Shubham Navadiya (subject to owner confirmation).

## Maintainer

- **Shubham Navadiya** (proposed primary maintainer) — [https://github.com/shubhamnavadiya](https://github.com/shubhamnavadiya)
