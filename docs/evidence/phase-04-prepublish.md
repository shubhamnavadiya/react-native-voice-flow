# Phase 4 Pre-Publish Release Candidate Report (`v0.1.0-beta.1`)

- **Date:** 2026-12-20
- **Owner:** Shubham Navadiya
- **Repository:** `https://github.com/shubhamnavadiya/react-native-voice-flow`
- **Base Commit:** `df0ab5752e9d7faf082412f89daf84fab3e7afe9` (`feat(react-native): implement headless SDK hooks, reusable components and Expo mock demo`) — working tree dirty with uncommitted Phase 4 release-engineering changes
- **Decision:** **AWAITING HUMAN VERIFICATION (Do NOT publish until blockers `B-01` and `B-09` are resolved)**

## 1. Proposed Packages & Ownership Verification

| Package Name                               | Candidate Version | Private Flag | Registry Check (`2026-12-20`) | Ownership Status             |
| ------------------------------------------ | ----------------- | ------------ | ----------------------------- | ---------------------------- |
| `@shubhamnavadiya/voice-flow-core`         | `0.1.0-beta.1`    | `true`       | HTTP `404`                    | **Unverified / Not claimed** |
| `@shubhamnavadiya/voice-flow-adapter-mock` | `0.1.0-beta.1`    | `true`       | HTTP `404`                    | **Unverified / Not claimed** |
| `@shubhamnavadiya/react-native-voice-flow` | `0.1.0-beta.1`    | `true`       | HTTP `404`                    | **Unverified / Not claimed** |

Additional read-only registry lookups (`2026-12-20`): `react-native-voice-flow` (HTTP `404`), `@react-native-voice-flow/core` (HTTP `404`), `@voiceflow/core` (HTTP `404`).

