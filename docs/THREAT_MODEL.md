# Threat Model

Last updated: **2026-12-19** (Phase 0 baseline).

## Scope & Trust Boundaries

1. **Untrusted inputs:** AI provider responses, transcripts, tool call arguments, external JSON schemas, and HTTP request bodies.
2. **Client boundary:** React Native / Expo app (considered public — cannot hold permanent provider secrets).
3. **Core engine boundary:** Pure TypeScript reducer and validator (`@shubhamnavadiya/voice-flow-core`).
4. **Host backend boundary:** Owner-controlled token broker and form submission API (must independently authenticate, authorize, and validate).

## Threat Matrix

| ID   | Threat                                                                     | Risk     | Mitigations (Design & Phase)                                                                                                                                                                                                                                                       | Residual Risk                                                                                         |
| ---- | -------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| T-01 | Permanent API key leaked in mobile app bundle or repo                      | Critical | No keys in RN app or `EXPO_PUBLIC_*`; server-side token broker issues short-lived credentials (Phase 5); `.gitignore` blocks `.env`; `scripts/check-secrets.mjs` scans workspace (Phase 0).                                                                                        | Developer misconfiguration in external host app.                                                      |
| T-02 | Stolen short-lived client token abused                                     | High     | Short TTL, authenticated broker endpoint, per-principal rate limits, server-side model/schema allowlist, `Cache-Control: no-store`, bounded session duration (Phase 5).                                                                                                            | Window during active TTL; mitigated by quotas and revocation.                                         |
| T-03 | Prompt injection attempting unauthorized form submission or tool execution | Critical | No arbitrary model tools; model cannot call host submit API; proposals only modify allowlisted schema fields; explicit user review + confirmation of exact revision required before host submit (Phase 1–3).                                                                       | Social engineering if user blindly confirms without reading.                                          |
| T-04 | Malformed, oversized, or prototype-polluting model/schema payload          | High     | Strict Zod runtime validation; reject `__proto__`, `constructor`, `prototype`; enforce `CORE_LIMITS` (100 fields, 256-char IDs/labels, 4096-char strings, 64 KiB payload) rather than silently truncating; no `eval` or untrusted regex (Phase 0–1).                               | DoS if host bypasses limits before core.                                                              |
| T-05 | Stale, duplicate, or replayed provider events overwriting manual edits     | High     | Required `sessionId`, `schemaId`, `schemaVersion`, unique `eventId` (200-item bounded cache), and matching `baseRevision`; session generation / `AbortSignal` drops late events after stop/reconnect (Phase 1–2).                                                                  | None within single-session invariants when enforced.                                                  |
| T-06 | Accidental microphone capture or lingering background recording            | High     | Explicit user start only; mic permission requested only on action; immediate stop on background, cancel, error, or unmount; visible active mic indicator (Phase 3/6).                                                                                                              | OS/hardware quirks until verified on physical device.                                                 |
| T-07 | Sensitive personal data leaked via provider context, logs, or telemetry    | High     | Sensitive fields default manual/local and excluded from provider context; warn users spoken audio reaches provider while mic is active; zero default persistence/telemetry; sanitized `VoiceFlowError` messages (Phase 1–6).                                                       | Spoken audio during live session may contain PII if user speaks it aloud.                             |
| T-08 | Supply-chain compromise or vulnerable dependency                           | High     | Minimal dependencies (`zod` only in core runtime); exact version pinning (`save-exact=true`); frozen lockfile in CI; least-privilege PR workflows (`contents: read`, no secrets); `pnpm audit --prod --audit-level=high`; license tracking in `THIRD_PARTY_NOTICES.md` (Phase 0+). | Unaudited transitive updates if lockfile upgraded carelessly; action SHA pinning deferred to Phase 4. |
| T-09 | Client tampering submitting invalid or unreviewed data                     | High     | SDK review/submit guard is UX + safety layer, **not** security enforcement; host backend MUST independently validate schema, auth, authorization, and idempotency key (all phases).                                                                                                | Depends on host backend implementation.                                                               |
| T-10 | Mock simulation mistaken for real voice recognition or security            | Medium   | Explicit `isSimulated: true`, `supportsSpeechRecognition: false`, honest docs, mandatory simulation banner in UI (Phase 0–3).                                                                                                                                                      | User confusion if host hides simulation banner.                                                       |

## Security Claims Disclaimer

Sample schemas use synthetic data only. React Native Voice Flow is **not** certified for HIPAA, PCI-DSS, medical devices, or identity verification.

## Phase 1 Implementation Status

Core mitigations for `T-03`, `T-04`, `T-05`, and default sensitive-field blocking (`T-07`) are now implemented and verified in `@shubhamnavadiya/voice-flow-core` (`packages/core/tests/security/security.test.ts`, `session-and-proposals.test.ts`, `invariants.test.ts`). See [SECURITY.md](SECURITY.md). ## Phase 2 Implementation Status

- `T-03` / `T-04` / `T-05`: Reinforced at the provider boundary via `validateProviderEvent()`, `routeProviderEvent()`, `activeRunId`/generation suppression, serialized `eventQueue`, and prompt-injection tests (`phase2-security.test.ts`).
- `T-07`: `projectProviderContext()` and `projectContextUpdate()` strip sensitive field values and (by default) sensitive field definitions before passing context to any provider (`conversation-flows.test.ts` Flow 5).
- `T-10`: `@shubhamnavadiya/voice-flow-adapter-mock` explicitly declares `isSimulated: true`, `supportsSpeechRecognition: false`, and `audio: false`; `demo:mock` prints a clear simulation banner.
- Remote auth (`T-01`, `T-02`) and native microphone capture (`T-06`) remain future-phase scope (Phases 3, 5, 6).

## Phase 3 Mobile-Specific Status

- **App backgrounding:** `useAppStateLifecycle` pauses active sessions when `AppState` moves to `background`/`inactive` and never auto-resumes on foreground.
- **Draft safety:** Incomplete/invalid numeric and date drafts remain visible in `drafts` and block `canConfirmReview` and `canSubmit` so stale committed values cannot be submitted silently.
- **Submission races:** `useVoiceForm.submit()` uses `submitInFlightRef` to permit only one local in-flight call, preserves `idempotencyKey` on unchanged retries, and ignores late resolutions after unmount.
- **Permissions:** `examples/expo-demo/app.json` declares `android.permissions: []` — zero microphone or contact permissions requested in mock mode.
- **Sensitive display:** `ReviewSummary` masks `sensitive: true` values by default with explicit opt-in `allowSensitiveReveal` toggle.
- **Unverified risks:** Physical Android/iOS OS background termination, TalkBack screen-reader announcements, and real native keyboard/clipboard exposure remain unverified until device QA.
