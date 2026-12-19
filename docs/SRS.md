# React Native Voice Flow — Software Requirements Specification
Version 1.0 (planning baseline) | 19 December 2026 | Shubham Navadiya
Status: proposed, not implemented. Normative language: MUST = release requirement; SHOULD = target; MAY = optional.
Repository: github.com/shubhamnavadiya/react-native-voice-flow (proposed). Package scope @voiceflow-rn is provisional; verify npm ownership, naming conflicts and trademark confusion before publication.

## 1. Purpose and product boundary
Voice Flow is a portable, MIT-licensed TypeScript form/conversation engine and React Native integration. It converts user-authorized speech or text into validated, reviewable field values. It is not a general-purpose autonomous agent, identity verifier, medical device, cloud SaaS, or a replacement for server-side validation. It must never auto-submit a form, purchase, authenticate, or execute arbitrary model commands. Developer retains domain validation, consent, retention, auth and submission responsibilities.

Goals: reduce repeated voice/form integration work; support accessible optional input; keep provider dependencies isolated; support predictable testing without paid services; make contributions easy. Non-goals: own speech model, continuous background listening, healthcare compliance certification, automatic device contacts access, mandatory backend/database, paid dashboard, web/Flutter SDK in initial release.

Audience: mobile developer integrating SDK; end user editing form; backend engineer configuring token broker; OSS contributor; maintainer reviewing releases. Deliverables: npm packages, Expo example, documented public API, provider contract and examples, tests, CI, license, issue templates, compatibility and security instructions.

## 2. Release scope and milestones
| Release | Must deliver | Excluded / conditional |
|---|---|---|
| 0.1.0-beta.1 | Core, text/mock provider, React Native hook/components, Expo example, review/submit contract, docs and CI | Real speech intentionally unavailable unless explicitly tested |
| 0.2.0 | Working OpenAI Realtime adapter (or documented validated alternative), token broker reference, actual Android audio/permission/teardown tests | iOS support labelled unverified until tested; API usage opt-in |
| 0.3.0 | React Hook Form bridge and tested optional Pipecat/LiveKit adapters individually | No unsupported adapters marketed as working |
| 0.4.0 | Quality, localization, reconnect, extensibility, sample verticals | No claims about language accuracy without evals |
| 1.0.0 | Stable public contract, tested iOS/Android + RN CLI/Expo matrix, security/accessibility/release review | No claim of universal RN version support |
Fast target: beta by day 5–7, actual voice candidate by day 8–12 depending on credentials/device tests. 15-day plan is estimated; no deadline overrides quality. Genuine adoption and ongoing maintenance may require weeks/months. OSS offer is discretionary, not a prerequisite or entitlement.

## 3. User journeys
A. Developer installs core + React Native + mock, defines schema, attaches provider, renders VoiceForm or composes headless hook, tests in example app without service credentials. B. User starts session explicitly; permission granted only when actual microphone needed; denied -> text mode. User speaks or types; provider suggests values; deterministic engine validates; missing/invalid fields are shown; user reviews and edits; confirms explicit final submission; host backend independently validates and handles success/failure. C. Session goes offline/interrupted -> preserve reviewed in-memory state, stop audio, display status, fall back to text/manual; explicit resume creates fresh generation, late provider events ignored. D. User cancels -> stop audio and token/session; clear in-memory data according to host policy; no form submission.

## 4. Functional requirements and acceptance
Priority P0 beta, P1 live release, P2 later. Each row is independently testable. IDs reused in tests and release evidence.