> **Important:** HTTP `404` only indicates no package exists at that URL. It does **not** prove scope ownership or publishing permission. Owner must confirm **Option A** (legitimately claim `@voiceflow-rn` and accept trademark proximity to Voiceflow Inc.'s `@voiceflow/*`) or **Option B** (switch to an owned personal or distinct scope) before any public release.

## 2. Validated Release Artifacts (`release-artifacts/`)

Built with Node `v26.12.1` (`win32 x64`), `pnpm 12.29.0`:

| Tarball                                                    | Files | Gzip Size                | Unpacked Size              | SHA-256                                                            |
| ---------------------------------------------------------- | ----- | ------------------------ | -------------------------- | ------------------------------------------------------------------ |
| `shubhamnavadiya-voice-flow-core-0.1.0-beta.1.tgz`         | `143` | `72.40 KiB` (`74,140 B`) | `384.04 KiB` (`393,262 B`) | `324cede3c5a6ba38aa3c3a1ea21d4c112c651c4e48c26ae4454795767ab8b2ad` |
| `shubhamnavadiya-voice-flow-adapter-mock-0.1.0-beta.1.tgz` | `27`  | `13.71 KiB` (`14,040 B`) | `57.07 KiB` (`58,437 B`)   | `c29cd3213fd711cbb94537afe6bb0852570f376e50ca4ceb2499e9a02b28cad1` |
| `shubhamnavadiya-react-native-voice-flow-0.1.0-beta.1.tgz` | `103` | `41.02 KiB` (`42,008 B`) | `210.09 KiB` (`215,130 B`) | `1cc578d6adea9baf36998c7feecd6a30906e3cbd5bbc83e7876053748c68a931` |

Resolved packed manifests (verified by `release:inspect`):

- `@shubhamnavadiya/voice-flow-core@0.1.0-beta.1`: `deps={"zod":"4.6.7"}`, `peers={}`
- `@shubhamnavadiya/voice-flow-adapter-mock@0.1.0-beta.1`: `deps={"@shubhamnavadiya/voice-flow-core":"0.1.0-beta.1"}`, `peers={}` (zero `workspace:*`)
- `@shubhamnavadiya/react-native-voice-flow@0.1.0-beta.1`: `deps={"@shubhamnavadiya/voice-flow-core":"0.1.0-beta.1"}`, `peers={"react":"^19.3.0","react-native":">=0.88.0 <0.89.0"}` (zero `src/`, zero `workspace:*`)
- All 3 include `LICENSE`, `README.md`, `package.json`, `dist/index.js`, `dist/index.d.ts`, zero secrets, zero machine-specific paths.

## 3. Quality, Test, Coverage & Security Results

- **`pnpm.cmd run check` (via `release:check`):** Passed — `format:check`, `build` (3 pkgs), `lint` (0 errors, 0 warnings), `typecheck` (3 pkgs + tests), `check:boundaries`, `check:secrets`, `check:repo` (49 files), Vitest **18/18 suites, 75/75 tests**.
- **Jest RN SDK (`test:rn`):** **3/3 suites, 15/15 tests passed** (`testTimeout: 15000` added in `jest.config.cjs` after two parallel-load timeouts at 5s on 8 GB RAM).
- **Coverage (Phase 3 verified baseline; unchanged source logic):**
  - Vitest (`core` + `adapter-mock`): `92.39%` Stmts / `87.43%` Branch / `96.63%` Funcs / `93.82%` Lines
  - Jest (`@shubhamnavadiya/react-native-voice-flow`): `89.43%` Stmts / `81.09%` Branch / `87.02%` Funcs / `91.46%` Lines
- **Offline Independent Consumer Smoke (`release:smoke`):** PASSED — Node ESM runtime (`core` + `adapter-mock`) + strict TypeScript declarations (`core` + `adapter-mock` + `react-native`).
- **Expo Checks:** `expo install --check` passed (`Dependencies are up to date`); `expo export --platform android` bundled `747` modules into `2.4MB` Hermes `.hbc` (`dist-android` cleaned).
- **License Audit (`release:licenses`):** PASSED — shipped SDK runtime dependency is strictly `zod@4.6.7 (MIT)` (0 external deps in `adapter-mock` and `react-native`). Demo-only transitive licenses documented separately in `THIRD_PARTY_NOTICES.md`.
- **Dependency Audit (`pnpm.cmd audit --prod --audit-level=low`):** `2 moderate` (`GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4`) in `examples/expo-demo` → `expo` → `@expo/fingerprint` → `minimatch`. **0 high/critical; 0 advisories in shipped SDK tarballs.**
- **Git History Secret Scan:** `git log --all -p` scanned for `sk-`, `AKIA`, `ghp_`, `npm_` — zero real secrets found.
- **Physical Android / iOS Device QA:** **NOT RUN** — `adb devices` empty; macOS unavailable on Windows. Demo screenshots/recording pending real device capture (`docs/assets/README.md`).

## 4. Proposed Publication Method & Order

> **Official npm constraint verified:** OIDC Trusted Publishing requires packages to **already exist** on `npmjs.com` and requires Node `>=22.14.0` / npm `>=11.5.1`. Therefore:

1. **First-time publish (`0.1.0-beta.1`) — Manual maintainer auth with 2FA:**
   - Remove `"private": true` on the 3 approved packages and re-run `release:check` (so final commit & artifact checksums match!).
   - Authenticate locally via `npm login` (never share password, OTP, or tokens).
   - Publish dependency-first with `--access public --tag beta`:
     1. `@shubhamnavadiya/voice-flow-core` (`shubhamnavadiya-voice-flow-core-0.1.0-beta.1.tgz`)
     2. `@shubhamnavadiya/voice-flow-adapter-mock` (`shubhamnavadiya-voice-flow-adapter-mock-0.1.0-beta.1.tgz`)
     3. `@shubhamnavadiya/react-native-voice-flow` (`shubhamnavadiya-react-native-voice-flow-0.1.0-beta.1.tgz`)
   - Verify published packages with `npm view` and a fresh registry consumer install.
2. **Git & GitHub Pre-Release:**
   - Commit release changes (`chore(release): prepare voice flow v0.1.0-beta.1`), push `main`, tag `v0.1.0-beta.1`, and publish a GitHub **pre-release** titled `v0.1.0-beta.1 — First Public Beta`.
3. **Subsequent publishes (`0.1.0-beta.2+`):** Configure npm Trusted Publishing pointing to `.github/workflows/release.yml` (environment `npm-publish`, Node `26`, npm `>=11.5.1`).

## 5. Release Notes Preview (`v0.1.0-beta.1 — First Public Beta`)

- Initial public **mock conversational SDK beta** (`@shubhamnavadiya/voice-flow-core`, `@shubhamnavadiya/voice-flow-adapter-mock`, `@shubhamnavadiya/react-native-voice-flow`).
- Deterministic schema engine, validation, proposal envelope, replay/revision guards, review confirmation, explicit host submission with stable `idempotencyKey`.
- Zero-network mock conversation provider (`isSimulated: true`, `supportsSpeechRecognition: false`).
- 5 headless React Native hooks, 9 accessible customizable UI components, themes, EN/HI example strings, `AppState` background pause.
- **Not included:** Real speech recognition, microphone capture, live OpenAI/LiveKit/Pipecat adapters, or verified physical Android/iOS device runs.

## 6. Exact External Actions Requiring Explicit Owner Approval

1. Confirm final npm scope (`@voiceflow-rn` vs alternative) and MIT `LICENSE` copyright.
2. Authorize removing `"private": true` on the 3 approved packages and re-packing final non-private tarballs.
3. Authorize manual `npm publish --access public --tag beta` in dependency order.
4. Authorize `git commit`, `git push origin main`, `git tag v0.1.0-beta.1`, `git push origin v0.1.0-beta.1`, and creating the GitHub pre-release.
