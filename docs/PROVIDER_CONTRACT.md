# Provider Contract Specification

`@shubhamnavadiya/voice-flow-core` defines the provider-independent contract implemented by `@shubhamnavadiya/voice-flow-adapter-mock` and all future AI voice/text adapters.

## Interfaces

- `ConversationVoiceProvider`:
  - `id: string`
  - `isSimulated: boolean`
  - `supportsSpeechRecognition: boolean`
  - `capabilities: ExtendedProviderCapabilities`
  - `createSession(): ConversationProviderSession`
- `ConversationProviderSession`:
  - `subscribe(listener): Unsubscribe`
  - `connect(context: ProviderSessionContext, signal: AbortSignalLike): Promise<void>`
  - `sendText?(input, revision, signal): Promise<void>`
  - `updateContext?(context: ProviderContextUpdatePayload, signal): Promise<void>`
  - `startAudio?(signal): Promise<void>`
  - `stopAudio?(): Promise<void>`
  - `dispose(): Promise<void>`

Phase 0 `VoiceProvider` / `ProviderSession` contracts remain exported unchanged in `contracts.ts`.

## Capabilities (`ExtendedProviderCapabilities`)

| Capability            | Meaning                                          | `@shubhamnavadiya/voice-flow-adapter-mock` |
| --------------------- | ------------------------------------------------ | ------------------------------------------ |
| `text`                | Accepts scripted/live text input                 | `true`                                     |
| `audio`               | Real microphone/audio streaming                  | `false`                                    |
| `partialTranscript`   | Emits transient partial transcript events        | `true` (simulated fixtures)                |
| `finalTranscript`     | Emits final transcript events                    | `true` (simulated fixtures)                |
| `structuredProposals` | Emits `ProposalEnvelope` updates                 | `true`                                     |
| `contextUpdates`      | Accepts sanitized `ProviderContextUpdatePayload` | `true`                                     |

Unsupported operations MUST reject with `ProviderSdkError(UNSUPPORTED_CAPABILITY)` — never silently resolve.

## Context Contract (`ProviderSessionContext`)

Minimal, frozen, JSON-safe snapshot containing `contextVersion: 1`, `sessionId`, `generation`, `schemaId`, `schemaVersion`, `revision`, `locale`, `fields` (non-sensitive by default), `values` (non-sensitive only), and `missingFieldIds`.

## Normalized Events (`NormalizedProviderEvent`)

Discriminated union with `sessionId` and `generation`: `connecting`, `connected`, `disconnected`, `status`, `partialTranscript`, `finalTranscript`, `proposal`, `message`, `warning`, `error`, `ended`.

Raw provider SDK responses MUST NOT leak into normalized events.
