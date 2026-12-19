import type { AbortSignalLike, FormSchema, Scalar, SessionState } from '../contracts.js';
import { createFormEngine, type FormEngine } from '../engine/form-engine.js';
import type { FormSnapshot } from '../engine/form.state.js';
import { err, ok, type Result, type SdkError } from '../errors/sdk-error.js';
import { resolveLimits, type CoreLimits } from '../limits.js';
import type { ClockPort, IdGeneratorPort } from '../ports/core-ports.js';
import type { ProposalPolicy } from '../proposals/proposal.types.js';
import {
  assertCapability,
  type ExtendedProviderCapabilities,
} from '../providers/provider.capabilities.js';
import {
  PROVIDER_ERROR_CODES,
  ProviderSdkError,
  isRetryableProviderError,
  normalizeUnknownProviderError,
} from '../providers/provider.errors.js';
import {
  createManualAbortController,
  type AbortControllerLike,
  type ConversationProviderSession,
  type ConversationVoiceProvider,
  type RandomPort,
  type RetryPolicy,
  type SchedulerPort,
  type TimeoutPolicy,
  type TimerHandle,
  type Unsubscribe,
} from '../providers/provider.types.js';
import type { ReviewSnapshot } from '../review/review.types.js';
import type { CompiledSchema } from '../schema/schema.types.js';
import { defineSchema } from '../schema/schema.validator.js';
import type { PreparedSubmission } from '../submission/submission.types.js';
import type { PhonePolicy, ValidatorRegistryLike } from '../validation/validation.types.js';
import { projectContextUpdate, projectProviderContext } from './context.projector.js';
import { routeProviderEvent } from './event.router.js';
import {
  DEFAULT_RANDOM_PORT,
  computeRetryDelayMs,
  createDefaultScheduler,
  resolveRetryPolicy,
  resolveTimeoutPolicy,
  runWithTimeout,
  waitWithAbort,
} from './scheduler.js';

export type InputMode = 'manual' | 'provider';

export interface TranscriptEntry {
  readonly kind: 'partial' | 'final';
  readonly text: string;
}

export interface ConversationMessage {
  readonly text: string;
}

export interface ConversationWarning {
  readonly code: string;
  readonly message: string;
}

export interface ConversationSnapshot {
  readonly form: FormSnapshot;
  readonly mode: InputMode;
  readonly sessionState: SessionState;
  readonly providerId: string | undefined;
  readonly isSimulated: boolean;
  readonly supportsSpeechRecognition: boolean;
  readonly capabilities: ExtendedProviderCapabilities | undefined;
  readonly providerStatus: 'idle' | 'busy' | 'ready' | 'disconnected';
  readonly connected: boolean;
  readonly partialTranscript: string;
  readonly transcripts: readonly TranscriptEntry[];
  readonly messages: readonly ConversationMessage[];
  readonly warnings: readonly ConversationWarning[];
  readonly lastError: ProviderSdkError | undefined;
  readonly retryAttempt: number;
  readonly lastSyncedRevision: number | undefined;
  readonly disposed: boolean;
}

export type ConversationListener = (snapshot: ConversationSnapshot) => void;

export interface ConversationControllerOptions<TSchema extends FormSchema = FormSchema> {
  readonly schema: CompiledSchema<TSchema> | TSchema;
  readonly engine?: FormEngine;
  readonly provider?: ConversationVoiceProvider;
  readonly locale?: string;
  readonly sessionId?: string;
  readonly limits?: Partial<CoreLimits>;
  readonly phonePolicy?: PhonePolicy;
  readonly validatorRegistry?: ValidatorRegistryLike;
  readonly proposalPolicy?: ProposalPolicy;
  readonly excludeSensitiveFieldDefinitions?: boolean;
  readonly retryPolicy?: Partial<RetryPolicy>;
  readonly timeoutPolicy?: Partial<TimeoutPolicy>;
  readonly scheduler?: SchedulerPort;
  readonly random?: RandomPort;
  readonly clock?: ClockPort;
  readonly idGenerator?: IdGeneratorPort;
  readonly maxTranscriptEntries?: number;
  readonly maxMessages?: number;
}

