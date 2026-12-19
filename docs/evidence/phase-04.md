# Phase 4 Evidence — Public Beta Release (`v0.1.0-beta.1`)

- **Date:** 2026-12-20
- **Owner:** Shubham Navadiya (`npm whoami` → `shubhamnavadiya`)
- **Repository:** `https://github.com/shubhamnavadiya/react-native-voice-flow`
- **Base Commit:** `df0ab5752e9d7faf082412f89daf84fab3e7afe9`
- **Release Commit Message:** `chore(release): prepare voice flow v0.1.0-beta.1`
- **Git Tag:** `v0.1.0-beta.1`
- **Phase Status:** **PUBLISHED TO NPM (`0.1.0-beta.1`) — GitHub Pre-Release UI creation pending (`gh` CLI unavailable locally)**

> This is a **mock conversational SDK beta**. Real-time speech recognition, microphone capture, and live AI providers (OpenAI Realtime, LiveKit, Pipecat) are **not** implemented yet (Phases 5–6).

## 1. Executive Summary

Adopted the verified personal npm scope `@shubhamnavadiya` (Option B, `ADR-0005` updated), renamed 104 files consistently, removed `"private": true` from the 3 publishable SDK packages only (root monorepo and `examples/expo-demo` remain `"private": true`), confirmed MIT License (`Copyright (c) 2026 Shubham Navadiya`), ran full release engineering gates (`release:check`, `export:android`, `audit`, `release:licenses`, benchmarks), published all 3 exact validated tarballs dependency-first via maintainer 2FA (`--access public --tag beta`), verified live `npm view` metadata and a fresh public registry consumer install, and pushed `main` + tag `v0.1.0-beta.1`.

## 2. Published npm Packages (`2026-12-20`)

| Package                                    | Version        | Dist-Tags        | License | Live npm URL                                                             |
| ------------------------------------------ | -------------- | ---------------- | ------- | ------------------------------------------------------------------------ |
| `@shubhamnavadiya/voice-flow-core`         | `0.1.0-beta.1` | `beta`, `latest` | MIT     | <https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-core>         |
| `@shubhamnavadiya/voice-flow-adapter-mock` | `0.1.0-beta.1` | `beta`, `latest` | MIT     | <https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-adapter-mock> |
| `@shubhamnavadiya/react-native-voice-flow` | `0.1.0-beta.1` | `beta`, `latest` | MIT     | <https://www.npmjs.com/package/@shubhamnavadiya/react-native-voice-flow> |

> Note: npm automatically assigns `latest: 0.1.0-beta.1` on the very first publish of a brand-new package even when `--tag beta` is specified. Consumers are advised to install `@beta` or `@0.1.0-beta.1`.

### Verified Tarball & Registry Integrity

| Package                                    | Local Tarball SHA-256                                              | Registry `dist.shasum`                     | Registry `dist.integrity`                                                                         |
| ------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `@shubhamnavadiya/voice-flow-core`         | `0485e9da10896d572fab6523df9f68e7fda2b9dcf1ab9f315002747371cea656` | `cf23ce799e313d57a1219b327077669f7dd9d66a` | `sha512-t53BnzWjFp5HceRAy+c28V1XRRLa3V9SrU2oflXGtQ+AJrFvYMcXAOD9f6N4j9PKqOImTdPtF6Hh/immwrSN+A==` |
| `@shubhamnavadiya/voice-flow-adapter-mock` | `cd73e9f4b8cc8588a19bbc3cce3c2db70c3a56105d0fa99ff3cef515af538bd8` | `31e3188d0aaa1aa95a372cb3567489a93ca0557e` | `sha512-aeh1tqeR7NYiv26xr5OcSXCPk+muXUQpmGt8n4Iq+1fl6i25ZvE2Uae8HiHIIUXLR9O1IsTIUaUxrXzYNb1hTA==` |
| `@shubhamnavadiya/react-native-voice-flow` | `fd1d765649a750896eb2b142b012205c53b87382207ea8afb25b7a3a23bc47db` | `1000b2df3b06fe31637ada635a6a0854f70a72f7` | `sha512-+IcOfSM7pSNLbI/Auv9/MFyp2W5hORAhqH8aRbJsNk4t3XSqS/3b4y+M81wxMkn+IhXpR06pOCNq8wbpag6lTQ==` |

- **Provenance:** None on this initial manual 2FA publish (official npm Trusted Publishing OIDC requires packages to already exist first; `.github/workflows/release.yml` is prepared for `0.1.0-beta.2+`).
- **Package sizes (gzip / unpacked / files):**
  - `core`: `72.36 KiB` / `384.00 KiB` / `143` files (`deps: {"zod":"4.6.7"}`)
  - `adapter-mock`: `13.67 KiB` / `57.12 KiB` / `27` files (`deps: {"@shubhamnavadiya/voice-flow-core":"0.1.0-beta.1"}`)
  - `react-native`: `40.96 KiB` / `210.69 KiB` / `103` files (`deps: {"@shubhamnavadiya/voice-flow-core":"0.1.0-beta.1"}`, `peers: {"react":"^19.3.0","react-native":">=0.88.0 <0.89.0"}`, zero `src/`)

