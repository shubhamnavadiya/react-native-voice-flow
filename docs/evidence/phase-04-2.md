# Phase 4.2 Evidence — Physical Android Verification & Showcase (`v0.1.0-beta.1`)

- **Audit Date:** 2026-12-20
- **Owner:** Shubham Navadiya
- **Repository:** `https://github.com/shubhamnavadiya/react-native-voice-flow`
- **GitHub Pre-Release:** <https://github.com/shubhamnavadiya/react-native-voice-flow/releases/tag/v0.1.0-beta.1> (`prerelease: true`, published `2026-12-19T19:50:31Z`)
- **Published SDK Version:** `0.1.0-beta.1` (no SDK code changes; no `0.1.0-beta.2` release needed)
- **Git Commits:** Released tag `v0.1.0-beta.1` @ `0a4cc0f`; CI fix @ `1a77ff3` (CI run `#6` green); showcase docs @ `6ccf552` (CI run `#7` green across all 3 jobs)
- **Phase Status:** **PARTIALLY VERIFIED ON PHYSICAL ANDROID** (6 genuine screenshots captured; device model/OS & remaining scenarios pending owner confirmation; Phase 5 NOT started)

## 1. Device & Build Metadata

| Field                          | Value                                                                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------- |
| Device manufacturer / model    | **Pending owner confirmation** (`adb devices -l` empty during audit)                              |
| Android OS version             | **Pending owner confirmation**                                                                    |
| Expo runtime / build type      | Expo Go / Expo SDK 58 mock demo (exact build type pending owner confirmation)                     |
| Application / SDK version      | `@shubhamnavadiya/react-native-voice-flow@0.1.0-beta.1` (visible in `08-settings-light-mode.jpg`) |
| Git commit tested              | `0a4cc0f` / `1a77ff3` (same SDK & demo source)                                                    |
| New Architecture status        | **Unverified independently** (`target-unverified` in SDK metadata)                                |
| Screen resolution (from JPEGs) | `1080 × 2400` px                                                                                  |

> Note on `08-settings-light-mode.jpg`: The Settings card displays `Physical device tested: false` because `examples/expo-demo/App.tsx` reads the immutable `REACT_NATIVE_PACKAGE_INFO.testedOnDevice` constant shipped in `@shubhamnavadiya/react-native-voice-flow@0.1.0-beta.1`. Because this phase does not republish `0.1.0-beta.1` or bump to `0.1.0-beta.2`, that constant is intentionally preserved.

## 2. Genuine Asset Inventory

| Asset                                                                            | Format / Resolution | Size                         | Git Status                                                                                             |
| -------------------------------------------------------------------------------- | ------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------ |
| [01-home.jpg](../assets/screenshots/01-home.jpg)                                 | JPEG `1080 × 2400`  | `464.5 KiB`                  | Ready to commit                                                                                        |
| [02-mock-conversation.jpg](../assets/screenshots/02-mock-conversation.jpg)       | JPEG `1080 × 2400`  | `421.5 KiB`                  | Ready to commit                                                                                        |
| [03-structured-proposals.jpg](../assets/screenshots/03-structured-proposals.jpg) | JPEG `1080 × 2400`  | `418.0 KiB`                  | Ready to commit                                                                                        |
| [05-review-confirmation.jpg](../assets/screenshots/05-review-confirmation.jpg)   | JPEG `1080 × 2400`  | `249.6 KiB`                  | Ready to commit                                                                                        |
| [06-success.jpg](../assets/screenshots/06-success.jpg)                           | JPEG `1080 × 2400`  | `293.8 KiB`                  | Ready to commit                                                                                        |
| [08-settings-light-mode.jpg](../assets/screenshots/08-settings-light-mode.jpg)   | JPEG `1080 × 2400`  | `414.5 KiB`                  | Ready to commit                                                                                        |
| `docs/assets/demo/voice-flow-beta-demo.mp4`                                      | MP4 (`ftypmp42`)    | `53.55 MiB` (`56,154,102 B`) | **Git-ignored** (original uncompressed recording)                                                      |
| Compressed demo video (hosted on GitHub)                                         | MP4 (`video/mp4`)   | `3.32 MiB` (`3,478,505 B`)   | **Verified live** at <https://github.com/user-attachments/assets/9f7a5ba7-5f8c-438c-a00c-cb5f1adc4c8a> |

- **Video verification details (`2026-12-20`):**
  - Embedded in the `v0.1.0-beta.1` release description body via GitHub `user-attachments` (`releases.assets.length === 0`; not uploaded under **Attach binaries**).
  - Verified with `curl -L -r 0-0`: `HTTP 302` → `HTTP 206 Partial Content`, `Content-Type: video/mp4`, `Content-Range: bytes 0-0/3478505`.
  - A duplicate identical-size (`3,478,505 B`) attachment URL (`https://github.com/user-attachments/assets/a8aa44c3-77c3-48c7-aeb0-de55c7f13f35`) also appears at the top of the release description and can be deduplicated by the owner if unintended.
