---
description: Testing standards, deterministic fixtures, coverage honesty, and verification rules.
---

# Testing Rule

- Use Vitest for pure TypeScript packages and provider contract tests; use Jest + React Native Testing Library (v14 async APIs) once RN packages are added in Phase 3.
- Use synthetic fixtures only; never use real user, client, or production data.
- Never write meaningless tests that only assert `true`, and never skip/weaken tests just to pass CI.
- Record coverage targets separately from actual measured coverage.
- Label mock/simulated tests clearly — mock passing != real voice working.
- Document manual device checks that were not executed rather than claiming pass.
- Report exact commands executed, exit codes, and test counts in phase evidence files.
