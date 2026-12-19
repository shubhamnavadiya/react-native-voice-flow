import type { AbortSignalLike } from '../contracts.js';
import {
  PROVIDER_ERROR_CODES,
  ProviderSdkError,
  type ProviderErrorCode,
} from '../providers/provider.errors.js';
import {
  createManualAbortController,
  type RandomPort,
  type RetryPolicy,
  type SchedulerPort,
  type TimeoutPolicy,
  type TimerHandle,
} from '../providers/provider.types.js';

export const DEFAULT_RETRY_POLICY: RetryPolicy = Object.freeze({
  maxRetries: 3,
  initialDelayMs: 500,
  maxDelayMs: 5000,
  jitterRatio: 0.2,
});

export const DEFAULT_TIMEOUT_POLICY: TimeoutPolicy = Object.freeze({
  connectTimeoutMs: 15_000,
  textOperationTimeoutMs: 30_000,
  contextUpdateTimeoutMs: 10_000,
  disposeTimeoutMs: 5_000,
  maxSessionDurationMs: 300_000,
});

interface TimerGlobals {
  setTimeout(callback: () => void, ms: number): TimerHandle;
  clearTimeout(handle: TimerHandle): void;
}

function getTimerGlobals(): TimerGlobals {
  const g = globalThis as unknown as Partial<TimerGlobals>;
  if (typeof g.setTimeout !== 'function' || typeof g.clearTimeout !== 'function') {
    throw new ProviderSdkError(
      PROVIDER_ERROR_CODES.UNKNOWN_PROVIDER_ERROR,
      'Runtime does not expose setTimeout/clearTimeout. Inject a custom SchedulerPort.',
      { recoverable: false, operation: 'createDefaultScheduler' },
    );
  }
  return g as TimerGlobals;
}

/**
 * Default portable scheduler using runtime timers.
 * Tests should inject a deterministic fake scheduler rather than sleeping.
 */
export function createDefaultScheduler(): SchedulerPort {
  const timers = getTimerGlobals();
  return {
    setTimeout(callback: () => void, delayMs: number): TimerHandle {
      return timers.setTimeout(callback, Math.max(0, delayMs));
    },
    clearTimeout(handle: TimerHandle): void {
      timers.clearTimeout(handle);
    },
    now(): number {
      return Date.now();
    },
  };
}

export const DEFAULT_RANDOM_PORT: RandomPort = Object.freeze({
  next(): number {
    return Math.random();
  },
});

export function resolveRetryPolicy(overrides?: Partial<RetryPolicy>): RetryPolicy {
  if (!overrides) return DEFAULT_RETRY_POLICY;
  const maxRetries =
    overrides.maxRetries !== undefined &&
    Number.isInteger(overrides.maxRetries) &&
    overrides.maxRetries >= 0
      ? Math.min(overrides.maxRetries, 5)
      : DEFAULT_RETRY_POLICY.maxRetries;
  const initialDelayMs =
    overrides.initialDelayMs !== undefined &&
    Number.isFinite(overrides.initialDelayMs) &&
    overrides.initialDelayMs >= 0
      ? Math.min(overrides.initialDelayMs, 30_000)
      : DEFAULT_RETRY_POLICY.initialDelayMs;
  const maxDelayMs =
    overrides.maxDelayMs !== undefined &&
    Number.isFinite(overrides.maxDelayMs) &&
    overrides.maxDelayMs >= initialDelayMs
      ? Math.min(overrides.maxDelayMs, 60_000)
      : Math.max(initialDelayMs, DEFAULT_RETRY_POLICY.maxDelayMs);
  const jitterRatio =
    overrides.jitterRatio !== undefined &&
    Number.isFinite(overrides.jitterRatio) &&
    overrides.jitterRatio >= 0
      ? Math.min(overrides.jitterRatio, 1)
      : DEFAULT_RETRY_POLICY.jitterRatio;

  return Object.freeze({ maxRetries, initialDelayMs, maxDelayMs, jitterRatio });
}

export function resolveTimeoutPolicy(overrides?: Partial<TimeoutPolicy>): TimeoutPolicy {
  if (!overrides) return DEFAULT_TIMEOUT_POLICY;
  const positive = (value: number | undefined, fallback: number, cap: number): number => {
    if (value === undefined || !Number.isFinite(value) || value < 1) {
      return fallback;
    }
    return Math.min(Math.round(value), cap);
  };
  return Object.freeze({
    connectTimeoutMs: positive(
      overrides.connectTimeoutMs,
      DEFAULT_TIMEOUT_POLICY.connectTimeoutMs,
      120_000,
    ),
    textOperationTimeoutMs: positive(
      overrides.textOperationTimeoutMs,
      DEFAULT_TIMEOUT_POLICY.textOperationTimeoutMs,
      120_000,
    ),
    contextUpdateTimeoutMs: positive(
      overrides.contextUpdateTimeoutMs,
      DEFAULT_TIMEOUT_POLICY.contextUpdateTimeoutMs,
      60_000,
    ),
    disposeTimeoutMs: positive(
      overrides.disposeTimeoutMs,
      DEFAULT_TIMEOUT_POLICY.disposeTimeoutMs,
      30_000,
    ),
    maxSessionDurationMs: positive(
      overrides.maxSessionDurationMs,
      DEFAULT_TIMEOUT_POLICY.maxSessionDurationMs,
      3_600_000,
    ),
  });
}

