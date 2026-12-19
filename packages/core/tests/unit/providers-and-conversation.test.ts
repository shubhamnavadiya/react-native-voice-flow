import { describe, expect, it } from 'vitest';
import {
  PROVIDER_ERROR_CODES,
  assertCapability,
  computeRetryDelayMs,
  createConversationController,
  createFormEngine,
  defineSchema,
  isRetryableProviderError,
  normalizeCapabilities,
  normalizeUnknownProviderError,
  projectContextUpdate,
  projectProviderContext,
  resolveRetryPolicy,
  resolveTimeoutPolicy,
  routeProviderEvent,
  runWithTimeout,
  validateProviderEvent,
  createManualAbortController,
  type ConversationVoiceProvider,
  type ProviderSdkError,
  type SchedulerPort,
  type TimerHandle,
} from '@shubhamnavadiya/voice-flow-core';

function createFakeScheduler(): SchedulerPort & {
  advanceBy(ms: number): void;
  activeTimers(): number;
} {
  let nowMs = 0;
  let nextId = 1;
  const timers = new Map<number, { fireAt: number; cb: () => void }>();

  return {
    setTimeout(callback: () => void, delayMs: number): TimerHandle {
      const id = nextId++;
      timers.set(id, { fireAt: nowMs + delayMs, cb: callback });
      return id;
    },
    clearTimeout(handle: TimerHandle): void {
      timers.delete(handle as number);
    },
    now(): number {
      return nowMs;
    },
    advanceBy(ms: number): void {
      nowMs += ms;
      for (const [id, entry] of [...timers.entries()]) {
        if (entry.fireAt <= nowMs) {
          timers.delete(id);
          entry.cb();
        }
      }
    },
    activeTimers(): number {
      return timers.size;
    },
  };
}

const DEMO_SCHEMA = defineSchema({
  id: 'conv-unit',
  version: 1,
  fields: [
    { id: 'fullName', kind: 'string', label: 'Full name', required: true },
    { id: 'email', kind: 'email', label: 'Email', required: false },
    { id: 'secretPin', kind: 'string', label: 'Secret PIN', sensitive: true },
  ],
});

