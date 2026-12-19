# ADR-0004: Security and Privacy Principles

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

Voice-assisted forms handle potentially sensitive user data (names, emails, phones, audio) and connect to third-party AI providers. Mobile apps are untrusted public clients that cannot safely hold permanent API keys.

## Considered Alternatives

1. **Allow optional direct API key configuration in RN app** — rejected (keys are trivially extracted from JS bundles and network traffic).
2. **Persist transcripts/audio locally by default for debugging** — rejected (increases privacy/breach exposure).
3. **Security-by-design defaults: server-issued short-lived credentials, manual sensitive fields, zero default persistence/telemetry** — selected.

## Decision

1. Never embed permanent AI provider API keys in mobile apps or `EXPO_PUBLIC_*` variables. Live providers (Phase 5+) must use a host-owned token broker issuing short-lived credentials or negotiating SDP server-side.
2. Keep sensitive fields manual/local by default; exclude them from provider context and logs.
3. Require explicit user action to activate the microphone and stop capture immediately on background, cancel, error, or unmount.
4. Default to zero persistence and zero telemetry; sanitize all `VoiceFlowError` messages and diagnostics.
5. Commit only `.env.example` placeholders; enforce `.gitignore` rules and `scripts/check-secrets.mjs`.
6. Use synthetic fixtures only across all tests and documentation.
7. Run GitHub Actions with least-privilege `permissions: contents: read`, frozen lockfiles, and no secrets in PR workflows.

## Reasoning

- Minimizes credential blast radius, accidental PII retention, and unauthorized recording.
- Makes open-source adoption safer by providing secure defaults out of the box.

## Consequences

- Teams adopting live voice in Phase 5+ must deploy a lightweight backend endpoint (reference Node TS token broker planned in Phase 5).
- Debugging uses sanitized error codes instead of raw transcripts.

## Risks

- Users speaking sensitive data aloud while a live microphone is active may transmit that audio to the chosen provider — mitigated by explicit pre-activation warnings and manual-only fallback.

## Verification Status

- Phase 0 baseline enforced via `.gitignore`, `.env.example`, `scripts/check-secrets.mjs`, `.github/workflows/ci.yml`, and `docs/THREAT_MODEL.md`.
