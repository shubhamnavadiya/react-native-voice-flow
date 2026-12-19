# Expo Demo Guide (`examples/expo-demo`)

Interactive Expo SDK 58 demonstration app powered directly by `@shubhamnavadiya/voice-flow-core`, `@shubhamnavadiya/voice-flow-adapter-mock`, and `@shubhamnavadiya/react-native-voice-flow`.

## Important Notices

- **Mock Mode Only:** Zero microphone permissions (`android.permissions: []`), zero API keys, zero real speech recognition, and zero backend calls.
- **Submission Handler:** Local in-memory demonstration only — never sends data over the network.

## Screens (7)

1. **Home** — Product summary, mock status banner, use-case picker (Registration, Fitness Onboarding, Field Service Report), "Try demo".
2. **Session** — Progress bar, `ConversationPanel` with scripted suggestions, manual editor/review links.
3. **Manual Form Editor** — Schema-driven `VoiceForm` with validation, draft safety, proposal Accept/Reject, optional clearing.
4. **Review & Confirm** — `ReviewSummary` with sensitive masking/reveal toggle, edit actions, confirmation & explicit submit.
5. **Submission Result** — Safe local demo summary with revision and idempotency key.
6. **Developer Playground** — Trigger retry exhaustion, stale proposal conflict, disconnect/auth error, delayed cancellation, or restore normal scenario.
7. **Settings** — Theme (`system`/`light`/`dark`), UI locale (`en-US`/`hi-IN`), SDK compatibility status, reset session.

## Commands (Windows-Native)

```powershell
pnpm.cmd --filter voiceflow-expo-demo run typecheck
$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run export:android
$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo start
```

See [docs/evidence/phase-03.md](evidence/phase-03.md) for physical Android verification status and checklist.