export interface ConversationController {
  getSnapshot(): ConversationSnapshot;
  subscribe(listener: ConversationListener): Unsubscribe;
  start(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  sendText(input: string): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  pause(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  resume(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  stop(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  switchToManual(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  setField(fieldId: string, value: Scalar | undefined): Result<FormSnapshot, SdkError>;
  clearField(fieldId: string): Result<FormSnapshot, SdkError>;
  acceptProposal(fieldId: string): Result<FormSnapshot, SdkError>;
  rejectProposal(fieldId: string): Result<FormSnapshot, SdkError>;
  requestReview(): Result<ReviewSnapshot, SdkError>;
  confirmReview(): Result<FormSnapshot, SdkError>;
  prepareSubmission(customIdempotencyKey?: string): Result<PreparedSubmission, SdkError>;
  dispose(): Promise<Result<true, ProviderSdkError>>;
}

function isCompiledSchema(value: CompiledSchema | FormSchema): value is CompiledSchema {
  return 'fieldsById' in value && 'fieldOrder' in value;
}

const DEFAULT_MAX_TRANSCRIPTS = 50;
const DEFAULT_MAX_MESSAGES = 50;

/**
 * Framework-independent conversation controller coordinating the pure Phase 1
 * FormEngine with an isolated ConversationVoiceProvider session.
 * Never performs external form submission and guarantees manual fallback.
 */
export function createConversationController<TSchema extends FormSchema = FormSchema>(
  options: ConversationControllerOptions<TSchema>,
): ConversationController {
  const limits = resolveLimits(options.limits);
  const compiledSchema = isCompiledSchema(options.schema)
    ? options.schema
    : defineSchema(options.schema, { limits });

  const engine =
    options.engine ??
    createFormEngine({
      schema: compiledSchema,
      ...(options.sessionId !== undefined ? { sessionId: options.sessionId } : {}),
      limits,
      ...(options.phonePolicy !== undefined ? { phonePolicy: options.phonePolicy } : {}),
      ...(options.validatorRegistry !== undefined
        ? { validatorRegistry: options.validatorRegistry }
        : {}),
      ...(options.proposalPolicy !== undefined ? { proposalPolicy: options.proposalPolicy } : {}),
      ...(options.clock !== undefined ? { clock: options.clock } : {}),
      ...(options.idGenerator !== undefined ? { idGenerator: options.idGenerator } : {}),
    });

  const provider = options.provider;
  const retryPolicy = resolveRetryPolicy(options.retryPolicy);
  const timeoutPolicy = resolveTimeoutPolicy(options.timeoutPolicy);
  const scheduler = options.scheduler ?? createDefaultScheduler();
  const random = options.random ?? DEFAULT_RANDOM_PORT;
  const maxTranscriptEntries = Math.max(1, options.maxTranscriptEntries ?? DEFAULT_MAX_TRANSCRIPTS);
  const maxMessages = Math.max(1, options.maxMessages ?? DEFAULT_MAX_MESSAGES);
  const locale = options.locale ?? 'en-US';
  const excludeSensitiveDefs = options.excludeSensitiveFieldDefinitions ?? true;

  const listeners = new Set<ConversationListener>();

  let mode: InputMode = provider ? 'provider' : 'manual';
  let activeSession: ConversationProviderSession | undefined;
  let activeUnsubscribe: Unsubscribe | undefined;
  let activeAbortController: AbortControllerLike | undefined;
  let maxDurationTimer: TimerHandle;
  let providerStatus: 'idle' | 'busy' | 'ready' | 'disconnected' = 'idle';
  let connected = false;
  let partialTranscript = '';
  let transcripts: TranscriptEntry[] = [];
  let messages: ConversationMessage[] = [];
  let warnings: ConversationWarning[] = [];
  let lastError: ProviderSdkError | undefined;
  let retryAttempt = 0;
  let lastSyncedRevision: number | undefined;
  let disposed = false;
  let startInFlight: Promise<Result<ConversationSnapshot, ProviderSdkError>> | undefined;
  let contextSyncInFlight = false;
  let activeRunId = 0;
  let cachedSnapshot: ConversationSnapshot | undefined;
  let snapshotDirty = true;

  // Serialize incoming provider event processing to prevent reentrant corruption.
  let eventQueue: Promise<void> = Promise.resolve();

  function isCurrentRun(runId: number): boolean {
    return !disposed && runId === activeRunId;
  }

  function isStaleOrAborted(runId: number, signal: AbortSignalLike): boolean {
    return disposed || runId !== activeRunId || signal.aborted;
  }

  function isCurrentlyConnected(): boolean {
    return connected;
  }

  function clearMaxDurationTimer(): void {
    if (maxDurationTimer !== undefined) {
      scheduler.clearTimeout(maxDurationTimer);
      maxDurationTimer = undefined;
    }
  }

  function buildSnapshot(): ConversationSnapshot {
    const form = engine.getSnapshot();
    if (!snapshotDirty && cachedSnapshot?.form === form) {
      return cachedSnapshot;
    }
    const nextSnapshot: ConversationSnapshot = Object.freeze({
      form,
      mode,
      sessionState: form.sessionState,
      providerId: provider?.id,
      isSimulated: provider?.isSimulated ?? false,
      supportsSpeechRecognition: provider?.supportsSpeechRecognition ?? false,
      capabilities: provider?.capabilities,
      providerStatus,
      connected,
      partialTranscript,
      transcripts: Object.freeze([...transcripts]),
      messages: Object.freeze([...messages]),
      warnings: Object.freeze([...warnings]),
      lastError,
      retryAttempt,
      lastSyncedRevision,
      disposed,
    });
    cachedSnapshot = nextSnapshot;
    snapshotDirty = false;
    return nextSnapshot;
  }

  function notify(): void {
    snapshotDirty = true;
    if (listeners.size === 0) return;
    const snapshot = buildSnapshot();
    for (const listener of [...listeners]) {
      try {
        listener(snapshot);
      } catch {
        // Isolate subscriber exceptions.
      }
    }
  }

  function pushTranscript(entry: TranscriptEntry): void {
    const next = [...transcripts, Object.freeze(entry)];
    transcripts =
      next.length > maxTranscriptEntries ? next.slice(next.length - maxTranscriptEntries) : next;
  }

  function pushMessage(text: string): void {
    const next = [...messages, Object.freeze({ text })];
    messages = next.length > maxMessages ? next.slice(next.length - maxMessages) : next;
  }

  function pushWarning(code: string, message: string): void {
    const next = [...warnings, Object.freeze({ code, message })];
    warnings = next.length > maxMessages ? next.slice(next.length - maxMessages) : next;
  }

  const engineUnsubscribe = engine.subscribe((event) => {
    if (disposed) return;
    if (
      event.type === 'field.updated' ||
      event.type === 'field.cleared' ||
      event.type === 'proposal.rejected'
    ) {
      if (connected && provider?.capabilities.contextUpdates && activeSession?.updateContext) {
        void syncContext();
      }
    }
    notify();
  });

  async function releaseActiveSession(
    clearTranscripts = false,
  ): Promise<ProviderSdkError | undefined> {
    clearMaxDurationTimer();
    const controllerToAbort = activeAbortController;
    activeAbortController = undefined;
    if (controllerToAbort) {
      controllerToAbort.abort();
    }

    const unsub = activeUnsubscribe;
    activeUnsubscribe = undefined;
    if (unsub) {
      try {
        unsub();
      } catch {
        // Best-effort cleanup continues.
      }
    }

    const sessionToDispose = activeSession;
    activeSession = undefined;
    connected = false;
    providerStatus = 'idle';
    lastSyncedRevision = undefined;
    partialTranscript = '';
    if (clearTranscripts) {
      transcripts = [];
      messages = [];
      warnings = [];
    }

    if (!sessionToDispose) {
      return undefined;
    }

    const disposeAbort = createManualAbortController();
    try {
      await runWithTimeout(
        async () => {
          await sessionToDispose.dispose();
        },
        timeoutPolicy.disposeTimeoutMs,
        scheduler,
        disposeAbort.signal,
        PROVIDER_ERROR_CODES.RESOURCE_CLEANUP_FAILED,
        'dispose',
      );
      return undefined;
    } catch (cleanupError) {
      return cleanupError instanceof ProviderSdkError &&
        cleanupError.providerCode === PROVIDER_ERROR_CODES.RESOURCE_CLEANUP_FAILED
        ? cleanupError
        : new ProviderSdkError(
            PROVIDER_ERROR_CODES.RESOURCE_CLEANUP_FAILED,
            'Failed to cleanly dispose provider session resources.',
            { recoverable: false, operation: 'dispose', cause: cleanupError },
          );
    }
  }

  async function syncContext(): Promise<void> {
    if (
      disposed ||
      !connected ||
      !activeSession?.updateContext ||
      !provider?.capabilities.contextUpdates ||
      contextSyncInFlight
    ) {
      return;
    }

    const snapshot = engine.getSnapshot();
    if (lastSyncedRevision === snapshot.revision) {
      return;
    }

    const projected = projectContextUpdate(
      compiledSchema,
      snapshot,
      engine.getMissingFields(),
      limits,
    );
    if (!projected.ok) {
      lastError = projected.error;
      notify();
      return;
    }

    const runId = activeRunId;
    const session = activeSession;
    const abortCtrl = activeAbortController;
    if (!session.updateContext || !abortCtrl) return;

    const updateContextFn = session.updateContext.bind(session);
    contextSyncInFlight = true;
    try {
      await runWithTimeout(
        (signal) => updateContextFn(projected.value, signal),
        timeoutPolicy.contextUpdateTimeoutMs,
        scheduler,
        abortCtrl.signal,
        PROVIDER_ERROR_CODES.OPERATION_TIMEOUT,
        'updateContext',
      );
      if (isCurrentRun(runId)) {
        lastSyncedRevision = projected.value.revision;
        notify();
      }
    } catch (error) {
      if (isCurrentRun(runId)) {
        const normalized = normalizeUnknownProviderError(error, 'updateContext');
        if (normalized.providerCode !== PROVIDER_ERROR_CODES.SESSION_CANCELLED) {
          lastError = normalized;
          notify();
        }
      }
    } finally {
      contextSyncInFlight = false;
    }
  }

  function enqueueProviderEvent(
    rawEvent: unknown,
    runId: number,
    sessionId: string,
    generation: number,
  ): void {
    eventQueue = eventQueue.then(() => {
      if (disposed || runId !== activeRunId) {
        return;
      }
      routeProviderEvent(rawEvent, {
        engine,
        activeSessionId: sessionId,
        activeGeneration: generation,
        limits,
        onPartialTranscript(text) {
          partialTranscript = text;
          notify();
        },
        onFinalTranscript(text) {
          partialTranscript = '';
          pushTranscript({ kind: 'final', text });
          notify();
        },
        onMessage(text) {
          pushMessage(text);
          notify();
        },
        onWarning(code, message) {
          pushWarning(code, message);
          notify();
        },
        onProviderStatus(state) {
          providerStatus = state;
          notify();
        },
        onConnected() {
          connected = true;
          providerStatus = 'ready';
          notify();
        },
        onDisconnected(recoverable, reason) {
          connected = false;
          providerStatus = 'disconnected';
          lastError = new ProviderSdkError(
            PROVIDER_ERROR_CODES.SESSION_DISCONNECTED,
            reason ?? 'Provider session disconnected.',
            { recoverable, operation: 'disconnect' },
          );
          if (recoverable && runId === activeRunId && !disposed) {
            void attemptReconnect(runId);
          } else {
            engine.transitionSession('fail');
            notify();
          }
        },
        onError(error) {
          lastError = error;
          if (!error.recoverable) {
            connected = false;
            providerStatus = 'disconnected';
            engine.transitionSession('fail');
          }
          notify();
        },
        onEnded() {
          connected = false;
          providerStatus = 'idle';
          clearMaxDurationTimer();
          if (engine.getSnapshot().sessionState !== 'ended') {
            engine.transitionSession('end');
            engine.transitionSession('ended');
          }
          notify();
        },
        onProposalRejected(reason, code) {
          pushWarning(code, reason);
          notify();
        },
      });
    });
  }

  async function connectWithRetries(
    isReconnect: boolean,
  ): Promise<Result<ConversationSnapshot, ProviderSdkError>> {
    if (!provider) {
      return err(
        new ProviderSdkError(
          PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE,
          'No provider configured. Operating in manual mode.',
          { recoverable: true, operation: 'connect' },
        ),
      );
    }

    activeRunId += 1;
    const runId = activeRunId;
    const abortCtrl = createManualAbortController();
    activeAbortController = abortCtrl;
    retryAttempt = 0;

    let attempt = 0;
    while (attempt <= retryPolicy.maxRetries) {
      if (disposed || runId !== activeRunId || abortCtrl.signal.aborted) {
        return err(
          new ProviderSdkError(
            PROVIDER_ERROR_CODES.SESSION_CANCELLED,
            'Connection attempt was cancelled.',
            { recoverable: false, operation: 'connect' },
          ),
        );
      }

      const formSnap = engine.getSnapshot();
      const projected = projectProviderContext(
        compiledSchema,
        formSnap,
        engine.getMissingFields(),
        { locale, excludeSensitiveFieldDefinitions: excludeSensitiveDefs, limits },
      );
      if (!projected.ok) {
        lastError = projected.error;
        engine.transitionSession('fail');
        notify();
        return projected;
      }

      const session = provider.createSession();
      activeSession = session;
      const expectedSessionId = formSnap.sessionId;
      const expectedGeneration = formSnap.generation;

      activeUnsubscribe = session.subscribe((event) => {
        enqueueProviderEvent(event, runId, expectedSessionId, expectedGeneration);
      });

      providerStatus = 'busy';
      notify();

      try {
        await runWithTimeout(
          (signal) => session.connect(projected.value, signal),
          timeoutPolicy.connectTimeoutMs,
          scheduler,
          abortCtrl.signal,
          PROVIDER_ERROR_CODES.CONNECTION_TIMEOUT,
          'connect',
        );

        if (isStaleOrAborted(runId, abortCtrl.signal)) {
          await session.dispose().catch(() => undefined);
          return err(
            new ProviderSdkError(
              PROVIDER_ERROR_CODES.SESSION_CANCELLED,
              'Connection completed after cancellation and was ignored.',
              { recoverable: false, operation: 'connect' },
            ),
          );
        }

        connected = true;
        providerStatus = 'ready';
        mode = 'provider';
        lastError = undefined;
        lastSyncedRevision = projected.value.revision;
        retryAttempt = 0;

        if (isReconnect) {
          engine.transitionSession('reconnectSucceeded');
        } else {
          engine.transitionSession('connected');
        }

        clearMaxDurationTimer();
        maxDurationTimer = scheduler.setTimeout(() => {
          if (runId === activeRunId && !disposed) {
            lastError = new ProviderSdkError(
              PROVIDER_ERROR_CODES.OPERATION_TIMEOUT,
              'Maximum session duration reached.',
              { recoverable: true, operation: 'sessionDuration' },
            );
            void stop();
          }
        }, timeoutPolicy.maxSessionDurationMs);

        notify();
        return ok(buildSnapshot());
      } catch (rawError) {
        const normalized = normalizeUnknownProviderError(rawError, 'connect');

        const unsub = activeUnsubscribe;
        activeUnsubscribe = undefined;
        try {
          unsub();
        } catch {
          // Continue cleanup.
        }
        activeSession = undefined;
        await session.dispose().catch(() => undefined);

        if (isStaleOrAborted(runId, abortCtrl.signal)) {
          return err(
            new ProviderSdkError(
              PROVIDER_ERROR_CODES.SESSION_CANCELLED,
              'Connection attempt was cancelled.',
              { recoverable: false, operation: 'connect' },
            ),
          );
        }

        if (!isRetryableProviderError(normalized)) {
          lastError = normalized;
          providerStatus = 'disconnected';
          engine.transitionSession('fail');
          notify();
          return err(normalized);
        }

        if (attempt >= retryPolicy.maxRetries) {
          const exhausted = new ProviderSdkError(
            PROVIDER_ERROR_CODES.RETRY_EXHAUSTED,
            'Provider connection failed after maximum retry attempts.',
            {
              recoverable: true,
              operation: 'connect',
              meta: { attempts: attempt + 1, lastCode: normalized.providerCode },
            },
          );
          lastError = exhausted;
          providerStatus = 'disconnected';
          engine.transitionSession('fail');
          notify();
          return err(exhausted);
        }

        retryAttempt = attempt + 1;
        lastError = normalized;
        providerStatus = 'disconnected';
        notify();

        const delayMs = computeRetryDelayMs(attempt, retryPolicy, random, normalized.retryAfterMs);
        const completedWait = await waitWithAbort(delayMs, scheduler, abortCtrl.signal);
        if (!completedWait || !isCurrentRun(runId)) {
          return err(
            new ProviderSdkError(
              PROVIDER_ERROR_CODES.SESSION_CANCELLED,
              'Retry wait was cancelled.',
              { recoverable: false, operation: 'connect' },
            ),
          );
        }
        attempt += 1;
      }
    }

    const fallbackErr = new ProviderSdkError(
      PROVIDER_ERROR_CODES.RETRY_EXHAUSTED,
      'Retry attempts exhausted.',
      { recoverable: true, operation: 'connect' },
    );
    lastError = fallbackErr;
    engine.transitionSession('fail');
    notify();
    return err(fallbackErr);
  }

  async function attemptReconnect(previousRunId: number): Promise<void> {
    if (disposed || previousRunId !== activeRunId || !provider) {
      return;
    }
    const trans = engine.transitionSession('reconnect');
    if (!trans.ok) {
      return;
    }
    await releaseActiveSession(false);
    await connectWithRetries(true);
  }

  async function start(): Promise<Result<ConversationSnapshot, ProviderSdkError>> {
    if (disposed) {
      return err(
        new ProviderSdkError(
          PROVIDER_ERROR_CODES.SESSION_DISPOSED,
          'Cannot start a disposed conversation controller.',
          { recoverable: false, operation: 'start' },
        ),
      );
    }

    if (startInFlight) {
      return startInFlight;
    }

    const currentSessionState = engine.getSnapshot().sessionState;
    if (currentSessionState === 'active' && connected) {
      return ok(buildSnapshot());
    }

    if (!provider) {
      mode = 'manual';
      const noProviderErr = new ProviderSdkError(
        PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE,
        'No provider configured. Manual mode remains available.',
        { recoverable: true, operation: 'start' },
      );
      lastError = noProviderErr;
      notify();
      return err(noProviderErr);
    }

    if (currentSessionState === 'ended') {
      engine.reset();
    }

    const startTrans = engine.transitionSession('start');
    if (!startTrans.ok) {
      return err(
        new ProviderSdkError(
          PROVIDER_ERROR_CODES.INVALID_PROVIDER_EVENT,
          startTrans.error.message,
          { recoverable: true, operation: 'start' },
        ),
      );
    }

    startInFlight = connectWithRetries(false).finally(() => {
      startInFlight = undefined;
    });
    return startInFlight;
  }

  async function sendText(input: string): Promise<Result<ConversationSnapshot, ProviderSdkError>> {
    if (disposed) {
      return err(
        new ProviderSdkError(
          PROVIDER_ERROR_CODES.SESSION_DISPOSED,
          'Cannot send text on a disposed controller.',
          { recoverable: false, operation: 'sendText' },
        ),
      );
    }
    if (!provider) {
      return err(
        new ProviderSdkError(PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE, 'No provider configured.', {
          recoverable: true,
          operation: 'sendText',
        }),
      );
    }

    const capCheck = assertCapability(provider.id, provider.capabilities, 'text', 'sendText');
    if (!capCheck.ok) {
      lastError = capCheck.error;
      notify();
      return capCheck;
    }

    if (!connected || !activeSession?.sendText || !activeAbortController) {
      const notConnected = new ProviderSdkError(
        PROVIDER_ERROR_CODES.PROVIDER_NOT_CONNECTED,
        'Provider session is not connected.',
        { recoverable: true, operation: 'sendText' },
      );
      lastError = notConnected;
      notify();
      return err(notConnected);
    }

    const revisionAtTurn = engine.getSnapshot().revision;
    const runId = activeRunId;
    const sendTextFn = activeSession.sendText.bind(activeSession);
    const parentSignal = activeAbortController.signal;

    providerStatus = 'busy';
    notify();

    try {
      await runWithTimeout(
        (signal) => sendTextFn(input, revisionAtTurn, signal),
        timeoutPolicy.textOperationTimeoutMs,
        scheduler,
        parentSignal,
        PROVIDER_ERROR_CODES.OPERATION_TIMEOUT,
        'sendText',
      );
      await eventQueue;
      if (isCurrentRun(runId) && isCurrentlyConnected()) {
        providerStatus = 'ready';
        notify();
      }
      return ok(buildSnapshot());
    } catch (rawError) {
      const normalized = normalizeUnknownProviderError(rawError, 'sendText');
      if (isCurrentRun(runId)) {
        lastError = normalized;
        providerStatus = isCurrentlyConnected() ? 'ready' : 'disconnected';
        notify();
      }
      // Never auto-replay non-idempotent sendText operations.
      return err(normalized);
    }
  }

  async function pause(): Promise<Result<ConversationSnapshot, ProviderSdkError>> {
    if (disposed) {
      return err(
        new ProviderSdkError(PROVIDER_ERROR_CODES.SESSION_DISPOSED, 'Controller is disposed.', {
          recoverable: false,
          operation: 'pause',
        }),
      );
    }
    const trans = engine.transitionSession('pause');
    if (!trans.ok) {
      return err(
        new ProviderSdkError(PROVIDER_ERROR_CODES.INVALID_PROVIDER_EVENT, trans.error.message, {
          recoverable: true,
          operation: 'pause',
        }),
      );
    }
    activeRunId += 1;
    const cleanupErr = await releaseActiveSession(false);
    if (cleanupErr) {
      lastError = cleanupErr;
    }
    notify();
    return cleanupErr ? err(cleanupErr) : ok(buildSnapshot());
  }

  async function resume(): Promise<Result<ConversationSnapshot, ProviderSdkError>> {
    if (disposed) {
      return err(
        new ProviderSdkError(PROVIDER_ERROR_CODES.SESSION_DISPOSED, 'Controller is disposed.', {
          recoverable: false,
          operation: 'resume',
        }),
      );
    }
    if (!provider) {
      return err(
        new ProviderSdkError(PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE, 'No provider configured.', {
          recoverable: true,
          operation: 'resume',
        }),
      );
    }
    const trans = engine.transitionSession('resume');
    if (!trans.ok) {
      return err(
        new ProviderSdkError(PROVIDER_ERROR_CODES.INVALID_PROVIDER_EVENT, trans.error.message, {
          recoverable: true,
          operation: 'resume',
        }),
      );
    }
    return connectWithRetries(false);
  }

  async function stop(): Promise<Result<ConversationSnapshot, ProviderSdkError>> {
    if (disposed) {
      return err(
        new ProviderSdkError(PROVIDER_ERROR_CODES.SESSION_DISPOSED, 'Controller is disposed.', {
          recoverable: false,
          operation: 'stop',
        }),
      );
    }
    activeRunId += 1;
    const current = engine.getSnapshot().sessionState;
    if (current !== 'ended' && current !== 'ending') {
      engine.transitionSession('end');
    }
    const cleanupErr = await releaseActiveSession(true);
    if (engine.getSnapshot().sessionState === 'ending') {
      engine.transitionSession('ended');
    }
    if (cleanupErr) {
      lastError = cleanupErr;
      notify();
      return err(cleanupErr);
    }
    notify();
    return ok(buildSnapshot());
  }

  async function switchToManual(): Promise<Result<ConversationSnapshot, ProviderSdkError>> {
    if (disposed) {
      return err(
        new ProviderSdkError(PROVIDER_ERROR_CODES.SESSION_DISPOSED, 'Controller is disposed.', {
          recoverable: false,
          operation: 'switchToManual',
        }),
      );
    }
    activeRunId += 1;
    mode = 'manual';
    const cleanupErr = await releaseActiveSession(false);
    const current = engine.getSnapshot().sessionState;
    if (current === 'active' || current === 'starting' || current === 'reconnecting') {
      engine.transitionSession('pause');
    }
    if (cleanupErr) {
      lastError = cleanupErr;
      notify();
      return err(cleanupErr);
    }
    notify();
    return ok(buildSnapshot());
  }

  async function dispose(): Promise<Result<true, ProviderSdkError>> {
    if (disposed) {
      return ok(true);
    }
    disposed = true;
    snapshotDirty = true;
    activeRunId += 1;
    engineUnsubscribe();
    const cleanupErr = await releaseActiveSession(true);
    engine.dispose();
    listeners.clear();
    if (cleanupErr) {
      return err(cleanupErr);
    }
    return ok(true);
  }

  return {
    getSnapshot: buildSnapshot,

    subscribe(listener: ConversationListener): Unsubscribe {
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

    start,
    sendText,
    pause,
    resume,
    stop,
    switchToManual,

    setField(fieldId: string, value: Scalar | undefined) {
      return engine.setField(fieldId, value);
    },

    clearField(fieldId: string) {
      return engine.clearField(fieldId);
    },

    acceptProposal(fieldId: string) {
      return engine.confirmField(fieldId);
    },

    rejectProposal(fieldId: string) {
      return engine.rejectProposal(fieldId);
    },

    requestReview() {
      return engine.requestReview();
    },

    confirmReview() {
      return engine.confirmReview();
    },

    prepareSubmission(customIdempotencyKey?: string) {
      return engine.prepareSubmission(customIdempotencyKey);
    },

    dispose,
  };
}
