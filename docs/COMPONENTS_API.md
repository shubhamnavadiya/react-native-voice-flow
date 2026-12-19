# Components API Reference

All components live in `@shubhamnavadiya/react-native-voice-flow`, accept `theme` / `style` overrides, require no icon/font/animation libraries, and expose accessibility roles, labels, and states.

- **`VoiceForm`**: Schema-driven form renderer with progress bar, draft-error warning, per-field editors, optional `renderField` custom renderer override, `header`, `footer`, and `onRequestReview`. Never starts a session on render.
- **`FieldEditor`**: Renders `string`, `email`, `phone`, `number`, `integer`, `boolean`, `date`, or `enum` with status badge (`Required`, `Optional`, `Suggested`, `Invalid`, `Confirmed`), inline errors, proposal `Accept`/`Reject` actions, and optional-field `Clear` action.
- **`ConversationPanel`**: Renders `StatusBanner`, recoverable `ErrorMessage`, transient partial transcript, bounded message history (plain untrusted text only), sample suggestions, text input, Send button, `VoiceButton`, and manual-mode switch.
- **`VoiceButton`**: Capability-aware session button. In mock mode, reads `"Start mock conversation"`, requests zero microphone permissions, and renders zero recording indicators or waveforms.
- **`ReviewSummary`**: Lists normalized values, pending proposals, missing/invalid states, masked sensitive values by default (optional `allowSensitiveReveal` toggle), `Edit` links, separate `Confirm current review` and explicit `Submit form` controls.
- **`ProgressIndicator`**: Accessible `progressbar` displaying valid required count, total required count, percentage, pending count, and invalid count.
- **`StatusBanner`**: Non-color-only state indicator with explicit mock simulation notice when `isSimulated` is `true`.
- **`ErrorMessage`**: Accessible `alert` banner with optional `Retry`, `Switch to manual`, and `Dismiss` actions.
- **`FormActions`**: Accessible primary/secondary action bar honoring `disabled` and `busy` states.

## Field Input Draft Safety

Incomplete numeric inputs (`-`, `.`, `1.`) and partial date strings (`2026-02`) are stored in ephemeral `drafts` state (`invalid: true`). While any invalid draft exists:

- The user sees their actual entered text (never silently overwritten by an older valid value).
- `canConfirmReview` and `canSubmit` evaluate to `false`.
- `ReviewSummary` and `VoiceForm` display an inline draft error notice.
