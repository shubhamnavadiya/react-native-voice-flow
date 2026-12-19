# Architecture & engineering specification
Version 1.0 | Proposed contracts; implementation must verify dependencies before claiming functionality

## 1. Design
Clean modular monorepo; functional reducer/state machine in core, dependency inversion at provider interface, platform bindings in RN, composition over inheritance. Host owns form data submission, auth, storage and transport credentials. All model events are proposals, never trusted actions. No database, Kubernetes, NestJS, Redis or Docker required for MVP. Sample token broker is a separate Node TypeScript HTTP app, not compulsory infra.

```mermaid
flowchart TD
  UI["Host RN / Expo app"] --> RN["RN hook + components"]
  UI --> Host["Host submit API"]
  RN --> Core["Core reducer + schema/validation"]
  Core --> Contract["Provider interface"]
  Contract --> Mock["Mock provider / text mode"]
  Contract --> OAI["OpenAI adapter (optional)"]
  Contract --> Later["Pipecat / LiveKit (optional)"]
  OAI --> Broker["Host token broker/auth"]
  Broker --> Provider["Provider service"]
  OAI --> Provider
```
Invariant: provider cannot call Host submit API; RN explicit review action and submit action are separate. Core emits validated data only after review; host independently authorizes/validates.

## 2. Repository
```text
react-native-voice-flow/
  AGENTS.md
  .agents/rules/                 # optional flat .md rules; no executable hooks by default
  docs/
    SRS.md
    ARCHITECTURE.md
    API.md
    COMPATIBILITY.md
    THREAT_MODEL.md
    TEST_PLAN.md
    RELEASE_CHECKLIST.md
    decisions/0001-*.md
    evidence/phase-*.md
  prompts/
    PHASES.md
  packages/
    core/src/{schema,engine,validation,events,ports,errors,index.ts}
    adapter-mock/src/
    react-native/src/{hooks,components,platform}
    adapter-openai/src/          # only after compatibility spike
    adapter-pipecat/src/         # later
    adapter-livekit/src/        # later
    react-hook-form/src/         # later
  examples/expo-demo/
  examples/token-broker/
  tests/{contract,fixtures,smoke}
  scripts/{check-release,benchmark,pack-smoke}
  .github/{workflows,ISSUE_TEMPLATE,PULL_REQUEST_TEMPLATE.md}
  package.json
  pnpm-workspace.yaml
  pnpm-lock.yaml
  tsconfig.base.json
  README.md
  LICENSE
  CONTRIBUTING.md
  CODE_OF_CONDUCT.md
  SECURITY.md
  MAINTAINERS.md
  CHANGELOG.md
  ROADMAP.md
  THIRD_PARTY_NOTICES.md
  .gitignore
  .env.example
```
No empty placeholder packages for unbuilt adapters in published release. Use @shubhamnavadiya/voice-flow-core, /adapter-mock, /react-native etc provisionally. Root private; export maps only supported entrypoints. Core must build JS and .d.ts with verified Node/Metro compatible ESM (CJS only if tested/needed); RN target compile via compatible tooling, peer react/react-native, no bundled React or native dependency auto-install. Separate optional native provider package so mock works without it. Use workspace dependencies, verify publish replaces workspace protocol and files allowlist includes dist, README, LICENSE; test actual tarball installation outside workspace. Package names/scope require npm registry and owner check, no assumption of availability.

## 3. Stack and build decisions
Node active LTS and pnpm pinned via packageManager field; check local node/pnpm then resolve supported versions rather than use user's possibly non-LTS Node 26 blindly. TS strict, Zod for runtime boundary schema (pin major), Vitest core/contract, Jest + React Native Testing Library for RN. Expo stable SDK and compatible React/RN chosen via official compatibility docs/Expo doctor; use Expo supported Metro monorepo config (no speculative resolver hacks). Native adapters use development build; no promise Expo Go works beyond mock. Android SDK/JDK version as selected Expo/RN docs specify; local physical device adb USB; no emulator. Windows PowerShell commands and Node scripts (no Bash-only execution). Example server built with small supported framework or Node HTTP; choose once in ADR, validate JSON request bodies + limits. Changesets or simple manual coordinated semver release workflow, not both. No unnecessary state libraries.
Source checks: https://docs.expo.dev/guides/monorepos/ ; https://docs.expo.dev/build/setup/ ; https://developers.openai.com/api/docs/guides/voice-webrtc ; https://developers.openai.com/api/reference/typescript/resources/realtime/subresources/client_secrets/methods/create ; https://docs.livekit.io/frontends/start/starter-apps/react-native/ ; https://docs.pipecat.ai/ . OpenAI WebRTC browser guidance is not proof of RN support: verify RN native module/Sdp/audio/datachannel + New Architecture on selected versions. LiveKit native starter requires dev build. If OpenAI direct transport fails, log spike and prefer a tested LiveKit or Pipecat bridge; do not create fictitious API methods or claim realtime based only on mocks.

