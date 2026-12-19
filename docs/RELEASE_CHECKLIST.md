# Release Checklist

Complete every item before any public beta (`0.1.0-beta.1`) or stable release. Publishing, tagging, and pushing require **explicit owner approval**.

## Governance & Legal

- [ ] npm scope/package names verified and owned by maintainer (see [ADR-0005](decisions/0005-package-naming-and-distribution.md))
- [ ] Draft MIT `LICENSE` and `THIRD_PARTY_NOTICES.md` reviewed and approved by owner
- [ ] No client code, employer assets, secrets, audio, transcripts, or personal data in git history or package files
- [ ] `README.md`, `CHANGELOG.md`, `COMPATIBILITY.md`, and `SECURITY.md` accurately state scope and limitations (mock != real voice)

## Technical Quality Gates

- [ ] `pnpm install --frozen-lockfile` passes on clean checkout
- [ ] `pnpm run check` exits `0` on Linux and Windows CI
- [ ] `pnpm run test:coverage` meets SRS NFR-04 targets (or documented maintainer exception)
- [ ] `pnpm audit --prod --audit-level=high` reviewed with zero unresolved exploitable issues
- [ ] GitHub Actions pinned to immutable commit SHAs where feasible
- [ ] `pnpm -r --filter "./packages/*" exec pnpm pack --dry-run` inspected (only `dist/`, `README.md`, `LICENSE`, `package.json`)
- [ ] Packed tarballs installed and typechecked/bundled inside an isolated temp consumer app (Phase 4+)
- [ ] Physical device verification completed and logged for any native/voice claim

## Publication Steps (Owner Only)

- [ ] Remove `"private": true` ONLY on approved, complete packages
- [ ] Verify npm account 2FA / trusted publishing provenance setup
- [ ] Publish dependency-first (`core`, then `adapter-mock`, then `react-native`)
- [ ] Verify installed public registry packages and create signed GitHub tag/release
