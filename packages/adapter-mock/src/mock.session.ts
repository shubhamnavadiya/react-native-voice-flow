import {
  PROVIDER_ERROR_CODES,
  ProviderSdkError,
  createDefaultScheduler,
  waitWithAbort,
  type AbortSignalLike,
  type ConversationProviderSession,
  type NormalizedProviderEvent,
  type NormalizedProviderEventListener,
  type ProviderContextUpdatePayload,
  type ProviderSessionContext,
  type SchedulerPort,
  type Unsubscribe,
} from '@shubhamnavadiya/voice-flow-core';
import { materializeMockEvent } from './mock.events.js';
import { normalizeMockInput, type MockScenario, type MockScenarioStep } from './mock.scenario.js';

export interface MockConnectFailure {
  readonly code:
    | typeof PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE
    | typeof PROVIDER_ERROR_CODES.PROVIDER_UNAUTHORIZED
    | typeof PROVIDER_ERROR_CODES.PROVIDER_RATE_LIMITED
    | typeof PROVIDER_ERROR_CODES.CONNECTION_TIMEOUT;
  readonly message: string;
  readonly recoverable: boolean;
  readonly retryAfterMs?: number;
}

export interface MockProviderConfig {
  readonly scenario?: MockScenario;
  readonly scheduler?: SchedulerPort;
  readonly connectDelayMs?: number;
  readonly defaultEventDelayMs?: number;
  /**
   * Optional scripted connect failures consumed once per session attempt.
   * Useful for deterministic retry/backoff and exhaustion testing.
   */
  readonly connectFailures?: readonly MockConnectFailure[];
  /**
   * Optional hook invoked with every received sanitized context or update.
   * Useful for testing privacy redaction without exposing internals.
   */
  readonly onContextReceived?: (
    context: ProviderSessionContext | ProviderContextUpdatePayload,
  ) => void;
  /** Optional deterministic failure thrown on dispose() for cleanup testing. */
  readonly failOnDispose?: boolean;
  /** Optional ID namespace for generated event IDs. */
  readonly idPrefix?: string;
}

export interface MockSessionState {
  readonly eventSeq: number;
  readonly connectAttempt: number;
}

/**
 * Deterministic, zero-network mock session implementing ConversationProviderSession.
 * Does NOT perform speech recognition, LLM inference, audio capture, or networking.
 */
