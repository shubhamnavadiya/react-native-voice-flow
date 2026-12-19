import { describe, expect, it } from 'vitest';
import {
  PROVIDER_FAILURE_SCENARIO,
  createMockProvider,
  defineMockScenario,
} from '@shubhamnavadiya/voice-flow-adapter-mock';
import {
  PROVIDER_ERROR_CODES,
  createConversationController,
  createFormEngine,
  createManualAbortController,
  defineSchema,
  routeProviderEvent,
  waitWithAbort,
  type SchedulerPort,
  type TimerHandle,
} from '@shubhamnavadiya/voice-flow-core';

function createFakeScheduler(): SchedulerPort & {
  advanceBy(ms: number): Promise<void>;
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
    async advanceBy(ms: number): Promise<void> {
      for (let i = 0; i < 10; i++) await Promise.resolve();
      nowMs += ms;
      for (const [id, entry] of [...timers.entries()]) {
        if (entry.fireAt <= nowMs) {
          timers.delete(id);
          entry.cb();
        }
      }
      for (let i = 0; i < 10; i++) await Promise.resolve();
    },
    activeTimers(): number {
      return timers.size;
    },
  };
}

const SCHEMA = defineSchema({
  id: 'cov-p2',
  version: 1,
  fields: [{ id: 'fullName', kind: 'string', label: 'Full name', required: true }],
});

