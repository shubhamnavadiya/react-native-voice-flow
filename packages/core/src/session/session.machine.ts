import type { SessionState } from '../contracts.js';
import { CORE_ERROR_CODES } from '../errors/error.codes.js';
import { StateTransitionError, err, ok, type Result } from '../errors/sdk-error.js';

export type SessionEvent =
  | 'start'
  | 'connected'
  | 'pause'
  | 'resume'
  | 'reconnect'
  | 'reconnectSucceeded'
  | 'fail'
  | 'end'
  | 'ended'
  | 'cancel'
  | 'reset';

const SESSION_TRANSITION_TABLE: Readonly<
  Record<SessionState, Readonly<Partial<Record<SessionEvent, SessionState>>>>
> = Object.freeze({
  idle: Object.freeze({
    start: 'starting',
    cancel: 'ended',
    end: 'ending',
    reset: 'idle',
  }),
  starting: Object.freeze({
    connected: 'active',
    fail: 'error',
    pause: 'paused',
    cancel: 'ending',
    end: 'ending',
  }),
  active: Object.freeze({
    pause: 'paused',
    reconnect: 'reconnecting',
    fail: 'error',
    cancel: 'ending',
    end: 'ending',
  }),
  paused: Object.freeze({
    resume: 'starting',
    start: 'starting',
    fail: 'error',
    cancel: 'ending',
    end: 'ending',
  }),
  reconnecting: Object.freeze({
    reconnectSucceeded: 'active',
    connected: 'active',
    fail: 'error',
    cancel: 'ending',
    end: 'ending',
  }),
  ending: Object.freeze({
    end: 'ending',
    cancel: 'ending',
    ended: 'ended',
  }),
  ended: Object.freeze({
    end: 'ended',
    cancel: 'ended',
    ended: 'ended',
    reset: 'idle',
  }),
  error: Object.freeze({
    start: 'starting',
    reconnect: 'reconnecting',
    cancel: 'ending',
    end: 'ending',
    reset: 'idle',
  }),
});

export function canTransitionSession(current: SessionState, event: SessionEvent): boolean {
  return SESSION_TRANSITION_TABLE[current][event] !== undefined;
}

export function transitionSession(
  current: SessionState,
  event: SessionEvent,
): Result<SessionState, StateTransitionError> {
  const next = SESSION_TRANSITION_TABLE[current][event];
  if (next === undefined) {
    return err(
      new StateTransitionError(`Invalid session transition from '${current}' via '${event}'.`, {
        detailCode: CORE_ERROR_CODES.INVALID_TRANSITION,
        recoverable: true,
        meta: { from: current, event },
      }),
    );
  }
  return ok(next);
}

export function isSessionTerminal(state: SessionState): boolean {
  return state === 'ending' || state === 'ended';
}
