# Phase 4.1 Evidence — Post-Release Stabilization (`v0.1.0-beta.1`)

- **Date:** 2026-12-20
- **Owner:** Shubham Navadiya
- **Repository:** `https://github.com/shubhamnavadiya/react-native-voice-flow`
- **Base / Released Commit:** `0a4cc0f0146271f43812d746b9a81ca7cd04da71` (tag `v0.1.0-beta.1`)
- **Published SDK Changes Needed?** **NO** — zero published SDK code defects found; **do NOT republish or bump to `0.1.0-beta.2`**. Only CI/repo line-ending config (`.gitattributes`), repo check (`check-repo.mjs`), and docs were updated locally.
- **Status:** **LOCAL FIX VERIFIED — AWAITING OWNER APPROVAL TO PUSH** (do not push or start Phase 5 without approval)

## 1. GitHub Actions CI Runs #1–#5 Inspection

Inspected via GitHub REST API (`https://api.github.com/repos/shubhamnavadiya/react-native-voice-flow/actions/runs`):

| Run | ID            | Commit    | `Verify (ubuntu-latest)` | `Dependency security audit` | `Verify (windows-latest)` | Failing Step               | URL                                                                                   |
| --- | ------------- | --------- | ------------------------ | --------------------------- | ------------------------- | -------------------------- | ------------------------------------------------------------------------------------- |
| #1  | `50494848740` | `d570da6` | **success**              | **success**                 | **failure**               | `STEP 6: Check formatting` | <https://github.com/shubhamnavadiya/react-native-voice-flow/actions/runs/50494848740> |
| #2  | `50496273325` | `acbd413` | **success**              | **success**                 | **failure**               | `STEP 6: Check formatting` | <https://github.com/shubhamnavadiya/react-native-voice-flow/actions/runs/50496273325> |
| #3  | `50497641943` | `962629e` | **success**              | **success**                 | **failure**               | `STEP 6: Check formatting` | <https://github.com/shubhamnavadiya/react-native-voice-flow/actions/runs/50497641943> |
| #4  | `50500336062` | `df0ab57` | **success**              | **success**                 | **failure**               | `STEP 6: Check formatting` | <https://github.com/shubhamnavadiya/react-native-voice-flow/actions/runs/50500336062> |
| #5  | `50530397594` | `0a4cc0f` | **success**              | **success**                 | **failure**               | `STEP 6: Check formatting` | <https://github.com/shubhamnavadiya/react-native-voice-flow/actions/runs/50530397594> |

### Root Cause

