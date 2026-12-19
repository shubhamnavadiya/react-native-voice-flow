# State Machine Guide

`@shubhamnavadiya/voice-flow-core` maintains **two orthogonal state machines**: session lifecycle and form review/submission readiness.

## Session Lifecycle State Machine

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> starting : start
  idle --> ended : cancel
  idle --> ending : end
  starting --> active : connected
  starting --> paused : pause
  starting --> error : fail
  starting --> ending : end / cancel
  active --> paused : pause
  active --> reconnecting : reconnect
  active --> error : fail
  active --> ending : end / cancel
  paused --> starting : resume / start
  paused --> error : fail
  paused --> ending : end / cancel
  reconnecting --> active : reconnectSucceeded / connected
  reconnecting --> error : fail
  reconnecting --> ending : end / cancel
  error --> starting : start
  error --> reconnecting : reconnect
  error --> ending : end / cancel
  error --> idle : reset
  ending --> ending : end / cancel (idempotent)
  ending --> ended : ended
  ended --> ended : end / cancel / ended (idempotent)
  ended --> idle : reset
```

- `reconnect`, `resume`, and non-idle `reset` increment `generation` so late proposals from obsolete generations are rejected.
- `cancel` sets `cancelled: true`, invalidates review/submission, and blocks further mutations until `reset`.
- `dispose()` transitions to `ended`, sets `disposed: true`, clears listeners, and is idempotent.

## Review & Submission State Machine

```mermaid
stateDiagram-v2
  [*] --> editing
  editing --> review : requestReview
  review --> editing : any field mutation / cancel
  review --> confirmed : confirmReview (0 missing, 0 invalid, 0 pending)
  confirmed --> editing : any field mutation / cancel
  confirmed --> confirmed : prepareSubmission (same revision = same key)
```

Real network submission, retry queues, and provider connection orchestration are intentionally **outside Phase 1**.