- **Privacy check on screenshots:** `02-mock-conversation.jpg` shows `You: My name is Shubham` (owner's first name, already public maintainer name). No emails, phone numbers, tokens, API keys, or personal notifications appear.
- **Optional missing screenshots (not fabricated):** `04-manual-correction.jpg`, `07-validation-error.jpg`, and a matched scripted-conversation capture.

## 3. Physical Android Verification Matrix

Only scenarios directly evidenced in the 6 owner-provided screenshots are marked **PASS**. All other scenarios remain **NOT TESTED** until verified with screenshots or owner confirmation.

| #   | Scenario                               | Status         | Evidence / Notes                                                                                                                     |
| --- | -------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Application launch                     | **PASS**       | `01-home.jpg` renders cleanly below Android status bar                                                                               |
| 2   | Registration flow (end-to-end)         | **PASS**       | Evidenced across `01-home.jpg` → `02` → `03` → `05` → `06-success.jpg`                                                               |
| 3   | Fitness onboarding flow                | **NOT TESTED** | Option card visible in `01-home.jpg`; run not captured                                                                               |
| 4   | Field service report flow              | **NOT TESTED** | Option card visible in `01-home.jpg`; run not captured                                                                               |
| 5   | Mock session start, pause, and resume  | **NOT TESTED** | Active session + `Pause` button visible in `02-mock-conversation.jpg`; pause/resume transitions not captured                         |
| 6   | Unmatched input handling               | **PASS**       | `02-mock-conversation.jpg`: `Provider: Simulation notice: no scripted mock step matched that input.`                                 |
| 7   | Structured proposal generation         | **PASS**       | `03-structured-proposals.jpg`: `alex@example.com` and `Pune` shown as `● Suggested`                                                  |
| 8   | Proposal acceptance and rejection      | **NOT TESTED** | `Full name` shows `✓ Confirmed` and `Accept`/`Reject` buttons render in `03-structured-proposals.jpg`; rejection action not captured |
| 9   | Manual field correction                | **NOT TESTED** | Needs `04-manual-correction.jpg`                                                                                                     |
| 10  | Invalid input validation               | **NOT TESTED** | Needs `07-validation-error.jpg`                                                                                                      |
| 11  | Preservation of boolean `false` values | **NOT TESTED** | Field service flow not captured on device (covered in Jest/Vitest automated tests)                                                   |
| 12  | Explicit review and confirmation       | **PASS**       | `05-review-confirmation.jpg`: normalized values, `Edit` buttons, `Confirm current review`                                            |
| 13  | Local submission                       | **PASS**       | `06-success.jpg`: `Local Demo Submission Complete` (`Revision: 5`, `Key: demo-registration-sub-2`)                                   |
| 14  | Duplicate submission protection        | **NOT TESTED** | Covered in Jest tests; device double-tap not captured                                                                                |
| 15  | Session reset                          | **NOT TESTED** | `Reset current demo session` visible in `08-settings-light-mode.jpg`; reset flow not captured                                        |
| 16  | Light and dark themes                  | **PASS**       | Dark mode in `01`–`06`; light mode in `08-settings-light-mode.jpg`                                                                   |
| 17  | English and Hindi UI localization      | **NOT TESTED** | `en-US` / `hi-IN` pills render in `08-settings-light-mode.jpg`; Hindi view not captured                                              |
| 18  | Background and foreground transitions  | **NOT TESTED** | Covered in Jest tests; physical device transition not captured                                                                       |
| 19  | TalkBack accessibility                 | **NOT TESTED** | No TalkBack walkthrough recorded yet                                                                                                 |
| 20  | Increased system font size             | **NOT TESTED** | Not tested on device                                                                                                                 |
| 21  | Keyboard handling and scrolling        | **NOT TESTED** | Scrollable layout visible (`03`), soft keyboard overlap during typing not captured                                                   |

### Real-Device UX Observation (Logged for Future Release)

- In `03-structured-proposals.jpg`, the progress bar reads `3 of 3 required fields valid (100%)` while 2 fields (`Email address`, `City`) still display `● Suggested` (pending confirmation). Consider clarifying the label (e.g., `3 of 3 valid · 2 awaiting confirmation`) in a future release.

## 4. npm Trusted Publishing Audit (`release.yml`)

Verified against official npm docs (`docs.npmjs.com/trusted-publishers/`):

| Setting             | Required Value                   | Status in `.github/workflows/release.yml` |
| ------------------- | -------------------------------- | ----------------------------------------- |
| Organization / user | `shubhamnavadiya`                | Matches                                   |
| Repository          | `react-native-voice-flow`        | Matches                                   |
| Workflow filename   | `release.yml`                    | Exact match (case-sensitive)              |
| GitHub Environment  | `npm-publish`                    | Exact match (`environment: npm-publish`)  |
| OIDC permission     | `id-token: write`                | Scoped **only** to `publish-npm` job      |
| Registry URL        | `https://registry.npmjs.org`     | Set via `actions/setup-node`              |
| Node / npm versions | Node `>=22.14.0`, npm `>=11.5.1` | Node `26` pinned; `npm --version` logged  |
| Provenance          | `--provenance`                   | Enabled on all 3 `npm publish` commands   |
| Secrets             | No long-lived npm tokens         | Zero npm secrets referenced               |

Configure on `npmjs.com` under **Settings / Access → Trusted Publisher → GitHub Actions** for all 3 existing packages:

- `https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-core/access`
- `https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-adapter-mock/access`
- `https://www.npmjs.com/package/@shubhamnavadiya/react-native-voice-flow/access`

## 5. Remaining Manual Actions

1. Confirm exact physical Android device manufacturer, model, Android OS version, and Expo runtime type to fill Section 1.
2. Optionally remove the duplicate embedded video URL (`a8aa44c3-...`) from the `v0.1.0-beta.1` release description (and/or attach the `.mp4` under **Attach binaries** for a downloadable `releases/download/v0.1.0-beta.1/...` link).
3. Optionally capture `04-manual-correction.jpg`, `07-validation-error.jpg`, Hindi UI view, and matched mock conversation screenshot.
4. Configure GitHub Environment `npm-publish` and npmjs.com Trusted Publishers for `0.1.0-beta.2+`.
5. Do **not** start Phase 5 until explicitly approved.
