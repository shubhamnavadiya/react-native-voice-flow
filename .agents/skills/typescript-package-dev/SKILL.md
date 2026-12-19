---
name: typescript-package-dev
description: >-
  Use when creating or modifying TypeScript library packages inside packages/
  to ensure strict typing, clean ESM exports, declarations, and minimal dependencies.
---

# TypeScript Package Development

## Steps

1. Extend `../../tsconfig.base.json` in both `tsconfig.json` (`noEmit: true`) and `tsconfig.build.json` (`rootDir: "./src"`, `outDir: "./dist"`).
2. Define explicit `exports`, `types`, `main`, `module`, `files`, and `"sideEffects": false` in `package.json`.
3. Use `.js` extensions on relative imports for `NodeNext` ESM resolution.
4. Keep exports explicit from `src/index.ts`; avoid barrel wildcards (`export *`).
5. Validate runtime boundaries with Zod or strict type guards; use `VoiceFlowError` with sanitized messages.
6. Run `pnpm run lint`, `pnpm run typecheck`, `pnpm run test`, and `pnpm run build` to verify declarations and outputs.
