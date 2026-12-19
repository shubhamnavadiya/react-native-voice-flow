# Release Process

## Versioning Strategy (Coordinated Semantic Versioning)

All implemented packages share synchronized versions during the beta series (`0.1.0-beta.1`, `0.1.0-beta.2`, ...):

- `@shubhamnavadiya/voice-flow-core`
- `@shubhamnavadiya/voice-flow-adapter-mock`
- `@shubhamnavadiya/react-native-voice-flow`

Root monorepo (`react-native-voice-flow-monorepo`) and `examples/expo-demo` stay `"private": true` at `0.0.0` and are never published.

### Dist-Tag Policy

- Beta prereleases are published strictly with `--tag beta` (never promoted to `latest`).
- Consumers must install `@beta` or an exact version string (`@0.1.0-beta.1`).
- Stable `1.0.0` promotes `latest` only after multi-platform verification and owner sign-off (Phase 9).

### Semver Rules

- **Beta (`0.1.0-beta.N`):** APIs may evolve based on feedback; breaking changes documented in `CHANGELOG.md`.
- **Patch (`x.y.Z`):** Bug fixes, security patches, docs — no breaking API changes.
- **Minor (`x.Y.0`):** Backward-compatible features or new verified adapters.
- **Major (`X.0.0`):** Breaking public API changes.

## Local Release Preparation (Zero External Side Effects)

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run release:check
pnpm.cmd run release:security
pnpm.cmd run benchmark:core
pnpm.cmd run benchmark:phase2
$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run install:check
$env:EXPO_NO_TELEMETRY="1"; pnpm.cmd --filter voiceflow-expo-demo run export:android
```

Outputs are written to the ignored `release-artifacts/` directory with `manifest.json` and `SHA256SUMS.txt`.

## Official npm Publishing Strategy

1. **First-time publication (`0.1.0-beta.1`) — Manual Auth with 2FA Required:**
   Per official npm documentation, **OIDC Trusted Publishing cannot create a brand-new package on npm** — the package must already exist on `npmjs.com` before configuring Trusted Publisher settings. Therefore, the maintainer must:
   - Claim/verify scope ownership (`ADR-0005`).
   - Confirm `"private": true` is removed only on the exact approved packages for the release commit.
   - Authenticate locally with `npm login` (never paste tokens, OTPs, or passwords into chat or CI).
   - Publish validated tarballs **dependency-first** with `--access public --tag beta`:
     1. `npm publish ./release-artifacts/shubhamnavadiya-voice-flow-core-0.1.0-beta.1.tgz --access public --tag beta`
     2. `npm publish ./release-artifacts/shubhamnavadiya-voice-flow-adapter-mock-0.1.0-beta.1.tgz --access public --tag beta`
     3. `npm publish ./release-artifacts/shubhamnavadiya-react-native-voice-flow-0.1.0-beta.1.tgz --access public --tag beta`
   - Verify each package immediately via `npm view <pkg>@0.1.0-beta.1 version dist-tags --json` and fresh registry consumer install.
2. **Subsequent publications (`0.1.0-beta.2+`) — GitHub Actions OIDC Trusted Publishing:**
   - Configure Trusted Publisher on `npmjs.com` for each existing package matching `shubhamnavadiya/react-native-voice-flow` and `.github/workflows/release.yml` (environment `npm-publish`).
   - Requires Node `>=22.14.0` (workflow uses Node `26`) and npm CLI `>=11.5.1`.
   - Workflow grants `permissions: { id-token: write }` only in `publish-npm` and generates provenance automatically.
   - Never use broad long-lived npm tokens in repository secrets.

## Official References

- <https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/>
- <https://docs.npmjs.com/trusted-publishers/>
- <https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification/>
- <https://docs.npmjs.com/getting-started/using-tags/>

## Exact Trusted Publishing Setup (`0.1.0-beta.2+`, Owner-Only in npmjs.com UI)

For each of the 3 **existing** packages on `npmjs.com`:

- `https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-core/access`
- `https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-adapter-mock/access`
- `https://www.npmjs.com/package/@shubhamnavadiya/react-native-voice-flow/access`

Under **Trusted Publisher → GitHub Actions**, enter:

| Field                | Exact Value               |
| -------------------- | ------------------------- |
| Organization or user | `shubhamnavadiya`         |
| Repository           | `react-native-voice-flow` |
| Workflow filename    | `release.yml`             |
| Environment name     | `npm-publish`             |

Also create GitHub Environment **`npm-publish`** under **Settings → Environments** with **Required reviewers** set to `shubhamnavadiya` and deployment branch restricted to `main`.

> Initial `latest` note: npm automatically sets `latest` on the very first publish of a brand-new package even with `--tag beta`. For `0.1.0-beta.2+`, `--tag beta` updates only `beta`.
