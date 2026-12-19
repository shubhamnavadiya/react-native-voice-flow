# Installation Guide

Published on npm (`2026-12-20`) under the verified personal scope `@shubhamnavadiya`:

- <https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-core>
- <https://www.npmjs.com/package/@shubhamnavadiya/voice-flow-adapter-mock>
- <https://www.npmjs.com/package/@shubhamnavadiya/react-native-voice-flow>

## Requirements

- **Node.js:** `^22.13.0 || ^24.3.0 || >=26.0.0` (verified on `v26.12.1`)
- **pnpm:** `12.29.0` (Windows PowerShell: use `pnpm.cmd`)
- **React Native SDK Peer Dependencies:**
  - `react`: `^19.3.0` (verified on `19.3.0`)
  - `react-native`: `>=0.88.0 <0.89.0` (verified on `0.88.2`)
  - Expo SDK target: `58.x` (verified with `expo@58.1.4` bundle export)

## Option 1 — Install Public Beta from npm

```sh
# Explicit beta dist-tag (recommended):
npm install @shubhamnavadiya/voice-flow-core@beta @shubhamnavadiya/voice-flow-adapter-mock@beta @shubhamnavadiya/react-native-voice-flow@beta

# Or exact version pin:
npm install @shubhamnavadiya/voice-flow-core@0.1.0-beta.1 @shubhamnavadiya/voice-flow-adapter-mock@0.1.0-beta.1 @shubhamnavadiya/react-native-voice-flow@0.1.0-beta.1
```

> Note: npm automatically assigns `latest` on the very first publish of a brand-new package even when `--tag beta` is specified. Future beta prereleases will update `beta`.

## Option 2 — Local Monorepo Workspace

```powershell
git clone https://github.com/shubhamnavadiya/react-native-voice-flow.git
cd react-native-voice-flow
pnpm.cmd install --frozen-lockfile
pnpm.cmd run release:check
```

## Provider Compatibility Note

Only the deterministic zero-network mock adapter (`@shubhamnavadiya/voice-flow-adapter-mock`) is implemented in `0.1.0-beta.1`. Live voice adapters (OpenAI Realtime, LiveKit, Pipecat) are roadmap items (Phases 5–6).
