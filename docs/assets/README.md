# Demo Screenshots & Recording Assets

All screenshots in `docs/assets/screenshots/` are **authentic physical Android captures** from the Expo SDK 58 mock demo (`v0.1.0-beta.1`, zero fabricated or generated UI).

## Captured Screenshots (`1080 × 2400` JPEG)

| File                                                                               | Dimensions    | Size        | Screen Shown                                                                      |
| ---------------------------------------------------------------------------------- | ------------- | ----------- | --------------------------------------------------------------------------------- |
| [screenshots/01-home.jpg](screenshots/01-home.jpg)                                 | `1080 × 2400` | `464.5 KiB` | Home screen (dark mode), `MOCK DEMO · NO REAL VOICE`, 3 use cases                 |
| [screenshots/02-mock-conversation.jpg](screenshots/02-mock-conversation.jpg)       | `1080 × 2400` | `421.5 KiB` | Simulated session active, mock notice, unmatched input notice                     |
| [screenshots/03-structured-proposals.jpg](screenshots/03-structured-proposals.jpg) | `1080 × 2400` | `418.0 KiB` | Confirmed field + 2 `● Suggested` proposals (`Accept`/`Reject`) + sensitive field |
| [screenshots/05-review-confirmation.jpg](screenshots/05-review-confirmation.jpg)   | `1080 × 2400` | `249.6 KiB` | Review & Confirm screen with normalized values and `Edit` controls                |
| [screenshots/06-success.jpg](screenshots/06-success.jpg)                           | `1080 × 2400` | `293.8 KiB` | Local Demo Submission Complete (`Revision: 5`, `Key: demo-registration-sub-2`)    |
| [screenshots/08-settings-light-mode.jpg](screenshots/08-settings-light-mode.jpg)   | `1080 × 2400` | `414.5 KiB` | Demo Settings screen (light mode): theme, UI locale, SDK status                   |

## Optional Screenshots Still Pending (Not Fabricated)

- `04-manual-correction.jpg` — Manual field editing overriding a suggested or invalid value.
- `07-validation-error.jpg` — Validation / error recovery banner or Developer Playground failure state.
- Successful mock conversation screenshot showing a matched scripted input inside `ConversationPanel`.

## Demo Video (`docs/assets/demo/voice-flow-beta-demo.mp4` — Git-Ignored)

- **Original local recording:** `56,154,102 bytes` (`53.55 MiB`, MP4 `ftypmp42`) — **excluded via `.gitignore`** so large raw video is never committed into Git history.
- **Compressed public video (verified `2026-12-20`):**
  - **Public URL (GitHub `user-attachments` embedded in `v0.1.0-beta.1` release description):** <https://github.com/user-attachments/assets/9f7a5ba7-5f8c-438c-a00c-cb5f1adc4c8a>
  - **Verified HTTP probe:** `HTTP 302` → `HTTP 206 Partial Content` (`Content-Type: video/mp4`, exact size **`3,478,505 bytes` / `3.32 MiB`** / `3.48 MB` — ~`93.8%` smaller than original).
  - **Pre-release page:** <https://github.com/shubhamnavadiya/react-native-voice-flow/releases/tag/v0.1.0-beta.1>
  - **Notes:** The video was embedded directly inside the release description body rather than the **Attach binaries** release-assets box (`releases.assets.length === 0`); a second identical-size (`3,478,505 B`) URL (`https://github.com/user-attachments/assets/a8aa44c3-77c3-48c7-aeb0-de55c7f13f35`) also appears at the top of the release body and can be removed by the owner if unintended.
