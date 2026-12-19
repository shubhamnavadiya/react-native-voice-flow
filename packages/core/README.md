# `@voiceflow-rn/core` (Provisional — Phase 0 Foundation)

> Status: **Foundation only (not implemented for production use, not published to npm).**
> Package scope `@voiceflow-rn` is provisional and must be verified before any public release.

Pure TypeScript core package for React Native Voice Flow. Zero dependencies on React, React Native, native modules, I/O, or AI provider SDKs.

## Phase 0 Contents

- Public TypeScript contracts aligned with [docs/ARCHITECTURE.md](../../docs/ARCHITECTURE.md)
- Named `VoiceFlowError` base class and error codes
- Safety limits aligned with SRS NFR-07 (`CORE_LIMITS`, `FORBIDDEN_KEYS`, `isForbiddenKey`)
- Verified `zod` runtime boundary integration (`PACKAGE_METADATA_SCHEMA`, `CORE_PACKAGE_INFO`)

## Planned (Phase 1)

- Full declarative form schema & constraint validation
- Pure deterministic reducer and session state machine
- Proposal envelope validation, revision/event deduplication, and explicit review/submit invariants
