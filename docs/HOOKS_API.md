# Hooks API Reference

## `useVoiceForm(options)`

Primary headless hook backed by `useSyncExternalStore` over cached immutable snapshots from `ConversationController` and `FormEngine`.

### Options (`UseVoiceFormOptions`)

- `schema`: `CompiledSchema | FormSchema`
- `provider?`: `ConversationVoiceProvider`
- `controller?`: host-owned `ConversationController` (not disposed on unmount)
- `configKey?`: explicit key to rebuild SDK-owned controller
- `locale?`, `strings?`, `theme?`, `themeOverride?`
- `limits?`, `phonePolicy?`, `proposalPolicy?`, `validatorRegistry?`
- `pauseOnBackground?`: defaults to `true`
- `onSubmit?`, `onError?`, `onComplete?`

### Returns (`VoiceFormController`)

State: `schema`, `controller`, `snapshot`, `theme`, `strings`, `locale`, `drafts`, `hasInvalidDrafts`, `submissionPhase`, `submissionError`, `lastSubmission`, `missingFieldIds`, `pendingProposalFieldIds`, `invalidFieldIds`, `canConfirmReview`, `canSubmit`.

Actions: `setDraft`, `clearDraft`, `start`, `stop`, `pause`, `resume`, `cancel`, `switchToManual`, `sendText`, `setField`, `clearField`, `confirmField`, `rejectProposal`, `requestReview`, `confirmReview`, `submit`, `reset`.

## Composable Hooks

- `useVoiceField(fieldId, controller?)`: Field spec, state, draft, localized errors, `setValue`, `clear`, `confirm`, `reject`.
- `useVoiceSession(controller?)`: `sessionState`, `mode`, `connected`, `isSimulated`, `supportsSpeechRecognition`, `capabilities`, `lastError`, `retryAttempt`, session controls.
- `useVoiceReview(controller?)`: `reviewState`, `reviewRevision`, `confirmedRevision`, `reviewSnapshot`, issue counts, `canConfirmReview`, `canSubmit`, `requestReview`, `confirmReview`, `submit`.
- `useVoiceFlowContext()`: Access nearest `<VoiceFlowProvider>` controller; throws typed `VoiceFlowError` if absent.
