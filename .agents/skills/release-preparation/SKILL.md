---
name: release-preparation
description: >-
  Use when preparing a beta or stable release candidate, reviewing package
  contents, checking licenses, or preparing maintainer approval instructions.
---

# Release Preparation

## Steps

1. Walk through every item in `docs/RELEASE_CHECKLIST.md`.
2. Verify npm scope/package name ownership and remove `"private": true` ONLY for approved, complete packages.
3. Verify `THIRD_PARTY_NOTICES.md`, `LICENSE`, `CHANGELOG.md`, and exact versions match.
4. Run `pnpm install --frozen-lockfile`, `pnpm run check`, and `pnpm -r --filter "./packages/*" exec pnpm pack --dry-run`.
5. Test installing packed tarballs into an isolated consumer directory (Phase 4+).
6. Prepare release notes, suggested git tag, and publish commands for **explicit human owner review**.
7. Never run `git push`, `git tag`, GitHub release creation, or `npm publish` without explicit approval.