## 4. Public contracts (illustrative normative semantics, names may evolve in beta)
```ts
type Scalar = string | number | boolean | null;
type FieldKind = 'string' | 'email' | 'phone' | 'number' | 'integer' |
  'boolean' | 'date' | 'enum';
type FieldSpec = {
  id: string; kind: FieldKind; label: string; required?: boolean;
  sensitive?: boolean; defaultValue?: Scalar;
  description?: string; options?: readonly string[];
  min?: number; max?: number; minLength?: number; maxLength?: number;
};
type FormSchema = { id: string; version: number; fields: readonly FieldSpec[] };
type FieldState = {
  value: Scalar; status: 'empty' | 'proposed' | 'invalid' | 'confirmed';
  source?: 'manual' | 'provider' | 'default';
  version: number; errors: readonly string[];
};
type SessionState = 'idle' | 'starting' | 'active' | 'paused' |
  'reconnecting' | 'ending' | 'ended' | 'error';
type ProposedPatch = {
  schemaId: string; schemaVersion: number; sessionId: string;
  eventId: string; baseRevision: number;
  changes: readonly { fieldId: string; value: Scalar }[];
};
type ProviderEvent =
  | { type:'proposal'; patch: ProposedPatch }
  | { type:'partialTranscript'; text: string; sessionId: string }
  | { type:'finalTranscript'; text: string; sessionId: string }
  | { type:'status'; state: 'ready'|'disconnected'; sessionId: string }
  | { type:'error'; code: string; recoverable: boolean; sessionId: string };
type ProviderCapabilities = { text: boolean; audio: boolean; partialTranscript: boolean };
interface ProviderSession {
  subscribe(listener: (event: ProviderEvent) => void): () => void;
  connect(ctx: { sessionId: string; schema: FormSchema; locale: string },
    signal: AbortSignal): Promise<void>;
  sendText?(text: string, revision: number, signal: AbortSignal): Promise<void>;
  updateContext?(context: { revision: number; values: Record<string, Scalar> },
    signal: AbortSignal): Promise<void>;
  startAudio?(signal: AbortSignal): Promise<void>;
  stopAudio?(): Promise<void>;
  dispose(): Promise<void>;
}
interface VoiceProvider {
  readonly id: string;
  readonly capabilities: ProviderCapabilities;
  createSession(): ProviderSession;
}
interface Submission {
  schemaId: string; schemaVersion: number; sessionId: string;
  revision: number; idempotencyKey: string;
  values: Readonly<Record<string, Scalar>>;
}
```
Exact generics/inference can evolve: strongly type known schema keys where feasible, otherwise safe record (not pretend arbitrary runtime JSON has compile-time type safety). Local-only trusted validator registry may return structured codes. Reject unknown fields, keys __proto__/constructor/prototype, duplicate IDs, disconnected/wrong generation, malformed/payload limits. Build dictionary using Map or null-prototype object then safe conversion. No provider-sensitive labels/values in context by default; use sanitized schema subset, no sensitive values. Dates ISO calendar YYYY-MM-DD only and check actual calendar validity; phone normalize with explicit locale policy (no guessing); number parsing conservative; enum must match allowed value; null clears optional value; false/0 valid. Email format validation is not identity verification. Use no unsafe arbitrary regex from untrusted schema.

## 5. State and concurrency
Session lifecycle: idle -> starting -> active -> ending -> ended; active -> paused -> starting with fresh session id; active -> reconnecting -> active with fresh generation or error/manual; errors can end/retry; ending terminal until cleanup completes. Form states orthogonal: editing -> review -> confirmed -> submitting -> success OR submit_failed. All changes invalidate review stamp; any mutation during submission prohibited or abort with explicit host policy. Provider proposals baseRevision must equal current revision; duplicate event IDs idempotent; no mutation on stale or invalid structural data; validate field values and surface invalid suggestions (never submit them). Atomic multi-field application for structurally valid changes; increment revision once; reviewed snapshot is deep copy. A confirmed field may only be changed via new proposed state or explicit manual edit, never silent overwrite. Data extraction from partial transcription forbidden.
Session facade routes callbacks through serialized dispatch. Generation/AbortController suppress late events after stop/unmount/reconnect. Bounded event-ID cache, no unlimited event/history payloads. Dispose idempotent and best-effort all resources even if one teardown op fails; never skip mic stop. External host callback only on explicit user submit, exactly one in-flight local attempt, server idempotency required for exactly-once effects; retries same key while unchanged. UI might set successful status only when host Promise resolves. Model can suggest, ask clarification, emit status; no arbitrary function invocation.