export function createMockSession(
  config: MockProviderConfig,
  sharedState: { connectAttempt: number },
): ConversationProviderSession {
  const scheduler = config.scheduler ?? createDefaultScheduler();
  const listeners = new Set<NormalizedProviderEventListener>();
  const stepMap = new Map<string, MockScenarioStep>();
  const idPrefix = config.idPrefix ?? 'mock';

  if (config.scenario) {
    for (const step of config.scenario.steps) {
      stepMap.set(normalizeMockInput(step.input), step);
    }
  }

  let disposed = false;
  let connected = false;
  let activeContext: ProviderSessionContext | undefined;
  let eventCounter = 0;

  function emit(event: unknown): void {
    if (disposed) return;
    for (const listener of [...listeners]) {
      try {
        listener(event as NormalizedProviderEvent);
      } catch {
        // Isolate subscriber exceptions.
      }
    }
  }

  function isUnavailable(): boolean {
    return disposed;
  }

  function isAbortedOrDisposed(signal: AbortSignalLike): boolean {
    return disposed || signal.aborted;
  }

  function nextEventId(): string {
    eventCounter += 1;
    return `${idPrefix}-evt-${String(eventCounter)}`;
  }

  return {
    subscribe(listener: NormalizedProviderEventListener): Unsubscribe {
      if (disposed) {
        return () => undefined;
      }
      listeners.add(listener);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        listeners.delete(listener);
      };
    },

    async connect(context: ProviderSessionContext, signal: AbortSignalLike): Promise<void> {
      if (disposed) {
        throw new ProviderSdkError(
          PROVIDER_ERROR_CODES.SESSION_DISPOSED,
          'Mock session is already disposed.',
          { recoverable: false, operation: 'connect' },
        );
      }
      if (signal.aborted) {
        throw new ProviderSdkError(
          PROVIDER_ERROR_CODES.SESSION_CANCELLED,
          'Mock connection cancelled before start.',
          { recoverable: false, operation: 'connect' },
        );
      }

      const attemptIndex = sharedState.connectAttempt;
      sharedState.connectAttempt += 1;

      emit({
        type: 'connecting',
        sessionId: context.sessionId,
        generation: context.generation,
      });

      const delayMs = config.connectDelayMs ?? 0;
      if (delayMs > 0) {
        const completed = await waitWithAbort(delayMs, scheduler, signal);
        if (!completed || isUnavailable()) {
          throw new ProviderSdkError(
            PROVIDER_ERROR_CODES.SESSION_CANCELLED,
            'Mock connection cancelled during simulated delay.',
            { recoverable: false, operation: 'connect' },
          );
        }
      }

      const failure = config.connectFailures?.[attemptIndex];
      if (failure) {
        throw new ProviderSdkError(failure.code, failure.message, {
          recoverable: failure.recoverable,
          operation: 'connect',
          ...(failure.retryAfterMs !== undefined ? { retryAfterMs: failure.retryAfterMs } : {}),
        });
      }

      config.onContextReceived?.(context);
      activeContext = context;
      connected = true;

      emit({
        type: 'connected',
        sessionId: context.sessionId,
        generation: context.generation,
      });
      emit({
        type: 'status',
        sessionId: context.sessionId,
        generation: context.generation,
        state: 'ready',
      });
    },

    async sendText(input: string, revision: number, signal: AbortSignalLike): Promise<void> {
      if (disposed) {
        throw new ProviderSdkError(
          PROVIDER_ERROR_CODES.SESSION_DISPOSED,
          'Mock session is disposed.',
          { recoverable: false, operation: 'sendText' },
        );
      }
      if (!connected || !activeContext) {
        throw new ProviderSdkError(
          PROVIDER_ERROR_CODES.PROVIDER_NOT_CONNECTED,
          'Mock session is not connected.',
          { recoverable: true, operation: 'sendText' },
        );
      }
      if (signal.aborted) {
        throw new ProviderSdkError(
          PROVIDER_ERROR_CODES.SESSION_CANCELLED,
          'Mock sendText cancelled.',
          { recoverable: false, operation: 'sendText' },
        );
      }

      const step = stepMap.get(normalizeMockInput(input));
      if (!step) {
        emit({
          type: 'message',
          sessionId: activeContext.sessionId,
          generation: activeContext.generation,
          text: 'Simulation notice: no scripted mock step matched that input.',
        });
        return;
      }

      for (const scenarioEvent of step.events) {
        const delayMs = scenarioEvent.delayMs ?? config.defaultEventDelayMs ?? 0;
        if (delayMs > 0) {
          const completed = await waitWithAbort(delayMs, scheduler, signal);
          if (!completed || isUnavailable()) {
            throw new ProviderSdkError(
              PROVIDER_ERROR_CODES.SESSION_CANCELLED,
              'Mock scenario step cancelled.',
              { recoverable: false, operation: 'sendText' },
            );
          }
        }
        if (isAbortedOrDisposed(signal)) {
          return;
        }
        const materialized = materializeMockEvent(scenarioEvent, {
          sessionId: activeContext.sessionId,
          generation: activeContext.generation,
          schemaId: activeContext.schemaId,
          schemaVersion: activeContext.schemaVersion,
          turnRevision: revision,
          nextEventId,
        });
        emit(materialized);
      }
    },

    async updateContext(
      context: ProviderContextUpdatePayload,
      signal: AbortSignalLike,
    ): Promise<void> {
      if (disposed) {
        throw new ProviderSdkError(
          PROVIDER_ERROR_CODES.SESSION_DISPOSED,
          'Mock session is disposed.',
          { recoverable: false, operation: 'updateContext' },
        );
      }
      if (!connected || !activeContext) {
        throw new ProviderSdkError(
          PROVIDER_ERROR_CODES.PROVIDER_NOT_CONNECTED,
          'Mock session is not connected.',
          { recoverable: true, operation: 'updateContext' },
        );
      }
      if (signal.aborted) {
        throw new ProviderSdkError(
          PROVIDER_ERROR_CODES.SESSION_CANCELLED,
          'Mock context update cancelled.',
          { recoverable: false, operation: 'updateContext' },
        );
      }
      config.onContextReceived?.(context);
      activeContext = Object.freeze({
        ...activeContext,
        revision: context.revision,
        values: context.values,
        missingFieldIds: context.missingFieldIds,
      });
      await Promise.resolve();
    },

    startAudio(): Promise<void> {
      return Promise.reject(
        new ProviderSdkError(
          PROVIDER_ERROR_CODES.UNSUPPORTED_CAPABILITY,
          'Mock provider does not support real audio or speech recognition.',
          { recoverable: false, operation: 'startAudio' },
        ),
      );
    },

    stopAudio(): Promise<void> {
      return Promise.reject(
        new ProviderSdkError(
          PROVIDER_ERROR_CODES.UNSUPPORTED_CAPABILITY,
          'Mock provider does not support real audio or speech recognition.',
          { recoverable: false, operation: 'stopAudio' },
        ),
      );
    },

    async dispose(): Promise<void> {
      if (disposed) {
        return;
      }
      disposed = true;
      connected = false;
      activeContext = undefined;
      listeners.clear();
      await Promise.resolve();
      if (config.failOnDispose) {
        throw new Error('Simulated mock dispose failure');
      }
    },
  };
}
