# React Native SDK Guide (`@voiceflow-rn/react-native`)

> Status: **`sdk-ready-mock-only`** (`0.0.0`, `"private": true`, provisional `@voiceflow-rn` scope — not yet published to npm).
> **Device Status:** Android Hermes Metro export verified; **no physical Android or iOS device test executed yet.**

`@voiceflow-rn/react-native` provides headless React hooks and optional customizable React Native UI components bound to `@voiceflow-rn/core` and `ConversationController` via `useSyncExternalStore`.

## Peer Dependencies

- `react`: `^19.3.0` (tested: `19.3.0`)
- `react-native`: `>=0.88.0 <0.89.0` (tested: `0.88.2`)
- Runtime dependency: `@voiceflow-rn/core` (zero Redux, Zustand, navigation, icon, font, or animation dependencies)

## Local Workspace Integration

Inside this monorepo, `examples/expo-demo` depends on:

```json
{
  "@voiceflow-rn/core": "workspace:*",
  "@voiceflow-rn/adapter-mock": "workspace:*",
  "@voiceflow-rn/react-native": "workspace:*"
}
```

## Quick Start (Headless + UI)

```tsx
import {
  useVoiceForm,
  VoiceForm,
  ReviewSummary,
  ConversationPanel,
} from '@voiceflow-rn/react-native';
import { createMockProvider, REGISTRATION_SCENARIO } from '@voiceflow-rn/adapter-mock';
import { defineSchema } from '@voiceflow-rn/core';

const schema = defineSchema({
  id: 'registration',
  version: 1,
  fields: [{ id: 'fullName', kind: 'string', label: 'Full name', required: true }],
});

export function MyScreen() {
  const form = useVoiceForm({
    schema,
    provider: createMockProvider({ scenario: REGISTRATION_SCENARIO }),
    onSubmit: async (submission) => {
      // Host owns auth, backend call, and server-side validation.
      return { ok: true, value: submission.idempotencyKey };
    },
  });

  return (
    <>
      <ConversationPanel controller={form} suggestions={['My name is Alex Example']} />
      <VoiceForm controller={form} />
      <ReviewSummary controller={form} />
    </>
  );
}
```

## Controller Ownership Rules

- **SDK-owned (default):** Pass `schema` (and optional `provider`). Changing object/callback identity on ordinary re-renders does **not** recreate the controller or reset form state. Pass a new `configKey` to intentionally rebuild. Deferred microtask cleanup handles React 19 Strict Mode setup-cleanup-setup safely.
- **Host-owned:** Pass `controller`. The SDK subscribes/unsubscribes without ever calling `dispose()` on your controller during child unmount.

## Mobile App Lifecycle

`useAppStateLifecycle` pauses active provider sessions when `AppState` moves to `background` or `inactive`, never auto-resumes on foreground, and cleans up its subscription on unmount.
