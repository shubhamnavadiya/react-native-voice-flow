# Contributing to React Native Voice Flow

Thank you for your interest in contributing. This project is currently in **initial development (Phase 0)**.

## Development Principles

- Work strictly within the repository scope and follow [AGENTS.md](AGENTS.md) and `.agents/rules/`.
- Keep `packages/core` pure TypeScript with no React, React Native, native module, I/O, or provider SDK dependencies.
- Treat all AI/model output as untrusted proposals; never weaken validation or user confirmation invariants.
- Use synthetic fixtures only — never commit API keys, tokens, audio recordings, transcripts, client code, or personal data.
- Keep documentation honest: distinguish target/planned support from verified results.

## Local Workflow (Windows-Native Preferred)

1. Fork and clone the repository.
2. Check Node.js (`22.13+`, `24.3+`, or `26.x`) and `pnpm` (`12.29.0`).
3. Install dependencies:
   ```powershell
   pnpm.cmd install --frozen-lockfile
   ```
4. Create a focused branch (e.g., `feat/core-schema-validation` or `docs/setup-fix`).
5. Make minimal, readable changes and add tests for behavior changes.
6. Run full quality gates:
   ```powershell
   pnpm.cmd run check
   ```
7. Open a pull request using `.github/PULL_REQUEST_TEMPLATE.md` and paste actual command output.

## Commit Style

Use concise Conventional Commits prefixes:

- `feat:` new functionality
- `fix:` bug fix
- `docs:` documentation only
- `test:` tests only
- `chore:` tooling, workspace, or maintenance
- `refactor:` behavior-preserving code change
- `security:` security fix or hardening

## Review Process

All pull requests require maintainer review and passing CI checks on Linux and Windows. Do not commit generated secrets, `.env` files, or unapproved dependency upgrades.
