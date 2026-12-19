---
name: security-review
description: >-
  Use when auditing code, dependencies, workflows, or token broker logic for
  credential leaks, prompt injection, invalid model output, privacy issues, or
  supply-chain risks.
---

# Security Review

## Steps

1. Run `pnpm run check:secrets` and confirm only `.env.example` placeholders exist (no `.env`, keys, audio, or transcripts).
2. Review `docs/THREAT_MODEL.md` against the change set.
3. Verify untrusted inputs (schemas, provider events, HTTP bodies) enforce strict validation, size limits (SRS NFR-07), and prototype-key rejection.
4. Verify sensitive fields remain manual/local by default and are redacted from provider context and logs.
5. Verify no automatic form submission, arbitrary tool calls, or permanent secrets in `EXPO_PUBLIC_*`.
6. Check GitHub Actions workflows for least-privilege `permissions: read`, frozen lockfile, and zero secret exposure in PR jobs.
7. Run `pnpm audit --prod --audit-level=high` and record any findings or blockers honestly.
