# Public API Reference (Phase 0 Foundation)

> All packages are currently `0.0.0`, `"private": true`, and marked `status: 'foundation-only'`.
> APIs will expand significantly in Phase 1 (core engine), Phase 2 (mock provider), and Phase 3 (RN SDK).

## `@voiceflow-rn/core`

### Runtime Exports

- `CORE_PACKAGE_INFO`: Frozen metadata (`{ name: '@voiceflow-rn/core', version: '0.0.0', contractVersion: 1, status: 'foundation-only' }`).
- `PACKAGE_METADATA_SCHEMA`: Strict Zod schema validating package metadata (rejects unknown keys).
- `CORE_LIMITS`: Frozen default limits aligned with SRS NFR-07:
  - `MAX_FIELDS = 100`
  - `MAX_ID_LENGTH = 256`
  - `MAX_LABEL_LENGTH = 256`
  - `MAX_STRING_VALUE_LENGTH = 4096`
  - `MAX_PAYLOAD_BYTES = 65536`
  - `MAX_EVENT_ID_CACHE = 200`
- `FORBIDDEN_KEYS`: `['__proto__', 'constructor', 'prototype']` (frozen).
- `isForbiddenKey(key: string): boolean`: Returns `true` if `key` is reserved for prototype pollution protection.
- `VOICE_FLOW_ERROR_CODES`: Named error code map (`VF_INVALID_SCHEMA`, `VF_INVALID_PROPOSAL`, `VF_LIMIT_EXCEEDED`, `VF_STALE_REVISION`, `VF_INVALID_TRANSITION`, `VF_SUBMISSION_BLOCKED`, `VF_PROVIDER_ERROR`, `VF_UNSUPPORTED_CAPABILITY`, `VF_NOT_IMPLEMENTED`).
- `VoiceFlowError`: `new VoiceFlowError(code, message, { recoverable?, cause? })`. Messages must remain sanitized.

### Type Exports

`Scalar`, `FieldKind`, `FieldSpec`, `FormSchema`, `FieldStatus`, `FieldSource`, `FieldState`, `SessionState`, `ReviewState`, `FieldChange`, `ProposedPatch`, `ProviderEvent`, `ProviderCapabilities`, `ProviderConnectContext`, `ProviderContextUpdate`, `ProviderSession`, `VoiceProvider`, `Submission`, `PackageMetadata`, `VoiceFlowErrorCode`, `VoiceFlowErrorOptions`.

## `@voiceflow-rn/adapter-mock`

- `ADAPTER_MOCK_CAPABILITIES`: `{ text: true, audio: false, partialTranscript: false }` (frozen).
- `ADAPTER_MOCK_INFO`: Frozen metadata explicitly marking `isSimulated: true` and `supportsSpeechRecognition: false`.
- `createFoundationMockProvider(): VoiceProvider`: Phase 0 boundary stub; calling `createSession()` throws `VoiceFlowError(VF_NOT_IMPLEMENTED)`.

## `@voiceflow-rn/react-native`

- `REACT_NATIVE_PACKAGE_INFO`: Frozen metadata recording target compatibility (`expoSdk: '58.x'`, `reactNative: '0.88.x'`, `react: '19.3.x'`, `newArchitecture: 'target-unverified'`, `testedOnDevice: false`).
- Type exports: `ReactNativePackageInfo`, `VoiceFormOptions`, `VoiceFormStatusSnapshot`.
