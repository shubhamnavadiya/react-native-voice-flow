import type { FormEngine } from '../engine/form-engine.js';
import type { CoreLimits } from '../limits.js';
import { PROVIDER_ERROR_CODES, ProviderSdkError } from '../providers/provider.errors.js';
import {
  validateProviderEvent,
  type NormalizedProviderEvent,
} from '../providers/provider.events.js';

export interface EventRouterContext {
  readonly engine: FormEngine;
  readonly activeSessionId: string;
  readonly activeGeneration: number;
  readonly limits: CoreLimits;
  readonly onPartialTranscript: (text: string) => void;
  readonly onFinalTranscript: (text: string) => void;
  readonly onMessage: (text: string) => void;
  readonly onWarning: (code: string, message: string) => void;
  readonly onProviderStatus: (state: 'ready' | 'busy' | 'idle' | 'disconnected') => void;
  readonly onConnected: () => void;
  readonly onDisconnected: (recoverable: boolean, reason?: string) => void;
  readonly onError: (error: ProviderSdkError) => void;
  readonly onEnded: () => void;
  readonly onProposalRejected: (reason: string, code: string) => void;
}

export type EventRouteOutcome =
  | { readonly handled: true; readonly type: NormalizedProviderEvent['type'] }
  | {
      readonly handled: false;
      readonly reason:
        'invalid_event' | 'session_mismatch' | 'stale_generation' | 'proposal_rejected';
      readonly code?: string;
    };

/**
 * Validates and deterministically routes a single untrusted provider event.
 * - Partial transcripts never mutate form fields.
 * - Final transcripts never directly commit form fields.
 * - Messages/warnings are treated as untrusted text, never instructions.
 * - Proposals are delegated strictly to Phase 1 FormEngine.applyProposal().
 */
export function routeProviderEvent(
  rawEvent: unknown,
  context: EventRouterContext,
): EventRouteOutcome {
  const validated = validateProviderEvent(rawEvent, context.limits);
  if (!validated.ok) {
    context.onError(validated.error);
    return {
      handled: false,
      reason: 'invalid_event',
      code: validated.error.providerCode,
    };
  }

  const event = validated.value;

  if (event.sessionId !== context.activeSessionId) {
    return { handled: false, reason: 'session_mismatch' };
  }

  if (event.generation !== context.activeGeneration) {
    return { handled: false, reason: 'stale_generation' };
  }

  switch (event.type) {
    case 'connecting':
      context.onProviderStatus('busy');
      return { handled: true, type: event.type };

    case 'connected':
      context.onConnected();
      return { handled: true, type: event.type };

    case 'disconnected':
      context.onDisconnected(event.recoverable, event.reason);
      return { handled: true, type: event.type };

    case 'status':
      context.onProviderStatus(event.state);
      return { handled: true, type: event.type };

    case 'partialTranscript':
      context.onPartialTranscript(event.text);
      return { handled: true, type: event.type };

    case 'finalTranscript':
      context.onFinalTranscript(event.text);
      return { handled: true, type: event.type };

    case 'proposal': {
      const result = context.engine.applyProposal(event.patch);
      if (!result.ok) {
        context.onProposalRejected(result.error.message, result.error.detailCode);
        return {
          handled: false,
          reason: 'proposal_rejected',
          code: result.error.detailCode,
        };
      }
      return { handled: true, type: event.type };
    }

    case 'message':
      context.onMessage(event.text);
      return { handled: true, type: event.type };

    case 'warning':
      context.onWarning(event.code, event.message);
      return { handled: true, type: event.type };

    case 'error':
      context.onError(
        new ProviderSdkError(event.code, event.message, {
          recoverable: event.recoverable,
          operation: 'providerEvent',
          ...(event.retryAfterMs !== undefined ? { retryAfterMs: event.retryAfterMs } : {}),
        }),
      );
      return { handled: true, type: event.type };

    case 'ended':
      context.onEnded();
      return { handled: true, type: event.type };
  }
}

export function createInvalidEventError(): ProviderSdkError {
  return new ProviderSdkError(
    PROVIDER_ERROR_CODES.INVALID_PROVIDER_EVENT,
    'Provider emitted an invalid event payload.',
    { recoverable: false, operation: 'routeProviderEvent' },
  );
}