| ID | Priority | Requirement | Acceptance |
|---|---|---|---|
| FR-01 | P0 | Define versioned declarative schema: unique field IDs, string/email/phone/number/integer/boolean/date/enum; label, description, required, constraints, sensitive flag, optional default. | Duplicate/unsafe keys, unsupported type, bad constraints, invalid default rejected before session. |
| FR-02 | P0 | JSON-safe bounded schema validation: no arbitrary executable validators in provider-visible schema. Local custom validators optional through trusted host code only. | Reject prototype pollution keys and oversized/deep payloads; no eval. |
| FR-03 | P0 | Per-field status empty/proposed/invalid/confirmed, source manual/provider/default, field version, typed value and safe validation code. | Invalid values never count toward completion; false and 0 are valid when schema permits. |
| FR-04 | P0 | Deterministic field order and required/missing list; optional fields can be skipped. | Identical inputs yield identical results; completion only when required fields valid and no unreviewed changes. |
| FR-05 | P0 | Provider suggests structured changes with unique request/event IDs and base revision; strict runtime validation; unknown fields rejected. | Duplicate/stale events cannot overwrite latest edit; concurrent edit invalidates pending proposals. |
| FR-06 | P0 | Manual input/edit/remove/reject proposal/confirm; host defines locale-specific parsing; ambiguity prompts clarification, never guesses IDs, dates or names. | Corrected value persists after stale provider event, review clears on mutation. |
| FR-07 | P0 | Explicit review screen with summary of required/optional fields and issues; values from provider remain unconfirmed until user confirms. | Review confirmation records exact revision; changing a value invalidates approval. |
| FR-08 | P0 | Host-only final submit callback with typed data and idempotency key; no model tool can invoke it. | Incomplete/stale review blocked; duplicate taps do not submit twice; retry after failure uses same key until edit. |
| FR-09 | P0 | Session lifecycle idle/starting/active/paused/reconnecting/ending/ended/error; orthogonal review and submission states. | Invalid transitions ignored or typed error; cancel/unmount aborts pending work and releases resources. |
| FR-10 | P0 | Text/manual mode is usable without mic or provider network; scriptable deterministic mock emits same contract as live adapter. | No credentials/network required for demo and default tests. |
| FR-11 | P0 | Hook exposes immutable snapshot, actions, status, errors; UI is optional/customizable; no global singleton. | Two concurrent form instances isolated; unsubscribe on unmount; keyboard support and screen reader labels. |
| FR-12 | P0 | Structured error codes, recoverable flag, sanitized diagnostics and retry affordances. | No raw transcripts, tokens or stack traces in UI/telemetry. |
| FR-13 | P1 | Actual push-to-talk or explicit start/stop voice flow; permission requested on action; show mic status. | Android mic granted/denied/revoked, interruptions, stop and app background verified on physical device. |
| FR-14 | P1 | Streaming transcripts and tool proposal mapping are provider-specific; partials display only, never commit; final structured proposals validated. | Duplicate/out-of-order/malformed tool responses tested using fixtures, no direct submission. |
| FR-15 | P1 | Owner backend authenticates users and issues short-lived provider credentials or negotiates SDP; no standard key on client. | Reject unauthorized, expired, excessive and malformed requests; never log secret; HTTPS in deployment. |
| FR-16 | P1 | Transient connection loss bounded retries (max 3, exponential backoff+jitter 0.5–5s, configurable cap), explicit pause/resume, cancel interrupts wait. | Offline, 429, 5xx fixtures recover or enter manual fallback; no retries for auth/permission/validation errors. |
| FR-17 | P1 | Provider capabilities declared; adapter supports connect, stop/dispose, subscription, optional media and text; unsupported operation typed. | Contract suite passes before adapter release; unsupported feature not silently faked. |
| FR-18 | P1 | Default no persistence of audio/transcript/form; optional host storage interface only with consent, explicit retention and deletion; sensitive fields local/manual by default. | Logs and provider payload fixture tests verify redaction; secure fields not transmitted by default. |
| FR-19 | P2 | React Hook Form bridge, controlled-mode integration, custom themes and localization dictionaries. | No circular updates; form library peer dep optional; locale fallback. |
| FR-20 | P2 | Additional verified adapters for Pipecat and LiveKit; capabilities and setup docs for each. | Native support and provider-specific auth checked against current official docs; unsupported testing labelled. |
| FR-21 | P2 | Conditional visibility/dependencies via constrained declarative predicates, arrays/repeat fields and cross-field validation. | Hidden values cannot be submitted silently; cyclic references rejected. |
| FR-22 | P2 | Host optional encrypted persistence, language selection and richer voice interruption handling. | Storage deletion, consent and offline tests; no claim of offline speech recognition unless demonstrated. |

## 5. UI / example requirements
Demo screens: home/select sample (onboarding, field report, survey); form screen (progress, manual field controls, voice controls, live status, transcript optional and local, validation); review (editable values, confirmation); explicit success/error screen. Settings: mock vs configured live provider, locale, reset. States: idle, connecting, mic denied, listening, processing, partial suggestion, invalid, offline, retry, submitting, success/cancel. Fonts scale; color never sole state indicator; focus on validation/confirmation; content usable without audio; voice control accessibility label and state. Show demo banner clearly distinguishing scripted simulation versus real voice. Use invented demo data only, no client data.
Example should avoid complex navigation/state frameworks unless evidence warrants. No mandatory Redux in SDK. Host can integrate Redux Toolkit/RTK Query. No database needed for MVP.

