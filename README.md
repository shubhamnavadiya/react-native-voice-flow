# React Native Voice Flow

> **Status: `v0.1.0-beta.1` Public Beta (Mock Conversational SDK Beta)**
> Published to npm under `@shubhamnavadiya/*` (`@beta` dist-tag).
> **Scope Disclaimer:** Real-time voice recognition, speech-to-text, microphone capture, and live AI adapters (OpenAI Realtime, LiveKit, Pipecat) are **not implemented yet** (roadmap Phases 5–6). All conversational flows currently run through the **deterministic zero-network mock adapter**. Android Metro bundling is verified; **physical Android and iOS device testing have not been run yet**.

A provider-independent, MIT-licensed SDK for React Native and Expo that converts traditional forms, onboarding processes, and data-entry workflows into validated, user-confirmed conversational flows.

## Why React Native Voice Flow?

Traditional mobile forms create friction, while raw LLM/voice prototypes risk hallucinated values, silent overwrites, credential leaks, and accidental submissions. React Native Voice Flow separates:

1. **Pure deterministic form engine** (`@shubhamnavadiya/voice-flow-core`) — strict schemas, validation, immutable snapshots, revision/replay protection, explicit review, and submission guards.
2. **Provider abstraction + zero-network mock adapter** (`@shubhamnavadiya/voice-flow-adapter-mock`) — capability detection, bounded retries/timeouts, manual fallback, and deterministic testing without API keys.
3. **Headless React Native hooks & accessible UI** (`@shubhamnavadiya/react-native-voice-flow`) — `useSyncExternalStore` bindings, input draft safety, customizable themes, localization, and `AppState` background pause.

## Published Packages (`0.1.0-beta.1`)

