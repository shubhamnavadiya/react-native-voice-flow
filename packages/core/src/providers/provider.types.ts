import type { AbortSignalLike, FieldKind, Scalar } from '../contracts.js';
import type { ExtendedProviderCapabilities } from './provider.capabilities.js';
import type { NormalizedProviderEvent } from './provider.events.js';

export type Unsubscribe = () => void;

export interface ProviderVisibleField {
  readonly id: string;
  readonly kind: FieldKind;
  readonly label: string;
  readonly required: boolean;
  readonly description?: string;
  readonly options?: readonly string[];
  readonly min?: number;
  readonly max?: number;
  readonly minLength?: number;
  readonly maxLength?: number;
}

/**
 * Minimal, immutable, sanitized context exposed to a provider session.
 * Never includes credentials, internal engine state, or sensitive field values by default.
 */
export interface ProviderSessionContext {
  readonly contextVersion: 1;
  readonly sessionId: string;
  readonly generation: number;
  readonly schemaId: string;
  readonly schemaVersion: number;
  readonly revision: number;
  readonly locale: string;
  readonly fields: readonly ProviderVisibleField[];
  readonly values: Readonly<Record<string, Scalar>>;
  readonly missingFieldIds: readonly string[];
}

export interface ProviderContextUpdatePayload {
  readonly sessionId: string;
  readonly generation: number;
  readonly revision: number;
  readonly values: Readonly<Record<string, Scalar>>;
  readonly missingFieldIds: readonly string[];
}

export type NormalizedProviderEventListener = (event: NormalizedProviderEvent) => void;

export interface ConversationProviderSession {
  subscribe(listener: NormalizedProviderEventListener): Unsubscribe;
  connect(context: ProviderSessionContext, signal: AbortSignalLike): Promise<void>;
  sendText?(input: string, revision: number, signal: AbortSignalLike): Promise<void>;
  updateContext?(context: ProviderContextUpdatePayload, signal: AbortSignalLike): Promise<void>;
  startAudio?(signal: AbortSignalLike): Promise<void>;
  stopAudio?(): Promise<void>;
  dispose(): Promise<void>;
}

export interface ConversationVoiceProvider {
  readonly id: string;
  readonly isSimulated: boolean;
  readonly supportsSpeechRecognition: boolean;
  readonly capabilities: ExtendedProviderCapabilities;
  createSession(): ConversationProviderSession;
}

export interface AbortControllerLike {
  readonly signal: AbortSignalLike;
  abort(reason?: unknown): void;
}

/**
 * Pure ES2022 AbortController implementation with zero DOM/Node global requirements.
 * Fully compatible with AbortSignalLike across Node, Hermes, JSC, and browsers.
 */
export function createManualAbortController(): AbortControllerLike {
  let aborted = false;
  let reason: unknown;
  const listeners = new Set<() => void>();

  const signal: AbortSignalLike = {
    get aborted(): boolean {
      return aborted;
    },
    get reason(): unknown {
      return reason;
    },
    addEventListener(_type: 'abort', listener: () => void, options?: { readonly once?: boolean }) {
      if (aborted) {
        listener();
        return;
      }
      if (options?.once) {
        const wrapper = () => {
          listeners.delete(wrapper);
          listener();
        };
        listeners.add(wrapper);
        return;
      }
      listeners.add(listener);
    },
    removeEventListener(_type: 'abort', listener: () => void) {
      listeners.delete(listener);
    },
  };

  return {
    signal,
    abort(abortReason?: unknown) {
      if (aborted) return;
      aborted = true;
      reason = abortReason;
      for (const listener of [...listeners]) {
        listeners.delete(listener);
        listener();
      }
    },
  };
}

export type TimerHandle = unknown;

export interface SchedulerPort {
  setTimeout(callback: () => void, delayMs: number): TimerHandle;
  clearTimeout(handle: TimerHandle): void;
  now(): number;
}

export interface RandomPort {
  next(): number;
}

export interface RetryPolicy {
  /** Maximum retries after the initial attempt (default: 3). */
  readonly maxRetries: number;
  /** Initial backoff delay in milliseconds (default: 500). */
  readonly initialDelayMs: number;
  /** Maximum backoff delay in milliseconds (default: 5000). */
  readonly maxDelayMs: number;
  /** Jitter fraction in [0, 1] (default: 0.2). */
  readonly jitterRatio: number;
}

export interface TimeoutPolicy {
  /** Default: 15_000 ms */
  readonly connectTimeoutMs: number;
  /** Default: 30_000 ms */
  readonly textOperationTimeoutMs: number;
  /** Default: 10_000 ms */
  readonly contextUpdateTimeoutMs: number;
  /** Default: 5_000 ms */
  readonly disposeTimeoutMs: number;
  /** Default: 300_000 ms (5 minutes) */
  readonly maxSessionDurationMs: number;
}