## 6. Data flow and security boundaries
1. SDK validates schema/default values locally; displays consent + provider selection.
2. User manually starts mic. Host authorizes session, broker rate limits, negotiates SDP or returns short-lived token; transport no permanent keys. Token never persisted.
3. Provider receives only allowed schema and needed non-sensitive user context (audio itself may contain personal information; show warning), outputs tool proposal limited to existing allowed fields. Provider adapter maps final tool event -> envelope with base revision from turn context.
4. Core validates shape, provenance, schema, revisions, values; suggestions remain pending. User edits and explicitly confirms current review.
5. Host receives submission; independently validates schema/version and identity, authorizes action, idempotency, processes and returns result. SDK emits status and clears sensitive data on dispose unless host opted into reviewed storage.
No arbitrary code execution, hidden tool calling, PII analytics, raw logs, continuous background microphone. Treat all provider content and prompt injections as untrusted. Config allowlist for provider endpoints; production TLS, avoid localhost except documented local development. Host config for max session time (suggest 5 min default, bounded server-side where possible), token lifetime, quotas, cancellations. 429 honor Retry-After within capped policy; no retry infinite. Threat analysis: stolen token => short TTL/auth/access controls; malicious provider => strict schema/review; stale/replay => eventId+revision+generation; client tampering => backend validation; injection => no dangerous tools; dependency vulnerabilities => lockfile/audit/code review; accidental voice capture => explicit mic + background stop; logs => sanitized diagnostics. For health intake demos use synthetic data and never claim HIPAA or regulatory compliance.

## 7. Optional token broker reference API
POST /v1/voice/session (JSON; auth required)
Request: { provider: "openai", schemaId, schemaVersion, locale } (only allowlisted schema/version and provider/model configured server-side). Idempotency optional for session create; token issuance limited per principal. Response: { sessionId, provider, clientSecret, expiresAt, endpoint? } with short-lived secret; Cache-Control: no-store; no logging body. If unified SDP method selected instead: POST /v1/voice/session/sdp Accept application/sdp, validate size, require auth, perform server-controlled provider call, return SDP response; document actual mechanism rather than build both. Never expose API key. No unauthenticated public sample server: local synthetic test auth configurable only for loopback dev, production fail closed. Error envelope { code, message, retryable, requestId }; HTTP 400 invalid, 401/403 auth, 413 oversize, 429 quota, 502/503 provider unavailable; no raw upstream payload. GET /healthz returns status only. Restrict CORS if web used; RN native auth still required. Test credential creation mock, timeout/limits/errors, secret not in logs. Real provider call only approved. Server-level provider sideband/session limits considered if available; model choice server allowlist, session config overrides not treated as security enforcement. 
Host form submission API intentionally outside SDK; sample handler demonstrates idempotency locally, clearly non-production.

## 8. RN API shape
```tsx
const flow = useVoiceForm({ schema, provider, locale:'en-IN',
  onSubmit: async (submission) => hostApi.submit(submission) });
return <VoiceForm controller={flow} />;
```
Hook external-store snapshot + actions start/stop, setField, reject/confirm proposal, review, confirmReview, submit, cancel, switchToManual; maintain stable object identities as needed; no hooks in core. UI exports VoiceForm, VoiceButton, FieldEditor, ReviewSummary, StatusBanner and headless useVoiceForm. Theme override props, labels and accessibility state, locale dictionary, no icons/fonts required. Error fields display code mapped to localized text. Mock interaction uses scriptable responses or typed fixture-based proposals, labelled simulation, never pretend it recognizes speech. Live session adapter requires permission and app lifecycle integration, native libraries peer install guide; background stops microphone, resume explicit. RN CLI test before support claim.

## 9. Tests, evidence and CI
Root scripts define: pnpm lint; pnpm typecheck; pnpm test; pnpm build; pnpm test:contract; pnpm test:pack; pnpm check (all cheap gates); pnpm test:device (manual documented checklist, not fake exit). pnpm install --frozen-lockfile. Phase 0 may introduce scripts in order and mark not yet implemented. GitHub Actions pull_request lint/build/test on Linux and Windows; pin action versions by approved immutable SHA where feasible; minimal permissions contents:read; no secrets in fork PR; lockfile cache only, no untrusted PR target. Build package artifacts once, inspect pnpm pack tarballs and independent smoke project (Metro build when platform available); secure release manual approval, trusted publish provenance if supported, least privileged ephemeral token. Release workflow not auto-triggered from arbitrary PR; user authorizes push/npm publication and paid builds. Matrix exact versions and device evidence in docs/COMPATIBILITY.md.
Evidence record: phase, git SHA, commands, exit codes, test counts, device/OS, mock/live, limitations, blocked checks, unresolved issues and next steps. Do not infer successful tests from generated code. Benchmark deterministic JS runner, report environment/p95. Threat model and fuzz tests verify prototype attacks, invalid types, prompt injection to submit, races, duplicate callbacks, permissions, late events. Test coverage artifact may be generated; no secret or PII logs.

## 10. ADRs and compatibility
0001 provider-independent core; 0002 schema validation and review invariant; 0003 versions/expo compatibility; 0004 adapter transport spike and cost; 0005 publish packaging; 0006 privacy and broker auth. Record options, decision, consequences, date, exact tested versions and rollback. Compatibility table states tested/pass, failed, not tested; list Android physical device, iOS physical device, Expo development build, RN CLI New Architecture, mock-only Expo Go if verified, node/pnpm packages. No route to iOS local build on Windows; use authorized macOS/EAS and actual iOS device only.
