---
description: Strict TypeScript standards, module conventions, and public API export rules.
---

# TypeScript Standards Rule

- Extend `tsconfig.base.json` in every package; keep `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, and `erasableSyntaxOnly` enabled.
- Use explicit exported types and `interface` for object shapes; avoid `enum` and parameter properties.
- Forbid `any`, unjustified type assertions (`as`), `@ts-ignore`, `eval`, and `new Function`.
- Use `.js` extensions on relative imports for `NodeNext` ESM resolution.
- Avoid deep imports from `react-native/Libraries/*` (disallowed in React Native 0.88 strict TypeScript API).
- Validate untrusted external data at runtime using Zod or explicit type guards.
- Emit `.d.ts` declarations and source maps in every package build.