/**
 * Computes bounded exponential backoff delay with symmetric jitter.
 * Respects provider retryAfterMs when supplied, clamped to policy maxDelayMs.
 */
export function computeRetryDelayMs(
  retryAttemptIndex: number,
  policy: RetryPolicy,
  random: RandomPort = DEFAULT_RANDOM_PORT,
  retryAfterMs?: number,
): number {
  if (retryAfterMs !== undefined && Number.isFinite(retryAfterMs) && retryAfterMs >= 0) {
    return Math.min(Math.round(retryAfterMs), policy.maxDelayMs);
  }
  const exp = Math.min(
    policy.initialDelayMs * 2 ** Math.max(0, retryAttemptIndex),
    policy.maxDelayMs,
  );
  const sample = Math.max(0, Math.min(1, random.next()));
  const jitterOffset = (sample * 2 - 1) * policy.jitterRatio * exp;
  return Math.max(0, Math.min(policy.maxDelayMs, Math.round(exp + jitterOffset)));
}

/**
 * Cancellable delay returning false if aborted before expiry, true otherwise.
 */
export function waitWithAbort(
  delayMs: number,
  scheduler: SchedulerPort,
  signal: AbortSignalLike,
): Promise<boolean> {
  if (signal.aborted) {
    return Promise.resolve(false);
  }
  if (delayMs <= 0) {
    return Promise.resolve(true);
  }
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const handle = scheduler.setTimeout(() => {
      if (settled) return;
      settled = true;
      signal.removeEventListener('abort', onAbort);
      resolve(true);
    }, delayMs);

    const onAbort = () => {
      if (settled) return;
      settled = true;
      scheduler.clearTimeout(handle);
      resolve(false);
    };

    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Runs an async provider operation with a bounded timeout and parent cancellation signal.
 * Clears timers in all outcomes and swallows late rejections from timed-out operations.
 */
export function runWithTimeout<T>(
  operation: (signal: AbortSignalLike) => Promise<T>,
  timeoutMs: number,
  scheduler: SchedulerPort,
  parentSignal: AbortSignalLike,
  timeoutCode: ProviderErrorCode,
  operationName: string,
): Promise<T> {
  if (parentSignal.aborted) {
    return Promise.reject(
      new ProviderSdkError(
        PROVIDER_ERROR_CODES.SESSION_CANCELLED,
        `Operation '${operationName}' was cancelled.`,
        { recoverable: false, operation: operationName },
      ),
    );
  }

  const childController = createManualAbortController();
  let settled = false;

  return new Promise<T>((resolve, reject) => {
    const onParentAbort = () => {
      if (settled) return;
      settled = true;
      scheduler.clearTimeout(timerHandle);
      const cancelError = new ProviderSdkError(
        PROVIDER_ERROR_CODES.SESSION_CANCELLED,
        `Operation '${operationName}' was cancelled.`,
        { recoverable: false, operation: operationName },
      );
      childController.abort(cancelError);
      reject(cancelError);
    };

    const timerHandle = scheduler.setTimeout(() => {
      if (settled) return;
      settled = true;
      parentSignal.removeEventListener('abort', onParentAbort);
      const timeoutError = new ProviderSdkError(
        timeoutCode,
        `Operation '${operationName}' timed out after ${String(timeoutMs)}ms.`,
        {
          recoverable: timeoutCode !== PROVIDER_ERROR_CODES.RESOURCE_CLEANUP_FAILED,
          operation: operationName,
          meta: { timeoutMs },
        },
      );
      childController.abort(timeoutError);
      reject(timeoutError);
    }, timeoutMs);

    parentSignal.addEventListener('abort', onParentAbort, { once: true });

    let opPromise: Promise<T>;
    try {
      opPromise = operation(childController.signal);
    } catch (syncError) {
      if (!settled) {
        settled = true;
        scheduler.clearTimeout(timerHandle);
        parentSignal.removeEventListener('abort', onParentAbort);
        reject(
          syncError instanceof Error ? syncError : new Error('Operation threw synchronously.'),
        );
      }
      return;
    }

    opPromise.then(
      (value) => {
        if (settled) return;
        settled = true;
        scheduler.clearTimeout(timerHandle);
        parentSignal.removeEventListener('abort', onParentAbort);
        resolve(value);
      },
      (error: unknown) => {
        if (settled) return;
        settled = true;
        scheduler.clearTimeout(timerHandle);
        parentSignal.removeEventListener('abort', onParentAbort);
        reject(error instanceof Error ? error : new Error('Operation rejected.'));
      },
    );
  });
}
