# `@voiceflow-rn/adapter-mock` (Provisional — Phase 0 Foundation)

> Status: **Foundation only (not implemented for production use, not published to npm).**
> This package does **not** perform real speech recognition.

Establishes the package boundary and explicit simulation metadata for the deterministic, zero-network mock provider scheduled for Phase 2. Calling `createFoundationMockProvider().createSession()` throws `VoiceFlowError` with code `VF_NOT_IMPLEMENTED` rather than faking behavior.
