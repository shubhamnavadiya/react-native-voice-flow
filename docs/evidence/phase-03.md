# Phase 3 Evidence — React Native SDK, Headless Hooks, Reusable UI & Expo Demo

- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya
- **Repository:** `https://github.com/shubhamnavadiya/react-native-voice-flow`
- **Branch / Base Commit:** `main` @ `962629e` (`feat(provider): implement provider abstraction and deterministic mock conversation engine`) — working tree dirty with uncommitted Phase 3 changes (no commit, push, tag, or publish performed)
- **Phase Status:** **COMPLETE (mock-only SDK & Android Hermes bundle verified; physical Android device smoke NOT RUN — no device attached)**

## 1. Executive Summary

Implemented `@voiceflow-rn/react-native` (`status: 'sdk-ready-mock-only'`, `testedOnDevice: false`, `newArchitecture: 'target-unverified'`) with headless external-store hooks (`useVoiceForm`, `useVoiceField`, `useVoiceSession`, `useVoiceReview`, `useVoiceFlowContext`), `VoiceFlowProvider` context, AppState background-pause lifecycle handling, 9 accessible customizable UI components, schema-driven field renderers with input draft safety, light/dark theme tokens, localization dictionary with English + Hindi example strings, and a 7-screen Expo SDK 58 demonstration app (`examples/expo-demo`).

No real microphone, audio recording, speech recognition, OpenAI/LiveKit/Pipecat integration, backend service, API key, or global state-management library was added. Two focused snapshot-caching fixes were made in `@voiceflow-rn/core` so React 19 `useSyncExternalStore` receives referentially stable snapshots.

## 2. Phase 2 Baseline Verification

- `git status`: clean on `main` @ `962629e`.
- `pnpm.cmd run check` baseline: exit code `0` (18 Vitest test files, 75/75 passed).
- `adb devices`: returned empty device list (`List of devices attached` — no physical Android device attached during Phase 3).

## 3. Target Compatibility & Exact Pinned Versions

| Package                         | Exact Version Pinned | Role / Notes                                |
| ------------------------------- | -------------------- | ------------------------------------------- |
| `expo`                          | `58.1.4`             | Expo SDK 58 (`examples/expo-demo` only)     |
| `expo-status-bar`               | `58.0.6`             | Demo status bar                             |
| `react`                         | `19.3.0`             | Peer `^19.3.0` in RN SDK                    |
| `react-native`                  | `0.88.2`             | Peer `>=0.88.0 <0.89.0` in RN SDK           |
| `@types/react`                  | `19.3.4`             | React 19 strict types                       |
| `jest`                          | `30.5.2`             | RN SDK test runner                          |
| `jest-expo`                     | `58.0.17`            | Expo SDK 58 Jest preset                     |
| `@jest/globals`                 | `30.5.2`             | Explicit typed Jest globals (matches Jest)  |
| `@testing-library/react-native` | `14.1.1`             | RNTL v14 async render/event/hook testing    |
| `test-renderer`                 | `1.3.3`              | React 19 renderer companion for RNTL v14    |
| `typescript`                    | `6.0.3`              | Existing Phase 0 workspace pin              |
| `zod`                           | `4.6.7`              | Existing Phase 0 runtime validation pin     |
| `vitest`                        | `5.1.2`              | Pure TS / Node test runner (`core`, `mock`) |

## 4. Architecture Implemented

### Core Snapshot-Stability Fix (`@voiceflow-rn/core`)

- `packages/core/src/engine/form-engine.ts`: Added cached `cachedState` / `cachedSnapshot` in `getCachedSnapshot()` so repeated `getSnapshot()` calls return the same object reference while state is unchanged.
- `packages/core/src/conversation/conversation.controller.ts`: Added `cachedSnapshot` / `snapshotDirty` invalidated in `notify()` and `dispose()` so React 19 `useSyncExternalStore` never enters a render loop.
- `packages/core/tests/unit/providers-and-conversation.test.ts`: Added regression assertion for referential snapshot stability.

### `@voiceflow-rn/react-native`

