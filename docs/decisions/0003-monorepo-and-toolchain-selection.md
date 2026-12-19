# ADR-0003: Monorepo and Toolchain Selection

- **Status:** Accepted
- **Date:** 2026-12-19
- **Owner:** Shubham Navadiya

## Context

The SDK spans multiple related packages (`core`, `adapter-mock`, `react-native`, and future isolated adapters) plus an eventual Expo demo app. Development runs on a Windows-native 8 GB RAM laptop without WSL, Docker, or Android emulator. We must pin mutually compatible, current stable versions verified against official documentation and the npm registry.

## Considered Alternatives

1. **Multi-repo architecture** — rejected (slows coordinated contract iteration and CI verification).
2. **npm/Yarn workspaces with Turborepo/Nx** — rejected for Phase 0 (unnecessary tooling/daemon overhead on 8 GB RAM).
3. **TypeScript `7.1.2` (latest tag on npm)** — rejected because `typescript-eslint@8.76.0` requires `typescript >=4.8.4 <6.1.0`, and `expo-template-blank-typescript@58.0.40` targets `~6.0.3`.
4. **pnpm workspaces + `tsc` + Vitest + ESLint 10 + Prettier 3** — selected.

## Decision

Use a private `pnpm` workspace monorepo (`packageManager: pnpm@12.29.0`) with exact dependency pinning (`save-exact=true`):

- Node.js LTS: `^22.13.0 || ^24.3.0 || >=26.0.0` (verified local: `v26.12.1` Active LTS "Lithium")
- TypeScript: `6.0.3` (strict config with `erasableSyntaxOnly: true` and `NodeNext` ESM)
- Zod: `4.6.7`
- Vitest + `@vitest/coverage-v8`: `5.1.2`
- ESLint: `10.17.0` (flat config), `@eslint/js`: `10.0.1`, `typescript-eslint`: `8.76.0`, `eslint-config-prettier`: `10.2.0`, `globals`: `17.15.0`
- Prettier: `3.10.3`
- Target Phase 3 mobile stack (deferred from Phase 0 installs to preserve 8 GB RAM): Expo SDK `58.1.4`, React Native `0.88.2` (strict TS API enabled), React `19.3.0`, `@testing-library/react-native` `14.1.1`, `jest-expo` `~58.0.17`, `jest` `^30.5.2`.

Exclude `examples/expo-demo` from `pnpm-workspace.yaml` until Phase 3.

## Reasoning

- Avoids peer dependency conflicts (`typescript-eslint` vs TS 7).
- Uses native `tsc` file-for-file ESM + `.d.ts` output, which stays reliable for React Native/Metro without extra bundler abstractions.
- Matches the locally installed `pnpm@12.29.0` without requiring unapproved global upgrades.
- Keeps Phase 0 installs lightweight for 8 GB RAM hardware.

## Consequences

- Windows PowerShell users with restrictive ExecutionPolicy must invoke `pnpm.cmd` and `npm.cmd`.
- Upgrading to TypeScript 7 must wait until `typescript-eslint` and Expo support it cleanly.

## Risks

- Expo SDK 59 beta is expected to move to React Native 0.89 in early 2027; compatibility will be re-verified explicitly in Phase 3 before any upgrade.

## Verification Status

- Registry metadata and peer dependencies checked on 2026-12-19.
- Install, lint, typecheck, build, and test verification recorded in `docs/evidence/phase-00.md`.
