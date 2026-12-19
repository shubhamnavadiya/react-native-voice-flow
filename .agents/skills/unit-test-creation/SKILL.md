---
name: unit-test-creation
description: >-
  Use when adding or updating unit, contract, or fixture-based tests for core
  logic, adapters, or package entrypoints.
---

# Unit Test Creation

## Steps

1. Create deterministic synthetic fixtures under `tests/fixtures/` with no personal, client, or production data.
2. Test behavior and invariants (valid cases, boundary values such as `false`/`0`/`null`, invalid/oversized inputs, stale revisions, duplicate events, prototype keys, error codes).
3. Reuse the provider contract suite in `tests/contract/` for every adapter.
4. Keep assertions concrete — never write trivial `expect(true).toBe(true)` tests.
5. Run `pnpm run test:coverage` and record actual counts and measured coverage (never invent numbers).
