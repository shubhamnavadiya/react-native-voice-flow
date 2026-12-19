---
name: documentation-generation
description: >-
  Use when updating README, API references, ADRs, compatibility matrices,
  project memory files, or phase evidence reports.
---

# Documentation Generation

## Steps

1. Verify every version, command, exit code, and test result against actual terminal output or official docs before writing it.
2. Keep status labels honest (e.g., `foundation-only`, `mock != real voice`, `not tested on device`).
3. Update `docs/DEVELOPMENT_STATUS.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `CHANGELOG.md`, and `docs/evidence/phase-XX.md` consistently.
4. Verify no fake npm, coverage, download, or adoption badges are added.
5. Run `pnpm run check:repo` and `pnpm run format:check` after edits.