describe('Phase 2 lifecycle, mock events, and router coverage', () => {
  it('handles non-retryable auth error without retrying and recovers state via manual mode', async () => {
    const provider = createMockProvider({
      connectFailures: [
        {
          code: PROVIDER_ERROR_CODES.PROVIDER_UNAUTHORIZED,
          message: 'Auth failed',
          recoverable: false,
        },
      ],
    });
    const ctrl = createConversationController({
      schema: SCHEMA,
      provider,
      sessionId: 'auth-fail',
    });

    const startRes = await ctrl.start();
    expect(startRes.ok).toBe(false);
    if (!startRes.ok) {
      expect(startRes.error.providerCode).toBe(PROVIDER_ERROR_CODES.PROVIDER_UNAUTHORIZED);
    }
    expect(ctrl.getSnapshot().retryAttempt).toBe(0);
    expect((await ctrl.sendText('hi')).ok).toBe(false);
    await ctrl.dispose();
  });

  it('exercises warning, error, disconnect reconnect, ended, subscribe/unsubscribe, and rejectProposal', async () => {
    const scheduler = createFakeScheduler();
    const richScenario = defineMockScenario({
      id: 'rich-events',
      steps: [
        {
          input: 'all',
          events: [
            { kind: 'warning', code: 'LOW_CONF', message: 'Synthetic warning' },
            { kind: 'proposal', changes: [{ fieldId: 'fullName', value: 'Temp Name' }] },
            {
              kind: 'error',
              code: PROVIDER_ERROR_CODES.PROVIDER_RATE_LIMITED,
              message: 'Slow down',
              recoverable: true,
              retryAfterMs: 100,
            },
            { kind: 'ended' },
          ],
        },
      ],
    });

    const ctrl = createConversationController({
      schema: SCHEMA,
      provider: createMockProvider({ scenario: richScenario, scheduler }),
      scheduler,
      timeoutPolicy: { maxSessionDurationMs: 5000 },
      sessionId: 'rich-1',
    });

    let notifications = 0;
    const off = ctrl.subscribe(() => {
      notifications += 1;
    });

    expect((await ctrl.start()).ok).toBe(true);
    await ctrl.sendText('all');
    expect(ctrl.getSnapshot().warnings.length).toBeGreaterThanOrEqual(1);
    expect(ctrl.getSnapshot().sessionState).toBe('ended');
    expect(notifications).toBeGreaterThan(0);

    off();
    off();

    // Restart after ended resets and allows manual clear/reject checks
    expect((await ctrl.start()).ok).toBe(true);
    expect(ctrl.setField('fullName', 'Manual').ok).toBe(true);
    expect(ctrl.clearField('fullName').ok).toBe(true);
    expect(ctrl.rejectProposal('fullName').ok).toBe(false);

    // Trigger max session duration auto-stop
    await scheduler.advanceBy(5000);
    expect(ctrl.getSnapshot().sessionState).toBe('ended');
    await ctrl.dispose();

    // Operations on disposed controller fail safely
    expect((await ctrl.start()).ok).toBe(false);
    expect((await ctrl.sendText('x')).ok).toBe(false);
    expect((await ctrl.pause()).ok).toBe(false);
    expect((await ctrl.resume()).ok).toBe(false);
    expect((await ctrl.stop()).ok).toBe(false);
    expect((await ctrl.switchToManual()).ok).toBe(false);
    expect((await ctrl.dispose()).ok).toBe(true);
  });

  it('exercises provider failure disconnect + fatal error events and mock disposed session guards', async () => {
    const scheduler = createFakeScheduler();
    const ctrl = createConversationController({
      schema: SCHEMA,
      provider: createMockProvider({ scenario: PROVIDER_FAILURE_SCENARIO, scheduler }),
      scheduler,
      sessionId: 'pf-1',
    });

    const observedErrorCodes: string[] = [];
    ctrl.subscribe((snap) => {
      if (snap.lastError) {
        observedErrorCodes.push(snap.lastError.providerCode);
      }
    });

    expect((await ctrl.start()).ok).toBe(true);
    await ctrl.sendText('Simulate disconnect');
    await scheduler.advanceBy(10);
    expect(observedErrorCodes).toContain(PROVIDER_ERROR_CODES.SESSION_DISCONNECTED);
    expect(ctrl.getSnapshot().connected).toBe(true);

    await ctrl.sendText('Simulate fatal error');
    expect(ctrl.getSnapshot().lastError?.recoverable).toBe(false);
    await ctrl.dispose();

    // Direct mock session guards
    const mockProv = createMockProvider({ failOnDispose: true });
    const session = mockProv.createSession();
    const abortCtrl = createManualAbortController();
    await expect(session.sendText?.('x', 0, abortCtrl.signal)).rejects.toMatchObject({
      providerCode: PROVIDER_ERROR_CODES.PROVIDER_NOT_CONNECTED,
    });
    await expect(
      session.updateContext?.(
        { sessionId: 's', generation: 0, revision: 0, values: {}, missingFieldIds: [] },
        abortCtrl.signal,
      ),
    ).rejects.toMatchObject({
      providerCode: PROVIDER_ERROR_CODES.PROVIDER_NOT_CONNECTED,
    });
    await expect(session.dispose()).rejects.toThrow();
    await expect(
      session.connect(
        {
          contextVersion: 1,
          sessionId: 's',
          generation: 0,
          schemaId: 'cov-p2',
          schemaVersion: 1,
          revision: 0,
          locale: 'en-US',
          fields: [],
          values: {},
          missingFieldIds: [],
        },
        abortCtrl.signal,
      ),
    ).rejects.toMatchObject({
      providerCode: PROVIDER_ERROR_CODES.SESSION_DISPOSED,
    });
  });

  it('routes every normalized event type cleanly and handles immediate waitWithAbort outcomes', async () => {
    const engine = createFormEngine({ schema: SCHEMA, sessionId: 'r-all' });
    const seen: string[] = [];
    const routerCtx = {
      engine,
      activeSessionId: 'r-all',
      activeGeneration: 0,
      limits: {
        maxFields: 100,
        maxIdLength: 256,
        maxLabelLength: 256,
        maxStringValueLength: 4096,
        maxPayloadBytes: 65536,
        maxEventIdCache: 200,
      },
      onPartialTranscript: () => seen.push('partial'),
      onFinalTranscript: () => seen.push('final'),
      onMessage: () => seen.push('message'),
      onWarning: () => seen.push('warning'),
      onProviderStatus: (s: string) => seen.push(`status:${s}`),
      onConnected: () => seen.push('connected'),
      onDisconnected: () => seen.push('disconnected'),
      onError: () => seen.push('error'),
      onEnded: () => seen.push('ended'),
      onProposalRejected: () => seen.push('rejected'),
    };

    expect(
      routeProviderEvent({ type: 'connecting', sessionId: 'r-all', generation: 0 }, routerCtx)
        .handled,
    ).toBe(true);
    expect(
      routeProviderEvent({ type: 'connected', sessionId: 'r-all', generation: 0 }, routerCtx)
        .handled,
    ).toBe(true);
    expect(
      routeProviderEvent(
        { type: 'status', sessionId: 'r-all', generation: 0, state: 'busy' },
        routerCtx,
      ).handled,
    ).toBe(true);
    expect(
      routeProviderEvent(
        { type: 'disconnected', sessionId: 'r-all', generation: 0, recoverable: true },
        routerCtx,
      ).handled,
    ).toBe(true);
    expect(
      routeProviderEvent(
        { type: 'warning', sessionId: 'r-all', generation: 0, code: 'W1', message: 'warn' },
        routerCtx,
      ).handled,
    ).toBe(true);
    expect(
      routeProviderEvent(
        {
          type: 'error',
          sessionId: 'r-all',
          generation: 0,
          code: PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE,
          message: 'err',
          recoverable: true,
        },
        routerCtx,
      ).handled,
    ).toBe(true);
    expect(
      routeProviderEvent({ type: 'ended', sessionId: 'r-all', generation: 0 }, routerCtx).handled,
    ).toBe(true);

    expect(seen).toEqual([
      'status:busy',
      'connected',
      'status:busy',
      'disconnected',
      'warning',
      'error',
      'ended',
    ]);

    const scheduler = createFakeScheduler();
    const aborted = createManualAbortController();
    aborted.abort();
    expect(await waitWithAbort(50, scheduler, aborted.signal)).toBe(false);
    expect(await waitWithAbort(0, scheduler, createManualAbortController().signal)).toBe(true);
    engine.dispose();
  });
});
