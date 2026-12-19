# Getting Started

> **Status:** `v0.1.0-beta.1` **Release Candidate (mock/text beta — NOT yet published to npm)**.
> Real-time voice recognition, microphone capture, and live AI provider adapters (OpenAI Realtime, LiveKit, Pipecat) are **not implemented yet** (planned for Phases 5–6).

## 60-Second Local Workspace Quick Start

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run demo:core
pnpm.cmd run demo:mock
```

To run the Expo SDK 58 mock demo on a physical Android phone:

```powershell
$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run start
```

See [docs/INSTALLATION.md](INSTALLATION.md) for tarball vs future `@beta` registry installation.

## Minimal Example (Actual Exported API)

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
      // Host owns authentication, server validation, and idempotency handling.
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

## Headless-Only Usage

You can build your own UI completely without the prebuilt components using `useVoiceForm`, `useVoiceField`, `useVoiceSession`, and `useVoiceReview` — see [HOOKS_API.md](HOOKS_API.md).

## Next Reading

- [docs/SCHEMA_GUIDE.md](SCHEMA_GUIDE.md) — field kinds, constraints, and static typing
- [docs/MOCK_PROVIDER.md](MOCK_PROVIDER.md) — deterministic scenarios and simulation limits
- [docs/COMPONENTS_API.md](COMPONENTS_API.md) — customizable UI primitives and themes
- [docs/PROVIDER_DEVELOPMENT_GUIDE.md](PROVIDER_DEVELOPMENT_GUIDE.md) — implementing a custom adapter
