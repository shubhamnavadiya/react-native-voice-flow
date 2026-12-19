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

- **Original local file size:** `56,154,102 bytes` (`53.55 MiB`, MP4 `ftypmp42`) — **ignored via `.gitignore`** so large raw video is never committed into Git history.
- **`ffmpeg` is not installed** on the development workstation, so local compression must be run by the owner (or via HandBrake). Target **5–10 MB** while preserving text legibility:

```powershell
# Using ffmpeg (if installed locally or via winget install Gyan.FFmpeg):
ffmpeg -i "docs/assets/demo/voice-flow-beta-demo.mp4" `
  -vf "scale=720:-2" -c:v libx264 -preset slow -crf 28 `
  -movflags +faststart -an "docs/assets/demo/voice-flow-beta-demo-compressed.mp4"
```

_(Remove `-an` if you want to keep narration audio.)_

### Upload to GitHub Pre-Release

1. Open `https://github.com/shubhamnavadiya/react-native-voice-flow/releases/edit/v0.1.0-beta.1`
2. Drag and drop the compressed `voice-flow-beta-demo-compressed.mp4` into the **Attach binaries** box and click **Update release**.
3. Copy the uploaded release-asset URL into `README.md` once published.