## 6. Non-functional requirements
| ID | Target and measurement |
|---|---|
| NFR-01 | TypeScript strict mode and public typed API; no unbounded any, dependency cycles, or provider imports in core. |
| NFR-02 | Core update/validate 30 simple fields under 50 ms p95 on specified test host after warmup (target, not claim); record hardware, Node, iterations and fixtures. UI actual device profiling reports frame drops; remote latency measured separately, not guaranteed. |
| NFR-03 | CI deterministic on clean checkout, frozen lockfile, node LTS pin and exact package manager; Linux and Windows checks; macOS/iOS only when available. |
| NFR-04 | Core and adapters test branch coverage target >=80%, critical submission/permission/cleanup cases 100% scenario coverage; do not mock away assertions for green CI. |
| NFR-05 | Resource disposal idempotent, listeners removed, audio stopped, no pending timers; verify after 20 repeated sessions. |
| NFR-06 | Default zero outbound network in mock/text core; no telemetry by default; no production secret in bundles/docs/tests. |
| NFR-07 | At most 100 fields, 256-char ID/label limits, 4096-char plain string values, 64 KiB schema or proposal payload, 200 bounded event-ID cache; configurable safe lower limits; reject oversize rather than silently truncate values. |
| NFR-08 | WCAG-inspired accessible controls and manual test with Android TalkBack, iOS VoiceOver when available; not an accessibility certification. |
| NFR-09 | Version compatibility matrix: exact tested SDK/RN/React/node/platform/dev build and device OS; unsupported or not-tested explicit. New Architecture is required target, not asserted until test. |
| NFR-10 | No high/critical known exploitable release dependency vulnerabilities without documented resolution or explicit maintainer stop decision; license inventory and third-party notices. |
| NFR-11 | No unauthorized spend, no WSL/Docker/emulator needed; Windows-native Node tooling; EAS iOS build only with user authorization and actual iOS device test before claim. |
| NFR-12 | Documentation reproducible from clean checkout plus external tarball install; public API change log and migration notes. |

## 7. Data, privacy and trust
Data model in Architecture. User voice/transcripts are personal data; model output is untrusted. Default no persistent recording or transcript logging; UI indicates provider processing before mic activation. Credential policy: .env.example placeholders; secrets server-side; short-lived auth values in memory; never EXPO_PUBLIC_ secrets. Redact sensitive field values prior to provider context and logs, never send sensitive raw audio deliberately: explain that spoken sensitive information may nevertheless reach the selected provider while mic is active; stop audio for manual sensitive entry. No offline recognition promise. Host owns retention, deletion and legal obligations. No real PHI, payments, IDs/passwords in sample. Security review includes prompt injection, stale events, malicious field IDs, transport impersonation, abuse and supply chain risks. Never call any arbitrary tool from provider.

## 8. Testing and release acceptance
Core unit: schema, parse, validation, state transitions, race/revision, duplicate events, prototype payload, no-submit invariant, cancellation. Property-based fuzzing for malformed proposals and deterministic ordering. Adapter contract: lifecycle, timeout, typed error, transport fixture replay, no unexpected network; integration tests: token broker mocked provider, auth/rate limit, response shape, no leaked key. React Native tests: screen states, accessibility labels, permission denial, manual edit, review/confirm, duplicate taps, cleanup. Smoke: install packed packages in unrelated app, tsc/Metro, exact tested versions. Physical Android checklist: start/stop, network drop, background, deny/regrant permission, audio release, retry, no unintended submit; actual voice only after explicit opt-in. iOS via macOS or authorized EAS + physical device. Record results (command, exit code, platform, date, fixture/test count); no fabricated passing tests. Release gate: frozen install, build, lint, typecheck, unit/contract tests, package dry-run, docs links, security scans; only report passed checks actually run. Real voice release requires credentialed device evidence. Any deviation needs documented issue and maintainer signoff.

## 9. OSS operations and program application
MIT only for original or appropriately licensed code; keep third-party attribution and never copy employer/client/private source. Public README: problem, installation, 60-second working demo, architecture, limitations, example/screenshots, supported matrix, roadmap, contributing. Add SECURITY.md private disclosure path, CONTRIBUTING.md, Code of Conduct, issue/PR templates, maintainers, changelog, license, roadmap and GitHub Discussions if desired. Use meaningful commits, real tagged releases, genuine issue triage and actual contributor feedback. Track npm downloads only after verified; GitHub stars are not a guaranteed eligibility threshold. Do not fake evidence or manufacture commits/stars. Publish only with explicit authorization; no credentials or personal data. Apply once working public project and genuine maintenance evidence exist; smaller projects can explain ecosystem relevance; do not assume acceptance or approval timing. Official: https://openai.com/form/codex-for-oss/ ; https://developers.openai.com/community/codex-for-oss ; https://developers.openai.com/codex/codex-for-oss-terms .

## 10. Risks and decisions
R1 naming conflict: verify scope/project availability and naming; rename before release if necessary. R2 provider native dependencies: isolate adapters; first prove build on Android then select live provider. R3 costs: mock default, no paid API/build without approval; rate/timeout cap. R4 underspecified SDK versions: resolve current stable compatible Expo/React/RN/Node using official docs, pin and record. R5 model hallucinations: suggestions only, strict validation, confirm revision, independent host validation. R6 adoption: developer outreach, no promise of OSS selection. R7 hardware: sequential CPU-intensive operations, Windows and physical phones. R8 privacy: no persistent data or logs by default, manual sensitive fields, clear provider consent. R9 audio interruption: explicit stop, native lifecycle QA.
