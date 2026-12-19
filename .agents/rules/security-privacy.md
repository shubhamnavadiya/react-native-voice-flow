---
description: Security, privacy, credential hygiene, and untrusted model output rules.
---

# Security and Privacy Rule

- Never commit API keys, tokens, credentials, audio recordings, transcripts, client code, or personal data.
- Commit only `.env.example` with obvious placeholders; never place permanent secrets in `EXPO_PUBLIC_*` variables.
- Treat all AI/provider responses as untrusted input: validate strict envelope, schema ID/version, session ID, event ID uniqueness, base revision, value types, and size limits (SRS NFR-07).
- Reject prototype pollution keys (`__proto__`, `constructor`, `prototype`).
- Require explicit user review and confirmation of the current revision before final host submission.
- Keep sensitive fields manual/local by default; exclude them from provider context and logs.
- Default to zero persistence and zero telemetry; sanitize error messages and diagnostics.
- Run `pnpm run check:secrets` before completing any phase.
