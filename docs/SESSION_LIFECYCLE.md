# Session Lifecycle Guide

The conversation controller integrates asynchronous provider calls with the pure Phase 1 session state machine (`idle`, `starting`, `active`, `paused`, `reconnecting`, `ending`, `ended`, `error`).

## Transition Behavior

- **`start()`**: Transitions `idle` -> `starting` (resets first if `ended`). Guards duplicate concurrent starts via `startInFlight`. On connect success, enters `active` and starts `maxSessionDurationMs` timer.
- **`pause()`**: Invalidates `activeRunId`, aborts pending work, releases the provider session, preserves form data, enters `paused`.
- **`resume()`**: Transitions `paused` -> `starting` with incremented `generation` and reconnects with fresh context.
- **Recoverable `disconnected`**: Transitions `active` -> `reconnecting` (new `generation`), releases old session, runs bounded `connectWithRetries(true)`.
- **`stop()`**: Invalidates `activeRunId`, clears timers/transcripts, disposes provider session, transitions to `ended`.
- **`switchToManual()`**: Sets `mode: 'manual'`, invalidates `activeRunId`, disconnects provider, preserves valid form state so user can review and submit manually.
- **`dispose()`**: Idempotent. Sets `disposed: true`, unsubscribes engine and provider listeners, clears timers/transcripts/subscribers, disposes provider session with `disposeTimeoutMs`, and reports `RESOURCE_CLEANUP_FAILED` without skipping remaining cleanup.