- Missing `.gitattributes` file.
- Git on Windows (both local `C:/Program Files/Git/etc/gitconfig` and GitHub's `windows-latest` runner) defaults to `core.autocrlf = true`.
- `actions/checkout` therefore converts LF files to **CRLF** on Windows CI, failing `prettier --check .` because `.prettierrc.json` enforces `"endOfLine": "lf"`.
- Note: Raw job log downloads (`.../logs`) return HTTP `403` to unauthenticated API requests, so step-level diagnosis came from the public `/actions/runs/{id}/jobs` API plus direct local verification (`git config --show-origin --get core.autocrlf` → `true`, `Test-Path .gitattributes` → `False`, `git ls-files --eol` → `0` working-tree CRLF files locally).

### Fix Applied (Zero Weakened Rules, Zero Tests Disabled)

1. Created [.gitattributes](../../.gitattributes) enforcing `* text=auto eol=lf` (keeping `*.ps1`, `*.bat`, `*.cmd` as `eol=crlf` to match `.editorconfig`, and marking binary formats including `*.png`, `*.mp4`, `*.tgz`, `*.hbc` as `binary`).
2. Added `.gitattributes` to `requiredFiles` in [scripts/check-repo.mjs](../../scripts/check-repo.mjs).
3. Verified locally with `git -c core.autocrlf=true check-attr eol -- ...` → `eol: lf` on `README.md`, `packages/core/src/index.ts`, `.github/workflows/ci.yml`, `docs/evidence/phase-04.md`, and `scripts/clean.mjs`.

> Because `Verify (windows-latest)` stopped at Step 6, its subsequent steps (build, lint, tests, pack, smoke) have **not** yet executed remotely on Windows CI — verify run #6 after pushing.

## 2. Published npm Packages & Clean Consumer Verification

All 3 packages verified live on `https://registry.npmjs.org/`:

| Package                                    | Version        | `dist-tags`      | License | npm URL                                                                  |
| ------------------------------------------ | -------------- | ---------------- | ------- | ------------------------------------------------------------------------ |
| `@shubhamnavadiya/voice-flow-core`         | `0.1.0-beta.1` | `beta`, `latest` | `MIT`   | <https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-core>         |
| `@shubhamnavadiya/voice-flow-adapter-mock` | `0.1.0-beta.1` | `beta`, `latest` | `MIT`   | <https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-adapter-mock> |
| `@shubhamnavadiya/react-native-voice-flow` | `0.1.0-beta.1` | `beta`, `latest` | `MIT`   | <https://www.npmjs.com/package/@shubhamnavadiya/react-native-voice-flow> |

Fresh temporary consumer project installed directly from npm using `@beta` (`added 4 packages in 7s`):

- **`LIVE_REGISTRY_ESM_OK 0.1.0-beta.1 0.1.0-beta.1`** (ran full `createConversationController` → `createMockProvider` → `sendText` → `acceptProposal` → `requestReview` → `confirmReview` → `prepareSubmission` flow).
- **`LIVE_REGISTRY_TSC_OK @shubhamnavadiya/*@0.1.0-beta.1`** (strict `tsc --noEmit` across all 3 packages' published `.d.ts` declarations including `useVoiceForm`, `VoiceForm`, `ReviewSummary`, `ConversationPanel`).

## 3. GitHub Tag & Pre-Release Status

- **Remote tag `v0.1.0-beta.1`:** Exists on GitHub and points to exact released commit `0a4cc0f0146271f43812d746b9a81ca7cd04da71`.
- **GitHub Pre-Release object:** **Not created yet** (`NO RELEASES FOUND` via GitHub API; `gh` CLI not installed locally). Owner must create it manually at `https://github.com/shubhamnavadiya/react-native-voice-flow/releases/new?tag=v0.1.0-beta.1` marked **Set as a pre-release**.

## 4. `minimatch` Advisory Investigation (`examples/expo-demo`)

- `pnpm.cmd why minimatch` traced the 2 moderate advisories (`GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4`, patched in `>=11.0.8`) to `examples/expo-demo` → `expo@58.1.4` → `@expo/fingerprint@0.22.0` → `minimatch@10.2.6`.
- Verified live via `npm.cmd view`:
  - Latest `expo@58` (`58.1.4`) depends on `@expo/fingerprint@^0.22.0`.
  - Latest `@expo/fingerprint` (`0.22.0`) still depends on `minimatch@^10.2.6`.
- **Decision:** No compatible upstream Expo/fingerprint patch exists yet. **No** incompatible major override (`10.x → 11.x`) was forced. Zero advisories exist in any of the 3 published SDK packages.

## 5. Local Quality Gate Results (After `.gitattributes` Fix)

| Command                                                       | Exit Code | Result                                                                                                                                                                   |
| ------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `git -c core.autocrlf=true check-attr eol -- ...`             | `0`       | All sampled text files resolve to `eol: lf`                                                                                                                              |
| `pnpm.cmd run check`                                          | `0`       | `format:check`, `build` (3 pkgs), `lint` (0 errors/warnings), `typecheck`, `check:boundaries`, `check:secrets`, `check:repo` (50 files), Vitest **18/18 suites (75/75)** |
| `pnpm.cmd run test:rn`                                        | `0`       | Jest RN **3/3 suites (15/15)** (`9.07s`)                                                                                                                                 |
| `pnpm.cmd run demo:expo:typecheck`                            | `0`       | `tsc --noEmit -p tsconfig.json` passed                                                                                                                                   |
| `pnpm.cmd run release:licenses`                               | `0`       | Shipped SDK runtime dep: `zod@4.6.7 (MIT)` only                                                                                                                          |
| Live `@beta` registry consumer smoke (`verify-live-beta.mjs`) | `0`       | `LIVE_REGISTRY_ESM_OK`, `LIVE_REGISTRY_TSC_OK`                                                                                                                           |

## 6. Physical Android Device Testing & Media Capture

- **Status:** **NOT RUN** — `adb devices` returned an empty device list (no physical Android phone attached).
- **Genuine Screenshots / Recording:** **Pending** real device capture (zero fabricated screenshots/videos added; see [docs/assets/README.md](../assets/README.md)).

### Human-Executable Checklist (Connect Phone & Run Together)

1. Enable USB debugging on a physical Android phone and connect via USB; verify `adb devices` shows `device`.
2. Start Expo demo outside the sandbox: `$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run start` (or forward `adb reverse tcp:8081 tcp:8081`).
3. Launch in Expo Go (SDK 58); confirm `MOCK DEMO · NO REAL VOICE` banner and zero microphone prompt.
4. Walk through Registration, Fitness Onboarding, Field Service Report (`boolean false`), invalid numeric/date drafts, manual fallback, Review/Confirm, Local Submit, Developer Playground errors/cancellation, dark mode, font scaling, background pause/no auto-resume, and TalkBack labels.
5. Capture genuine screenshots (`01-home.png`..`07-error-fallback.png`) under `docs/assets/screenshots/` and optional 30–60s screen recording under `docs/assets/demo/` (redact any personal data/notifications).

## 7. Trusted Publishing Preparation (`0.1.0-beta.2+`)

Added exact copy-paste npmjs.com form settings to [docs/RELEASE_PROCESS.md](../RELEASE_PROCESS.md#exact-trusted-publishing-setup-010-beta2-owner-only-in-npmjscom-ui):

- Owner: `shubhamnavadiya` · Repo: `react-native-voice-flow` · Workflow: `release.yml` · Environment: `npm-publish`.

## 8. Remaining Limitations & Approval Needed

1. **Approval needed to push** `.gitattributes`, `scripts/check-repo.mjs`, `docs/COMPATIBILITY.md`, `docs/RELEASE_PROCESS.md`, and `docs/evidence/phase-04-1.md` to `main` (e.g., `ci: enforce LF line endings via .gitattributes for Windows CI`) so CI run #6 verifies `windows-latest` end-to-end.
2. Owner creates the GitHub pre-release `v0.1.0-beta.1 — First Public Beta` in the web UI.
3. Owner configures npm Trusted Publishing for `0.1.0-beta.2+`.
4. Physical Android device verification, genuine screenshots/recording, and iOS/VoiceOver remain untested.
5. Upstream `@expo/fingerprint` update needed before the 2 moderate demo-only `minimatch` advisories clear.
6. **Phase 5 has NOT been started.**
