import type { NormalizedProviderEvent } from '@shubhamnavadiya/voice-flow-core';
import type { MockScenarioEvent } from './mock.scenario.js';

export interface MaterializeContext {
  readonly sessionId: string;
  readonly generation: number;
  readonly schemaId: string;
  readonly schemaVersion: number;
  readonly turnRevision: number;
  readonly nextEventId: () => string;
}

/**
 * Materializes a reusable mock scenario event into a normalized provider event
 * stamped with the active session identity, generation, and turn revision.
 */
export function materializeMockEvent(
  event: MockScenarioEvent,
  context: MaterializeContext,
): unknown {
  const { sessionId, generation, schemaId, schemaVersion, turnRevision, nextEventId } = context;

  switch (event.kind) {
    case 'partialTranscript':
      return Object.freeze({
        type: 'partialTranscript',
        sessionId,
        generation,
        text: event.text,
      } satisfies NormalizedProviderEvent);

    case 'finalTranscript':
      return Object.freeze({
        type: 'finalTranscript',
        sessionId,
        generation,
        text: event.text,
      } satisfies NormalizedProviderEvent);

    case 'proposal':
      return Object.freeze({
        type: 'proposal',
        sessionId: event.overrideSessionId ?? sessionId,
        generation: event.overrideGeneration ?? generation,
        patch: Object.freeze({
          schemaId,
          schemaVersion: event.overrideSchemaVersion ?? schemaVersion,
          sessionId: event.overrideSessionId ?? sessionId,
          generation: event.overrideGeneration ?? generation,
          eventId: event.eventId ?? nextEventId(),
          baseRevision: event.overrideBaseRevision ?? turnRevision,
          changes: Object.freeze(
            event.changes.map((c) => Object.freeze({ fieldId: c.fieldId, proposedValue: c.value })),
          ),
        }),
      } satisfies NormalizedProviderEvent);

    case 'message':
      return Object.freeze({
        type: 'message',
        sessionId,
        generation,
        text: event.text,
      } satisfies NormalizedProviderEvent);

    case 'warning':
      return Object.freeze({
        type: 'warning',
        sessionId,
        generation,
        code: event.code,
        message: event.message,
      } satisfies NormalizedProviderEvent);

    case 'error':
      return Object.freeze({
        type: 'error',
        sessionId,
        generation,
        code: event.code,
        message: event.message,
        recoverable: event.recoverable,
        ...(event.retryAfterMs !== undefined ? { retryAfterMs: event.retryAfterMs } : {}),
      } satisfies NormalizedProviderEvent);

    case 'disconnected':
      return Object.freeze({
        type: 'disconnected',
        sessionId,
        generation,
        recoverable: event.recoverable,
        ...(event.reason !== undefined ? { reason: event.reason } : {}),
      } satisfies NormalizedProviderEvent);

    case 'ended':
      return Object.freeze({
        type: 'ended',
        sessionId,
        generation,
      } satisfies NormalizedProviderEvent);

    case 'raw':
      return event.payload;
  }
}
