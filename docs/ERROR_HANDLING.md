# Error Handling Guide

## Strategy

- Expected runtime failures in both `@shubhamnavadiya/voice-flow-core` and `ConversationController` return typed `Result<T, E>` values (`ok: true` / `ok: false`).
- Provider session port methods (`connect`, `sendText`, `updateContext`, `startAudio`, `stopAudio`, `dispose`) return rejected promises carrying `ProviderSdkError` (extending `VoiceFlowError`) when operations fail or are unsupported.
- `defineSchema` and `defineMockScenario` fail fast by throwing typed configuration errors for invalid static developer definitions (`parseSchema` / `parseMockScenario` return `Result` for untrusted/dynamic inputs).

## Normalized Provider Error Codes (`PROVIDER_ERROR_CODES`)

| Code                       | Default Recoverable | Retryable on Connect |
| -------------------------- | ------------------- | -------------------- |
| `PROVIDER_UNAVAILABLE`     | `true`              | Yes                  |
| `PROVIDER_NOT_CONNECTED`   | `true`              | Yes                  |
| `CONNECTION_TIMEOUT`       | `true`              | Yes                  |
| `OPERATION_TIMEOUT`        | `true`              | Yes                  |
| `SESSION_DISCONNECTED`     | `true`              | Yes                  |
| `PROVIDER_RATE_LIMITED`    | `true`              | Yes (honors cap)     |
| `UNKNOWN_PROVIDER_ERROR`   | `true`              | No (from unknown)    |
| `UNSUPPORTED_CAPABILITY`   | `false`             | No                   |
| `SESSION_CANCELLED`        | `false`             | No                   |
| `SESSION_DISPOSED`         | `false`             | No                   |
| `INVALID_PROVIDER_EVENT`   | `false`             | No                   |
| `INVALID_PROVIDER_CONTEXT` | `false`             | No                   |
| `PROVIDER_UNAUTHORIZED`    | `false`             | No                   |
| `RETRY_EXHAUSTED`          | `false`             | No                   |
| `RESOURCE_CLEANUP_FAILED`  | `false`             | No                   |

Error messages are sanitized and MUST NOT include raw upstream payloads, tokens, credentials, transcripts, or sensitive field values.