## 3. Commands Executed & Actual Results

| Command                                                                                | Exit Code | Result                                                                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm.cmd whoami`                                                                       | `0`       | `shubhamnavadiya`                                                                                                                                                                                                                                                                                                      |
| Pre-publish npm HTTP availability check (3 personal-scope names)                       | `0`       | All 3 returned HTTP `404`                                                                                                                                                                                                                                                                                              |
| `pnpm.cmd install` (after rename)                                                      | `0`       | Relinked workspace packages & lockfile; passed supply-chain policies (`4.2s`)                                                                                                                                                                                                                                          |
| `pnpm.cmd run release:check` (post-rename, `private=false`)                            | `0`       | Passed `format:check`, `build` (3 pkgs), `lint` (0 errors/warnings), `typecheck`, `check:boundaries`, `check:secrets`, `check:repo` (49 files), Vitest **18/18 suites (75/75)**, Jest RN **3/3 suites (15/15)**, `demo:expo:typecheck`, `release:pack`, `release:inspect`, offline `release:smoke`, `release:licenses` |
| `pnpm.cmd audit --prod --audit-level=high`                                             | `0`       | `2 moderate` (`minimatch` inside `examples/expo-demo` only; 0 high/critical; 0 in shipped SDK tarballs)                                                                                                                                                                                                                |
| `$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run export:android` | `0`       | `Android Bundled 12049ms` (`747` modules → `2.4MB` Hermes `.hbc`; `dist-android` cleaned)                                                                                                                                                                                                                              |
| `npm.cmd publish ... --access public --tag beta` (agent attempt on #1)                 | `1`       | Returned `EOTP` (stopped cleanly; maintainer completed interactive 2FA publish for all 3 in dependency order)                                                                                                                                                                                                          |
| `npm.cmd access list packages shubhamnavadiya`                                         | `0`       | All 3 listed `read-write`                                                                                                                                                                                                                                                                                              |
| `npm.cmd dist-tag ls <pkg>` (all 3)                                                    | `0`       | `beta: 0.1.0-beta.1`, `latest: 0.1.0-beta.1`                                                                                                                                                                                                                                                                           |
| `npm.cmd view <pkg>@0.1.0-beta.1 ... --json` (all 3)                                   | `0`       | Exact version, license, deps, peers, `shasum`, and `integrity` verified                                                                                                                                                                                                                                                |
| Fresh temp live registry install + ESM smoke test                                      | `0`       | `added 4 packages in 5s`; `CORE: @shubhamnavadiya/voice-flow-core 0.1.0-beta.1 core-engine-ready`; `MOCK: @shubhamnavadiya/voice-flow-adapter-mock 0.1.0-beta.1 false`; `LIVE REGISTRY ESM SMOKE PASSED!`                                                                                                              |
| `gh --version`                                                                         | `1`       | `gh` CLI not installed on this machine (GitHub pre-release must be created in GitHub Releases UI)                                                                                                                                                                                                                      |

## 4. Coverage & Benchmarks (Verified Earlier in Phase 3–4, Same Source Logic)

- **Vitest (`core` + `adapter-mock`):** `92.39%` Stmts / `87.43%` Branch / `96.63%` Funcs / `93.82%` Lines
- **Jest (`@shubhamnavadiya/react-native-voice-flow`):** `89.43%` Stmts / `81.09%` Branch / `87.02%` Funcs / `91.46%` Lines
- **Benchmarks (`Node v26.12.1`, `i7-1065G7`, `7.77 GiB RAM`):** `controller.snapshot` (cached) `0.0002 ms` median at 100 fields; `field.set` `0.0486 ms` median at 30 fields; `proposal.multi5` `1.0059 ms` median at 30 fields; 20 session lifecycles `97.31 ms`.

## 5. Known Limitations & Remaining Follow-Ups

- **GitHub Pre-Release UI step:** `gh` CLI is not installed locally — create `v0.1.0-beta.1 — First Public Beta` (marked **pre-release**) in GitHub Releases UI pointing to tag `v0.1.0-beta.1`.
- **Mock-only:** No real speech recognition, microphone capture, token broker, or OpenAI/LiveKit/Pipecat adapters exist yet (Phases 5–6).
- **Physical device QA pending:** No Android device attached during Phases 3–4 (`adb devices` empty); iOS/VoiceOver unavailable on Windows; real screenshots/recording pending (`docs/assets/README.md`).
- **Demo-only moderate audit advisories:** `2 moderate` transitive `minimatch` findings inside `examples/expo-demo` (`expo` → `@expo/fingerprint`), zero in shipped SDK tarballs.
- **Provenance for future releases:** Configure npm Trusted Publishing on `npmjs.com` for all 3 existing packages pointing to `.github/workflows/release.yml` (environment `npm-publish`).

## 6. Phase 5 Prerequisites (Do NOT Start Phase 5 Yet)

1. Owner creates the GitHub pre-release `v0.1.0-beta.1 — First Public Beta` in the web UI.
2. Owner optionally configures npm Trusted Publishing and runs the physical Android device smoke checklist.
3. Explicit owner approval before starting Phase 5 (`prompts/PHASES.md` Phase 5 — live voice feasibility spike & secure token broker).