- **Resolution & Peers:** `"react-native": "./dist/index.js"` and `exports["."]["react-native"]: "./dist/index.js"` (zero Metro resolver overrides required for Expo SDK 58); `react` and `react-native` declared strictly as peer dependencies.
- **Context & 5 Headless Hooks:** `VoiceFlowProvider`, `useVoiceForm` (external store via `useSyncExternalStore`, SDK-owned vs host-owned controller lifecycle, React 19 Strict Mode microtask-deferred disposal, input draft state, single in-flight submission guard), `useVoiceField`, `useVoiceSession`, `useVoiceReview`, `useVoiceFlowContext`.
- **Lifecycle:** `useAppStateLifecycle` pauses active provider sessions on background/inactive transitions, never auto-resumes on foreground, and guards `AppState` subscription `.remove()` cleanup cleanly.
- **9 Reusable UI Components:** `VoiceForm`, `FieldEditor`, `VoiceButton`, `ConversationPanel`, `ReviewSummary`, `ProgressIndicator`, `StatusBanner`, `ErrorMessage`, `FormActions`.
- **Schema-Driven Field Renderers:** `TextField`, `EmailField`, `PhoneField`, `NumberField` (integer & number), `DateField`, `BooleanField` (explicit `true`/`false`, never treats `false` as missing), `EnumField`. Incomplete/invalid numeric & date drafts stay visible and block review/submission.
- **Theming, Accessibility & Localization:** Light (`#F8FAFC` / `#FFFFFF` / `#6D28D9`) and accessible dark theme tokens with override support; accessibility labels, roles, selected/checked/disabled/busy states, non-color-only indicators, dynamic font scaling; lightweight string dictionary (`defaultEnglishStrings`, `hindiExampleStrings` with safe English fallback).

### Expo Demo (`examples/expo-demo`)

- 7 screens: Home, Session, Form Editor, Review, Local Result, Developer Playground, Settings.
- 3 synthetic use cases: Registration (with sensitive manual-only field), Fitness Onboarding (enum/integer validation), Field Service Report (boolean `false`).
- Honest badge: `MOCK DEMO · NO REAL VOICE` and `Mock Mode — simulated conversation. No real speech recognition.`
- `app.json` declares `android.permissions: []` (zero microphone/audio permissions).
- Minimal default `metro.config.js` using `expo/metro-config`.
- Uses `View` with top inset padding instead of deprecated RN `SafeAreaView` (no extra dependency added; production apps should use `react-native-safe-area-context`).
- Local in-memory demonstration `onSubmit` handler clearly labeled as demo-only (no backend request).

## 5. Created & Modified Files

### Created

- `docs/{REACT_NATIVE_SDK,HOOKS_API,COMPONENTS_API,THEMING,ACCESSIBILITY,LOCALIZATION,EXPO_DEMO}.md`
- `docs/decisions/{0010-react-external-store-and-draft-safety,0011-rn-ui-theme-and-expo-monorepo,0012-host-submission-and-idempotency}.md`
- `docs/evidence/phase-03.md`
- `examples/expo-demo/{App.tsx,app.json,index.js,metro.config.js,package.json,tsconfig.json,src/demo-configs.ts}`
- `packages/react-native/jest.config.cjs`
- `packages/react-native/src/context/{VoiceFlowContext.ts,VoiceFlowProvider.tsx}`
- `packages/react-native/src/hooks/{useVoiceFlowContext,useVoiceForm,useVoiceField,useVoiceSession,useVoiceReview}.ts`
- `packages/react-native/src/components/{ConversationPanel,ErrorMessage,FieldEditor,FormActions,ProgressIndicator,ReviewSummary,StatusBanner,VoiceButton,VoiceForm}.tsx`
- `packages/react-native/src/fields/{text-inputs,choice-inputs}.tsx`
- `packages/react-native/src/lifecycle/useAppStateLifecycle.ts`
- `packages/react-native/src/localization/strings.ts`
- `packages/react-native/src/theme/{theme.types,defaultTheme,theme.utils}.ts`
- `packages/react-native/src/types/sdk.types.ts`
- `packages/react-native/tests/{hooks,components,coverage-and-edge-cases}.test.tsx`

### Modified

- `.gitignore`, `.prettierignore`, `eslint.config.mjs`, `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.tests.json`, `vitest.config.ts`
- `packages/core/src/engine/form-engine.ts`, `packages/core/src/conversation/conversation.controller.ts`, `packages/core/tests/unit/providers-and-conversation.test.ts`
- `packages/react-native/{package.json,README.md,src/index.ts,tsconfig.json,tsconfig.build.json}`
- `tests/packages-foundation.test.ts`
- `README.md`, `CHANGELOG.md`, `ROADMAP.md`, `docs/{COMPATIBILITY,DECISIONS,PROJECT_CONTEXT,DEVELOPMENT_STATUS,REQUIREMENTS_TRACEABILITY,TEST_PLAN,THREAT_MODEL}.md`

## 6. Architecture Decisions

- [ADR-0010](../decisions/0010-react-external-store-and-draft-safety.md) — React `useSyncExternalStore`, Controller Ownership, and Input Draft Safety
- [ADR-0011](../decisions/0011-rn-ui-theme-and-expo-monorepo.md) — React Native UI Primitives, Theme Tokens, and Expo Metro Monorepo Resolution
- [ADR-0012](../decisions/0012-host-submission-and-idempotency.md) — Explicit Host Submission and Idempotency Integration

