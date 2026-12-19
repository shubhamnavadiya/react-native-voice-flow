# Security Policy

## Project Status

React Native Voice Flow is in **initial development (Phase 0)**. No packages are currently published to npm, and no live AI voice transport or token broker is implemented yet.

## Supported Versions

| Version                                   | Supported                   |
| ----------------------------------------- | --------------------------- |
| `0.0.0` (Phase 0 foundation, unpublished) | Best-effort fixes on `main` |

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

To report a suspected vulnerability privately:

1. Use **GitHub Private Vulnerability Reporting** (`Security` tab -> `Report a vulnerability`) once enabled on the repository by the maintainer, **or**
2. Contact the maintainer directly via the GitHub profile contact listed in [MAINTAINERS.md](MAINTAINERS.md) (`https://github.com/shubhamnavadiya`).

Include:

- Affected package/file and commit SHA
- Minimal reproduction steps (use synthetic data only — never include real keys, audio, or personal data)
- Potential impact and suggested remediation (if known)

The maintainer aims to acknowledge reports within **5 business days** (best-effort open-source maintenance).

## Security Design Commitments

- No permanent AI provider API keys in React Native / Expo client bundles (`EXPO_PUBLIC_*` must never contain secrets).
- Model output is untrusted and validated strictly before proposing field updates.
- No automatic form submission or arbitrary tool execution by a model.
- Sensitive fields remain manual/local by default and excluded from provider context and logs.
- Default zero persistence and zero telemetry; sanitized error diagnostics only.
- See [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md) for detailed risks and mitigations.
