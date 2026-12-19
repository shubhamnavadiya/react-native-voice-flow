# React Native Voice Flow

[![CI](https://github.com/shubhamnavadiya/react-native-voice-flow/actions/workflows/ci.yml/badge.svg)](https://github.com/shubhamnavadiya/react-native-voice-flow/actions/workflows/ci.yml)
[![Release](https://img.shields.io/badge/release-v0.1.0--beta.1-blueviolet)](https://github.com/shubhamnavadiya/react-native-voice-flow/releases/tag/v0.1.0-beta.1)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> **Status: `v0.1.0-beta.1` Public Beta (Mock Conversational SDK Beta)**
> Published to npm under `@shubhamnavadiya/*`.
> **Scope Disclaimer:** Real-time voice recognition, speech-to-text, microphone capture, and live AI adapters (OpenAI Realtime, LiveKit, Pipecat) are **not implemented yet** (roadmap Phases 5–6). All conversation flows currently run through the **deterministic zero-network mock adapter** (`isSimulated: true`, `supportsSpeechRecognition: false`).

A provider-independent, MIT-licensed SDK for React Native and Expo that turns traditional forms, onboarding processes, and data-entry workflows into validated, user-confirmed conversational flows.

## Architecture Overview

```mermaid
flowchart LR
  Host["Host App / Expo Demo"] --> RN["@shubhamnavadiya/react-native-voice-flow"]
  RN --> Core["@shubhamnavadiya/voice-flow-core"]
  Host --> Mock["@shubhamnavadiya/voice-flow-adapter-mock"]
  Mock --> Core
```

1. **Pure deterministic core** (`@shubhamnavadiya/voice-flow-core`) — strict schemas, validation, immutable cached snapshots, replay/revision/generation guards, explicit review, submission guards, and `ConversationController`. Zero React, React Native, or provider SDK dependencies (`zod@4.6.7` only).
2. **Zero-network mock adapter** (`@shubhamnavadiya/voice-flow-adapter-mock`) — capability detection, bounded retries/timeouts, manual fallback, and 7 synthetic scenarios for deterministic testing without API keys.
3. **Headless React Native hooks & accessible UI** (`@shubhamnavadiya/react-native-voice-flow`) — `useSyncExternalStore` bindings, input draft safety, customizable light/dark themes, English/Hindi sample localization, and `AppState` background pause.

## Published Packages (`0.1.0-beta.1`)

| Package                                                                                                              | Version        | Dist-Tags        | Status                         |
| -------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------- | ------------------------------ |
| [`@shubhamnavadiya/voice-flow-core`](https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-core)                 | `0.1.0-beta.1` | `beta`, `latest` | `core-engine-ready`            |
| [`@shubhamnavadiya/voice-flow-adapter-mock`](https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-adapter-mock) | `0.1.0-beta.1` | `beta`, `latest` | `mock-ready` (simulation only) |
| [`@shubhamnavadiya/react-native-voice-flow`](https://www.npmjs.com/package/@shubhamnavadiya/react-native-voice-flow) | `0.1.0-beta.1` | `beta`, `latest` | `sdk-ready-mock-only`          |
| `examples/expo-demo`                                                                                                 | `0.0.0`        | Private          | 7-screen Expo SDK 58 mock demo |

_Note: npm automatically assigns `latest` on the very first publish of a brand-new package even with `--tag beta`. Use explicit `@beta` or `@0.1.0-beta.1` for prereleases._

## Quick-Start Installation

```sh
# Recommended (explicit beta dist-tag):
npm install @shubhamnavadiya/voice-flow-core@beta @shubhamnavadiya/voice-flow-adapter-mock@beta @shubhamnavadiya/react-native-voice-flow@beta

# Or exact version pin:
npm install @shubhamnavadiya/voice-flow-core@0.1.0-beta.1 @shubhamnavadiya/voice-flow-adapter-mock@0.1.0-beta.1 @shubhamnavadiya/react-native-voice-flow@0.1.0-beta.1
```

Required peer dependencies for `@shubhamnavadiya/react-native-voice-flow`: `react@^19.3.0` and `react-native@>=0.88.0 <0.89.0`.

```tsx
import { defineSchema } from '@shubhamnavadiya/voice-flow-core';
import {
  REGISTRATION_SCENARIO,
  createMockProvider,
} from '@shubhamnavadiya/voice-flow-adapter-mock';
import {
  ConversationPanel,
  ReviewSummary,
  VoiceForm,
  useVoiceForm,
} from '@shubhamnavadiya/react-native-voice-flow';

const schema = defineSchema({
  id: 'registration',
  version: 1,
  fields: [
    { id: 'fullName', kind: 'string', label: 'Full name', required: true, minLength: 2 },
    { id: 'email', kind: 'email', label: 'Email address', required: true },
    { id: 'city', kind: 'string', label: 'City', required: true },
  ],
});

const provider = createMockProvider({ scenario: REGISTRATION_SCENARIO });

export function RegistrationScreen() {
  const form = useVoiceForm({
    schema,
    provider,
    onSubmit: async (submission) => ({ ok: true, value: { id: submission.idempotencyKey } }),
  });

  if (form.snapshot.form.reviewState !== 'editing') {
    return <ReviewSummary controller={form} />;
  }

  return (
    <>
      <ConversationPanel
        controller={form}
        suggestions={['My name is Alex Example', 'My email is alex@example.com and city is Pune']}
      />
      <VoiceForm controller={form} />
    </>
  );
}
```

## Physical Android Demonstration

Authentic screenshots captured from the Expo SDK 58 mock demo running on a physical Android device (`1080 × 2400`). See [docs/evidence/phase-04-2.md](docs/evidence/phase-04-2.md) for the exact per-scenario verification matrix and pending items.

|                  Home (Mock Demo)                   |                             Structured Proposals                             |                             Review & Confirm                              |                        Local Submit Result                         |
| :-------------------------------------------------: | :--------------------------------------------------------------------------: | :-----------------------------------------------------------------------: | :----------------------------------------------------------------: |
| ![Home screen](docs/assets/screenshots/01-home.jpg) | ![Structured proposals](docs/assets/screenshots/03-structured-proposals.jpg) | ![Review and confirm](docs/assets/screenshots/05-review-confirmation.jpg) | ![Local submission result](docs/assets/screenshots/06-success.jpg) |

Additional captures: [Simulated Session (unmatched input)](docs/assets/screenshots/02-mock-conversation.jpg) · [Settings (light mode)](docs/assets/screenshots/08-settings-light-mode.jpg).

### Demo Video (Physical Android — Mock Mode)

[Watch the compressed Android demo video (`3.32 MiB`, `video/mp4`)](https://github.com/user-attachments/assets/9f7a5ba7-5f8c-438c-a00c-cb5f1adc4c8a) — embedded on the [`v0.1.0-beta.1` GitHub pre-release](https://github.com/shubhamnavadiya/react-native-voice-flow/releases/tag/v0.1.0-beta.1). _(Simulated conversation only — no real speech recognition or microphone capture.)_

https://github.com/user-attachments/assets/9f7a5ba7-5f8c-438c-a00c-cb5f1adc4c8a

## Supported Features vs Planned Roadmap

| Capability                                                                                       | Status                           |
| ------------------------------------------------------------------------------------------------ | -------------------------------- |
| Declarative schemas (`string`, `email`, `phone`, `number`, `integer`, `boolean`, `date`, `enum`) | Implemented (`0.1.0-beta.1`)     |
| Strict proposal validation, replay/revision protection, sensitive-field blocking                 | Implemented (`0.1.0-beta.1`)     |
| Explicit review confirmation & submission guards (`idempotencyKey`)                              | Implemented (`0.1.0-beta.1`)     |
| Zero-network deterministic mock provider (`@shubhamnavadiya/voice-flow-adapter-mock`)            | Implemented (`0.1.0-beta.1`)     |
| 5 headless React Native hooks + 9 accessible customizable UI components                          | Implemented (`0.1.0-beta.1`)     |
| Light/dark themes & English/Hindi sample localization dictionary                                 | Implemented (`0.1.0-beta.1`)     |
| OpenAI Realtime / LiveKit / Pipecat / real microphone & STT                                      | **Not implemented** (Phases 5–6) |

## Compatibility Summary

- **Tested and passed:** Node `v26.12.1`, pnpm `12.29.0`, npm `12.2.1`, TypeScript `6.0.3`, Vitest `5.1.2` (18/18 suites, 75/75), Jest `30.5.2` + `jest-expo@58.0.17` + RNTL `14.1.1` (3/3 suites, 15/15), live npm `@beta` consumer smoke test (ESM + strict `.d.ts`), Expo `58.1.4` `install:check` + Android Hermes bundle (`747` modules, `2.4MB`), GitHub Actions CI run `#6` (`ubuntu-latest`, `windows-latest`, `audit`).
- **Partially tested:** Single physical Android device (6 screenshots; model/OS confirmation, TalkBack, font scaling, keyboard overlap, Fitness/Field Service, and background/foreground pending).
- **Not tested:** React Native New Architecture runtime, physical iOS / VoiceOver (macOS unavailable), React Native CLI.
- Full matrix: [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md).

## Local Development (Windows-Native)

```powershell
git clone https://github.com/shubhamnavadiya/react-native-voice-flow.git
cd react-native-voice-flow
pnpm.cmd install --frozen-lockfile
pnpm.cmd run release:check
$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run start
```

## Security, Contributing, Roadmap & Docs

- **Security:** Zero permanent keys in client apps; zero default telemetry or transcript persistence; report vulnerabilities privately via [SECURITY.md](SECURITY.md). Full threat model: [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md).
- **Docs:** [Getting Started](docs/GETTING_STARTED.md) · [Installation](docs/INSTALLATION.md) · [Troubleshooting](docs/TROUBLESHOOTING.md) · [API](docs/API.md) · [Hooks](docs/HOOKS_API.md) · [Components](docs/COMPONENTS_API.md) · [Mock Provider](docs/MOCK_PROVIDER.md) · [Release Process](docs/RELEASE_PROCESS.md) · [Release Recovery](docs/RELEASE_RECOVERY.md) · [Phase 4.2 Evidence](docs/evidence/phase-04-2.md).
- **Community:** [CONTRIBUTING.md](CONTRIBUTING.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) · [CHANGELOG.md](CHANGELOG.md) · [ROADMAP.md](ROADMAP.md).
- **License & Maintainer:** [MIT License](LICENSE) — Copyright (c) 2026 Shubham Navadiya. Primary maintainer: **Shubham Navadiya** ([GitHub](https://github.com/shubhamnavadiya)).
