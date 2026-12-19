# Retry & Timeout Policy Guide

## Default Retry Policy (`DEFAULT_RETRY_POLICY`)

- `maxRetries`: `3` (maximum 3 retries after initial attempt; clamped hard ceiling `5`)
- `initialDelayMs`: `500`
- `maxDelayMs`: `5000`
- `jitterRatio`: `0.2` (symmetric jitter computed via injectable `RandomPort`)
- `retryAfterMs`: Honored when provided by a rate-limited error, clamped to `maxDelayMs`

Retries apply **only** to recoverable connection attempts. Non-retryable errors (`PROVIDER_UNAUTHORIZED`, `UNSUPPORTED_CAPABILITY`, `INVALID_PROVIDER_EVENT`, `INVALID_PROVIDER_CONTEXT`, `SESSION_CANCELLED`, `SESSION_DISPOSED`, `RETRY_EXHAUSTED`, `RESOURCE_CLEANUP_FAILED`) stop immediately.

Non-idempotent `sendText` operations are **never** automatically replayed after failure or timeout.

## Default Timeout Policy (`DEFAULT_TIMEOUT_POLICY`)

- `connectTimeoutMs`: `15_000` ms
- `textOperationTimeoutMs`: `30_000` ms
- `contextUpdateTimeoutMs`: `10_000` ms
- `disposeTimeoutMs`: `5_000` ms
- `maxSessionDurationMs`: `300_000` ms (5 minutes)

These are configurable SDK defaults — not guarantees of external service latency. Every timer is cleared via `clearTimeout` on settlement, abort, or disposal, and late rejections from abandoned promises are handled safely.