## 7. Commands Executed & Actual Exit Codes

| Command                                                                                | Exit Code | Result                                                                                                                                                                                             |
| -------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm.cmd run check` (Phase 2 baseline)                                                | `0`       | 18 Vitest files, 75/75 passed                                                                                                                                                                      |
| `pnpm.cmd --filter "@voiceflow-rn/react-native" add -D @jest/globals@30.5.2`           | `0`       | Added exact Jest-matching typed globals; supply-chain policies passed                                                                                                                              |
| `pnpm.cmd run check` (Phase 3 final)                                                   | `0`       | Passed `format:check`, `build` (3 pkgs), `lint` (0 errors, 0 warnings), `typecheck` (3 pkgs + tests), `check:boundaries`, `check:secrets`, `check:repo`, `test` (18/18 Vitest files, 75/75 passed) |
| `pnpm.cmd run test:coverage` (Vitest: `core` + `adapter-mock`)                         | `0`       | 18/18 files, 75/75 passed; `92.39%` Stmts / `87.43%` Branch / `96.63%` Funcs / `93.82%` Lines                                                                                                      |
| `pnpm.cmd --filter "@voiceflow-rn/react-native" run test:coverage` (Jest)              | `0`       | 3/3 suites, 15/15 passed; `89.43%` Stmts / `81.09%` Branch / `87.02%` Funcs / `91.46%` Lines                                                                                                       |
| `pnpm.cmd run demo:expo:typecheck`                                                     | `0`       | `tsc --noEmit -p tsconfig.json` passed                                                                                                                                                             |
| `pnpm.cmd install --frozen-lockfile`                                                   | `0`       | Lockfile up to date; passed supply-chain policies (`236ms`)                                                                                                                                        |
| `pnpm.cmd run test:pack`                                                               | `0`       | Both `smoke-pack-core.mjs` and `smoke-pack-phase2.mjs` (`@voiceflow-rn/core` + `@voiceflow-rn/adapter-mock`) passed                                                                                |
| `pnpm.cmd -r --filter "./packages/*" exec pnpm.cmd pack --dry-run` (earlier Phase 3)   | `0`       | Dry-run pack succeeded for all 3 packages                                                                                                                                                          |
| `$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run export:android` | `0`       | `Android Bundled 12044ms examples\expo-demo\index.js (747 modules)` → `index-c0eb680994764eca11861557ba1141d8.hbc (2.4MB)`; `dist-android` cleaned                                                 |
| `$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run install:check`  | `0`       | `Dependencies are up to date` (verified prior to final lint-only cleanup; no demo dependency changed)                                                                                              |
| `pnpm.cmd audit --prod --audit-level=high`                                             | `0`       | `2 vulnerabilities found`, `Severity: 2 moderate` (0 high/critical; transitive Expo/demo deps)                                                                                                     |
| `adb devices`                                                                          | `0`       | Empty device list — no physical Android device attached                                                                                                                                            |

## 8. Actual Coverage Summary

### Vitest V8 Coverage (`@voiceflow-rn/core` + `@voiceflow-rn/adapter-mock`)

- **All files:** `92.39%` Stmts | `87.43%` Branch | `96.63%` Funcs | `93.82%` Lines (exceeds `90% / 85% / 90%` target)
- `adapter-mock/src`: `90.12%` Stmts | `89.03%` Branch | `95.83%` Funcs | `91.13%` Lines
- `core/src/engine`: `94.15%` Stmts | `87.50%` Branch | `100%` Funcs | `97.52%` Lines
- `core/src/conversation`: `88.29%` Stmts | `79.72%` Branch | `92.50%` Funcs | `89.35%` Lines

### Jest Coverage (`@voiceflow-rn/react-native`)

- **All files:** `89.43%` Stmts | `81.09%` Branch | `87.02%` Funcs | `91.46%` Lines (exceeds `85% / 80% / 85%` target)
- `components`: `91.57%` Stmts | `85.88%` Branch | `73.17%` Funcs | `93.64%` Lines
- `context`: `100%` Stmts | `100%` Branch | `100%` Funcs | `100%` Lines
- `fields`: `85.45%` Stmts | `84.88%` Branch | `100%` Funcs | `85.45%` Lines
- `hooks`: `88.23%` Stmts | `72.72%` Branch | `90.76%` Funcs | `91.02%` Lines
- `lifecycle`: `86.36%` Stmts | `57.14%` Branch | `100%` Funcs | `86.36%` Lines
- `localization`: `100%` Stmts | `83.33%` Branch | `100%` Funcs | `100%` Lines
- `theme`: `100%` Stmts | `84.61%` Branch | `100%` Funcs | `100%` Lines

## 9. Lifecycle & Performance Observations

- `packages/react-native/tests/coverage-and-edge-cases.test.tsx` mounts, starts a mock session, and unmounts across **20 repeated lifecycle cycles**, confirming every SDK-owned controller has `getSnapshot().disposed === true` after microtask cleanup.
- Rapid double-tap on `ReviewSummary` submit calls host `onSubmit` exactly once (`components.test.tsx`).
- Retrying an unchanged confirmed form after a transient host error preserves the exact same `idempotencyKey` (`components.test.tsx`).
- Android Hermes export bundled `747` modules into a `2.4MB` `.hbc` bytecode bundle in `12.0s`.

## 10. Security & Privacy Verification

- `app.json` requests zero Android permissions (`android.permissions: []`).
- Sensitive fields are masked by default in `ReviewSummary` and excluded from provider context by `projectProviderContext`.
- Partial/invalid numeric & date drafts block review and submission so stale committed values cannot be submitted behind an invalid visible draft.
- `check:secrets` passed; no API keys, tokens, transcripts, or audio persisted by default.
- `pnpm audit --prod --audit-level=high` exited `0` with `2 moderate` transitive findings (0 high/critical).

## 11. Physical Device Verification Status (Honest Reporting)

- **Physical Android device:** **NOT RUN** — `adb devices` reported no attached phone.
- **iOS / VoiceOver:** **NOT RUN** — requires macOS or authorized cloud build environment (unavailable on Windows-native setup).
- **New Architecture (Fabric/TurboModules):** **Target only (`target-unverified`)** until tested on an actual device build.
- **TalkBack screen-reader audit:** **NOT RUN** (manual checklist below).

### Human-Executable Physical Android Checklist

1. Connect a physical Android device with USB debugging enabled and confirm `adb devices` lists it.
2. Start Expo dev server from `examples/expo-demo` (`$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run start`) outside the sandbox on the same LAN (or via USB reverse `adb reverse tcp:8081 tcp:8081`).
3. Open in Expo Go compatible with SDK 58 (no custom native modules required).
4. Verify Home banner displays `MOCK DEMO · NO REAL VOICE` and no microphone permission prompt appears.
5. Run Registration, Fitness Onboarding, and Field Service Report (`boolean false` not treated as missing).
6. Test numeric `-` / partial date `2026-02` draft safety, manual fallback, Review confirmation, explicit local submit, and Settings (light/dark theme + `hi-IN` UI labels).
7. Test backgrounding the app during an active mock session (must pause and not auto-resume on foreground).
8. Test Developer Playground modes (retry exhaustion, stale proposal conflict, auth error, cancellation) and Android TalkBack labels/focus order + font scaling.

## 12. Known Limitations & Remaining Blockers

- **Mock-only:** No real speech recognition, microphone capture, audio pipeline, token broker, or OpenAI/LiveKit/Pipecat adapters exist yet (Phases 5–6).
- **No physical Android verification:** Device rendering, keyboard overlap, TalkBack, dynamic font scaling, and New Architecture remain unverified on hardware.
- **Two moderate transitive npm audit advisories:** Reported under `--audit-level=high` (exit `0`); track during Phase 4 release hygiene.
- **Provisional npm scope:** `@voiceflow-rn/*` remains `"private": true` (`ADR-0005`).
- **`test:pack` scope:** `test:pack` currently smoke-tests `@voiceflow-rn/core` and `@voiceflow-rn/adapter-mock` tarballs; installing `@voiceflow-rn/react-native` tarball into a fresh temp Expo consumer is deferred to Phase 4.
- **SafeAreaView deprecation:** Demo uses a padded `View` rather than adding `react-native-safe-area-context`.
- **Node `DEP0190` warning:** Benign warning in `smoke-pack-*.mjs` on Windows due to `shell: true` with `pnpm.cmd`.

## 13. Suggested Git Commit Message

```text
feat(react-native): implement headless SDK hooks, reusable components and Expo mock demo
```

## 14. Phase 4 Prerequisites

1. Owner reviews Phase 3 implementation, ADRs 0010–0012, and this evidence report.
2. Optionally complete the physical Android device smoke checklist above and record device OS / screenshots from the real app.
3. Owner approves starting Phase 4 (`prompts/PHASES.md` Phase 4 — Public beta candidate, `0.1.0-beta.1` preparation; still mock-only, no external publishing without explicit approval).