describe('provider abstraction and conversation units', () => {
  it('normalizes capabilities and rejects unsupported operations with typed errors', () => {
    const caps = normalizeCapabilities({ text: true, audio: false, partialTranscript: false });
    expect(caps.structuredProposals).toBe(true);
    expect(caps.finalTranscript).toBe(false);
    expect(assertCapability('p1', caps, 'text', 'sendText').ok).toBe(true);
    const fail = assertCapability('p1', caps, 'audio', 'startAudio');
    expect(fail.ok).toBe(false);
    if (!fail.ok) {
      expect(fail.error.providerCode).toBe(PROVIDER_ERROR_CODES.UNSUPPORTED_CAPABILITY);
      expect(isRetryableProviderError(fail.error)).toBe(false);
    }

    const unknown = normalizeUnknownProviderError(new Error('raw secret'), 'connect');
    expect(unknown.providerCode).toBe(PROVIDER_ERROR_CODES.UNKNOWN_PROVIDER_ERROR);
    expect(unknown.message).not.toContain('raw secret');
  });

  it('projects minimal immutable context excluding sensitive definitions and values', () => {
    const engine = createFormEngine({ schema: DEMO_SCHEMA, sessionId: 'sess-proj' });
    engine.setField('fullName', 'Ada Context');
    engine.setField('secretPin', '9999');

    const proj = projectProviderContext(
      DEMO_SCHEMA,
      engine.getSnapshot(),
      engine.getMissingFields(),
    );
    expect(proj.ok).toBe(true);
    if (!proj.ok) return;

    expect(proj.value.fields.map((f) => f.id)).toEqual(['fullName', 'email']);
    expect(proj.value.values['fullName']).toBe('Ada Context');
    expect(proj.value.values['secretPin']).toBeUndefined();
    expect(Object.isFrozen(proj.value)).toBe(true);
    expect(Object.isFrozen(proj.value.values)).toBe(true);

    const upd = projectContextUpdate(DEMO_SCHEMA, engine.getSnapshot(), engine.getMissingFields());
    expect(upd.ok).toBe(true);
    if (upd.ok) {
      expect(upd.value.values['secretPin']).toBeUndefined();
    }
  });

  it('validates provider events and routes them deterministically without mutating fields from transcripts', () => {
    const engine = createFormEngine({ schema: DEMO_SCHEMA, sessionId: 'sess-route' });
    const partials: string[] = [];
    const finals: string[] = [];
    const errors: ProviderSdkError[] = [];

    const ctx = {
      engine,
      activeSessionId: 'sess-route',
      activeGeneration: 0,
      limits: {
        maxFields: 100,
        maxIdLength: 256,
        maxLabelLength: 256,
        maxStringValueLength: 4096,
        maxPayloadBytes: 65536,
        maxEventIdCache: 200,
      },
      onPartialTranscript: (t: string) => partials.push(t),
      onFinalTranscript: (t: string) => finals.push(t),
      onMessage: () => undefined,
      onWarning: () => undefined,
      onProviderStatus: () => undefined,
      onConnected: () => undefined,
      onDisconnected: () => undefined,
      onError: (e: ProviderSdkError) => errors.push(e),
      onEnded: () => undefined,
      onProposalRejected: () => undefined,
    };

    expect(validateProviderEvent({ type: 'unknown', sessionId: 'x', generation: 0 }).ok).toBe(
      false,
    );
    expect(
      routeProviderEvent(
        { type: 'partialTranscript', sessionId: 'sess-route', generation: 0, text: 'Ada...' },
        ctx,
      ),
    ).toEqual({ handled: true, type: 'partialTranscript' });
    expect(
      routeProviderEvent(
        { type: 'finalTranscript', sessionId: 'sess-route', generation: 0, text: 'Ada Final' },
        ctx,
      ),
    ).toEqual({ handled: true, type: 'finalTranscript' });

    // Transcripts must NOT commit form fields
    expect(engine.getSnapshot().fields.find((f) => f.id === 'fullName')?.value).toBeNull();
    expect(partials).toEqual(['Ada...']);
    expect(finals).toEqual(['Ada Final']);

    // Stale generation and wrong session ignored
    expect(
      routeProviderEvent(
        { type: 'message', sessionId: 'other', generation: 0, text: 'ignored' },
        ctx,
      ),
    ).toEqual({ handled: false, reason: 'session_mismatch' });
    expect(
      routeProviderEvent(
        { type: 'message', sessionId: 'sess-route', generation: 2, text: 'stale' },
        ctx,
      ),
    ).toEqual({ handled: false, reason: 'stale_generation' });

    // Malformed event emits error
    expect(routeProviderEvent({ type: 'bad' }, ctx).handled).toBe(false);
    expect(errors.length).toBe(1);
  });

  it('computes bounded exponential backoff with deterministic jitter and respects retryAfterMs', () => {
    const policy = resolveRetryPolicy({
      maxRetries: 3,
      initialDelayMs: 500,
      maxDelayMs: 5000,
      jitterRatio: 0.2,
    });
    const fixedRandom = { next: () => 0.5 }; // zero jitter offset
    expect(computeRetryDelayMs(0, policy, fixedRandom)).toBe(500);
    expect(computeRetryDelayMs(1, policy, fixedRandom)).toBe(1000);
    expect(computeRetryDelayMs(2, policy, fixedRandom)).toBe(2000);
    expect(computeRetryDelayMs(10, policy, fixedRandom)).toBe(5000);
    expect(computeRetryDelayMs(0, policy, fixedRandom, 1200)).toBe(1200);
    expect(computeRetryDelayMs(0, policy, fixedRandom, 99999)).toBe(5000);

    const timeouts = resolveTimeoutPolicy({ connectTimeoutMs: 2500 });
    expect(timeouts.connectTimeoutMs).toBe(2500);
  });

  it('handles runWithTimeout cleanly with zero dangling timers', async () => {
    const scheduler = createFakeScheduler();
    const ctrl = createManualAbortController();

    const p = runWithTimeout(
      () => new Promise<void>(() => undefined),
      200,
      scheduler,
      ctrl.signal,
      PROVIDER_ERROR_CODES.CONNECTION_TIMEOUT,
      'connect',
    );
    expect(scheduler.activeTimers()).toBe(1);
    scheduler.advanceBy(200);
    await expect(p).rejects.toMatchObject({
      providerCode: PROVIDER_ERROR_CODES.CONNECTION_TIMEOUT,
    });
    expect(scheduler.activeTimers()).toBe(0);
  });

  it('supports manual-only controller mode, double-start guard, pause/resume, and cleanup error isolation', async () => {
    // Manual-only (no provider)
    const manualOnly = createConversationController({ schema: DEMO_SCHEMA, sessionId: 'm1' });
    expect(manualOnly.getSnapshot().mode).toBe('manual');
    // Referential snapshot stability required for React useSyncExternalStore
    const snapBefore = manualOnly.getSnapshot();
    expect(manualOnly.getSnapshot()).toBe(snapBefore);
    const startManual = await manualOnly.start();
    expect(startManual.ok).toBe(false);
    expect(manualOnly.getSnapshot()).not.toBe(snapBefore);
    expect(manualOnly.setField('fullName', 'Manual User').ok).toBe(true);
    expect(manualOnly.requestReview().ok).toBe(true);
    expect(manualOnly.confirmReview().ok).toBe(true);
    expect(manualOnly.prepareSubmission().ok).toBe(true);
    await manualOnly.dispose();

    // Failing dispose still marks controller disposed
    const brokenDisposeProvider: ConversationVoiceProvider = {
      id: 'broken-dispose',
      isSimulated: true,
      supportsSpeechRecognition: false,
      capabilities: normalizeCapabilities({ text: true, audio: false, partialTranscript: false }),
      createSession() {
        return {
          subscribe: () => () => undefined,
          connect: async () => Promise.resolve(),
          sendText: async () => Promise.resolve(),
          dispose: async () => Promise.reject(new Error('cleanup boom')),
        };
      },
    };
    const ctrl = createConversationController({
      schema: DEMO_SCHEMA,
      provider: brokenDisposeProvider,
      sessionId: 'bd-1',
    });
    const [s1, s2] = await Promise.all([ctrl.start(), ctrl.start()]);
    expect(s1.ok).toBe(true);
    expect(s2.ok).toBe(true);

    const pauseRes = await ctrl.pause();
    expect(pauseRes.ok).toBe(false);
    if (!pauseRes.ok) {
      expect(pauseRes.error.providerCode).toBe(PROVIDER_ERROR_CODES.RESOURCE_CLEANUP_FAILED);
    }

    expect((await ctrl.resume()).ok).toBe(true);
    const dispRes = await ctrl.dispose();
    expect(dispRes.ok).toBe(false);
    expect(ctrl.getSnapshot().disposed).toBe(true);
  });
});