| Package                                                                                                              | Version        | Dist-Tags        | Status                                  | Runtime Deps                                                       |
| -------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------- | --------------------------------------- | ------------------------------------------------------------------ |
| [`@shubhamnavadiya/voice-flow-core`](https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-core)                 | `0.1.0-beta.1` | `beta`, `latest` | `core-engine-ready`                     | `zod@4.6.7` (MIT)                                                  |
| [`@shubhamnavadiya/voice-flow-adapter-mock`](https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-adapter-mock) | `0.1.0-beta.1` | `beta`, `latest` | `mock-ready` (simulation only)          | `@shubhamnavadiya/voice-flow-core`                                 |
| [`@shubhamnavadiya/react-native-voice-flow`](https://www.npmjs.com/package/@shubhamnavadiya/react-native-voice-flow) | `0.1.0-beta.1` | `beta`, `latest` | `sdk-ready-mock-only` (device untested) | `@shubhamnavadiya/voice-flow-core` + peers `react`, `react-native` |
| `examples/expo-demo`                                                                                                 | `0.0.0`        | Private          | 7-screen Expo SDK 58 mock demo          | Local workspace packages                                           |

> Note: npm automatically assigns `latest` on the very first publish of a brand-new package even with `--tag beta`. Use explicit `@beta` or `@0.1.0-beta.1` when installing prereleases.

## Provider Matrix

| Provider                                   | Status                         | Speech Recognition           | Notes                                     |
| ------------------------------------------ | ------------------------------ | ---------------------------- | ----------------------------------------- |
| `@shubhamnavadiya/voice-flow-adapter-mock` | **Published (`0.1.0-beta.1`)** | **No** (`isSimulated: true`) | Deterministic text fixtures, zero network |
| OpenAI Realtime                            | Not implemented                | —                            | Planned Phase 5–6 feasibility spike       |
| LiveKit                                    | Not implemented                | —                            | Planned Phase 5–6 feasibility spike       |
| Pipecat                                    | Not implemented                | —                            | Planned Phase 5–6 feasibility spike       |

## Installation

```sh
# Recommended (explicit beta dist-tag):
npm install @shubhamnavadiya/voice-flow-core@beta @shubhamnavadiya/voice-flow-adapter-mock@beta @shubhamnavadiya/react-native-voice-flow@beta

# Or exact version pin:
npm install @shubhamnavadiya/voice-flow-core@0.1.0-beta.1 @shubhamnavadiya/voice-flow-adapter-mock@0.1.0-beta.1 @shubhamnavadiya/react-native-voice-flow@0.1.0-beta.1
```

Required peer dependencies for `@shubhamnavadiya/react-native-voice-flow`:

- `react`: `^19.3.0`
- `react-native`: `>=0.88.0 <0.89.0`

Local repository setup (Windows PowerShell):

```powershell
git clone https://github.com/shubhamnavadiya/react-native-voice-flow.git
cd react-native-voice-flow
pnpm.cmd install --frozen-lockfile
pnpm.cmd run release:check
```

Full details: [docs/INSTALLATION.md](docs/INSTALLATION.md).

## Quick Start (Actual Exported API)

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
    onSubmit: async (submission) => {
      // Host owns auth, final validation, and server-side idempotency.
      return { ok: true, value: { id: submission.idempotencyKey } };
    },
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

## Supported Schema Field Types

`string`, `email`, `phone` (explicit country policy, no guessing), `number`, `integer`, `boolean` (`false` never counts as missing), `date` (strict Gregorian ISO `YYYY-MM-DD`), and `enum`.

## Expo Demo & Media Status

Run the 7-screen Expo SDK 58 mock demo locally (`android.permissions: []`, zero API keys):

```powershell
$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run start
$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run export:android
```

Real device screenshots and screen recording are **pending physical Android device testing** — see [docs/assets/README.md](docs/assets/README.md).

## Compatibility Summary

- **Tested and passed:** Node `v26.12.1`, pnpm `12.29.0`, npm `12.2.1`, TypeScript `6.0.3`, Vitest `5.1.2` (18/18 suites, 75/75 tests), Jest `30.5.2` + `jest-expo@58.0.17` + RNTL `14.1.1` (3/3 suites, 15/15 tests), Expo `58.1.4` `install:check` + Android Hermes bundle (`747` modules, `2.4MB`), independent offline tarball consumer smoke test.
- **Not tested:** Physical Android device launch/TalkBack/font scaling, New Architecture runtime on device, iOS/VoiceOver (macOS unavailable), React Native CLI.
- Full matrix: [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md).

## Security & Privacy

- Zero permanent API keys in mobile apps; zero default telemetry or transcript persistence.
- Sensitive fields (`sensitive: true`) are masked in `ReviewSummary`, blocked from provider proposals, and omitted from provider context by default.
- Untrusted model output is validated strictly against `CORE_LIMITS` and cannot trigger form submission.
- Report vulnerabilities privately via [SECURITY.md](SECURITY.md). Full threat model: [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md).

## Documentation

- [Getting Started](docs/GETTING_STARTED.md) · [Installation](docs/INSTALLATION.md) · [Troubleshooting](docs/TROUBLESHOOTING.md)
- [Core Engine](docs/CORE_ENGINE.md) · [Schema Guide](docs/SCHEMA_GUIDE.md) · [API Reference](docs/API.md)
- [Provider Contract](docs/PROVIDER_CONTRACT.md) · [Mock Provider](docs/MOCK_PROVIDER.md) · [Provider Guide](docs/PROVIDER_DEVELOPMENT_GUIDE.md)
- [React Native SDK](docs/REACT_NATIVE_SDK.md) · [Hooks API](docs/HOOKS_API.md) · [Components API](docs/COMPONENTS_API.md)
- [Theming](docs/THEMING.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Localization](docs/LOCALIZATION.md) · [Expo Demo](docs/EXPO_DEMO.md)
- [Release Process](docs/RELEASE_PROCESS.md) · [Release Recovery](docs/RELEASE_RECOVERY.md) · [OSS Readiness](docs/OSS_READINESS.md)
- [ADRs](docs/decisions/) · [Phase 4 Evidence](docs/evidence/phase-04.md) · [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md)

## Contributing, License & Maintainer

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Licensed under the [MIT License](LICENSE) — Copyright (c) 2026 Shubham Navadiya. Primary maintainer: **Shubham Navadiya** ([GitHub](https://github.com/shubhamnavadiya)).
