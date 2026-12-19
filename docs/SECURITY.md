# Security Guide (Core Engine — Phase 1)

This document summarizes the security controls implemented inside `@shubhamnavadiya/voice-flow-core` and the boundaries that remain the host application's responsibility. See [THREAT_MODEL.md](THREAT_MODEL.md) for the full threat matrix.

## Implemented Mitigations in `@shubhamnavadiya/voice-flow-core`

- **Prototype pollution defense**: Explicit rejection of `__proto__`, `constructor`, and `prototype`; null-prototype frozen records (`toSafeFrozenRecord`); `Object.defineProperty` assignment.
- **No dynamic code execution**: Zero `eval`, `new Function`, or untrusted regex compilation.
- **Boundary safety checks (`checkJsonSafety`)**: Rejects circular objects, non-plain objects, functions, `bigint`, `symbol`, `NaN`, `Infinity`, deep nesting, and payloads over `64 KiB` without calling `JSON.stringify`.
- **Untrusted proposal enforcement**: Strict Zod objects, exact `schemaId`/`schemaVersion`/`sessionId`/`generation`/`baseRevision`, duplicate `eventId` FIFO cache (200), duplicate field rejection, atomic rejection on unknown fields.
- **Sensitive field protection**: Provider proposals targeting `sensitive: true` fields are blocked by default (`PROPOSAL_SENSITIVE_FIELD_BLOCKED`).
- **No auto-submit**: Review confirmation and submission preparation are strictly separate; providers have no submit path.
- **Sanitized diagnostics**: Structured `FieldError` / `SdkError` omit raw sensitive values, credentials, and stack traces. Custom validator exceptions are caught and masked as `CUSTOM_VALIDATOR_FAILED`.
- **Zero network / zero telemetry**: Core makes no outbound network requests and holds no credentials.

## Boundaries Outside Core (Host Responsibilities)

- Authenticating users and remote AI providers (token broker in Phase 5).
- Independently validating submitted form data, authorization, and server-side idempotency.
- Consent prompts, microphone permissions, data retention, and deletion policies.
- Avoiding permanent secrets in React Native client bundles (`EXPO_PUBLIC_*`).
