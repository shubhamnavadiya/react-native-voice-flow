# Release Checklist (`v0.1.0-beta.1` Candidate)

Complete every item before any public beta or stable release. Publishing, tagging, and pushing require **explicit owner approval**.

## Governance & Legal

- [x] npm scope/package names verified and **owned** by maintainer (`@shubhamnavadiya`, Option B — `ADR-0005` updated)
- [x] MIT `LICENSE` (Copyright 2026 Shubham Navadiya) and `THIRD_PARTY_NOTICES.md` confirmed by owner
- [x] No client code, employer assets, secrets, audio, transcripts, or personal data in git history or package files (`check:secrets` + `git log` scan + `release:inspect`)
- [x] `README.md`, `CHANGELOG.md`, `COMPATIBILITY.md`, and `SECURITY.md` accurately state scope and limitations (mock != real voice)

## Technical Quality Gates

- [x] `pnpm.cmd install --frozen-lockfile` passes on clean checkout
- [x] `pnpm.cmd run check` exits `0` locally (CI pending owner-approved push)
- [x] `pnpm.cmd run test:coverage` and Jest RN coverage meet SRS NFR-04 targets
- [x] `pnpm.cmd audit --prod --audit-level=high` reviewed (`0` high/critical; `2` moderate transitive `minimatch` findings limited to `examples/expo-demo`, tracked as `B-08`)
- [x] GitHub Actions pinned to verified immutable commit SHAs (`B-06` closed)
- [x] `pnpm.cmd run release:pack` + `release:inspect` verified (only `dist/`, `README.md`, `LICENSE`, `package.json`; zero `workspace:*` leaks; zero `src/`)
- [x] Packed tarballs verified in an isolated temp consumer (`release:smoke`: Node ESM + strict TS `.d.ts`)
- [ ] Physical Android device verification completed and logged (awaiting attached device, `B-04`)
- [ ] Real Expo demo screenshots / recording captured (`docs/assets/README.md`)

## Publication Steps (Owner Only — After Approval)

- [x] Confirm scope ownership and remove `"private": true` ONLY on approved packages
- [x] Authenticate locally with `npm login` (2FA required; first-time publish cannot use OIDC Trusted Publishing)
- [x] Publish validated tarballs dependency-first (`core`, then `adapter-mock`, then `react-native`) with `--access public --tag beta`
- [x] Verify installed public registry packages via fresh temp consumer & `npm view` / `dist-tag ls`
- [ ] Push release commit, create tag `v0.1.0-beta.1`, and publish GitHub **pre-release**
- [ ] Configure npm Trusted Publishing (`release.yml`, environment `npm-publish`) for `0.1.0-beta.2+`
- [x] Update `README.md` and `docs/evidence/phase-04.md` with verified npm URLs and release URL (pending GitHub pre-release UI URL)
