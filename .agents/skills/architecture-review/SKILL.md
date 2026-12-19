---
name: architecture-review
description: >-
  Use when reviewing pull requests, package boundaries, ADRs, or proposed API
  changes in React Native Voice Flow to ensure clean architecture, provider
  independence, and user-confirmation invariants.
---

# Architecture Review

## Checklist

1. Verify `packages/core` remains pure TypeScript with no React, React Native, Expo, native, I/O, or AI provider SDK imports. Run `pnpm run check:boundaries`.
2. Confirm dependency inversion: adapters depend on `@shubhamnavadiya/voice-flow-core`, never the reverse.
3. Verify the untrusted-model invariant: provider output can only produce validated field proposals, never invoke host submission or arbitrary tools.
4. Check for global singletons, circular dependencies, or forced state-management libraries.
5. Verify new architectural choices have an ADR in `docs/decisions/` and an entry in `docs/DECISIONS.md`.
6. Confirm no placeholder package is represented as implemented or production-ready.
