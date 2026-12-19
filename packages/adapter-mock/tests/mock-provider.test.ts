import { describe, expect, it, vi } from 'vitest';
import {
  MOCK_SCENARIO_LIMITS,
  REGISTRATION_SCENARIO,
  createMockProvider,
  defineMockScenario,
  normalizeMockInput,
  parseMockScenario,
} from '@shubhamnavadiya/voice-flow-adapter-mock';
import {
  PROVIDER_ERROR_CODES,
  createManualAbortController,
  defineSchema,
  projectProviderContext,
  type NormalizedProviderEvent,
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

const TEST_SCHEMA = defineSchema({
  id: 'mock-test',
  version: 1,
  fields: [{ id: 'fullName', kind: 'string', label: 'Full name', required: true }],
});

function makeContext(sessionId = 's1', generation = 0) {
  const res = projectProviderContext(
    TEST_SCHEMA,
    {
      schemaId: 'mock-test',
      schemaVersion: 1,
      sessionId,
      generation,
      sessionState: 'starting',
      cancelled: false,
      disposed: false,
      revision: 0,
      fields: [],
      progress: { totalRequired: 1, completedRequired: 0, percentage: 0 },
      isValid: false,
      reviewState: 'editing',
      reviewRevision: undefined,
      confirmedRevision: undefined,
      reviewSnapshot: undefined,
      submissionStatus: 'idle',
      preparedSubmission: undefined,
    },
    ['fullName'],
  );
  if (!res.ok) throw res.error;
  return res.value;
}

describe('@shubhamnavadiya/voice-flow-adapter-mock', () => {
  it('validates mock scenario definitions strictly and normalizes inputs', () => {
    expect(normalizeMockInput('  My   NAME is  Alex ')).toBe('my name is alex');
    expect(parseMockScenario({ id: '', steps: [] }).ok).toBe(false);
    expect(parseMockScenario({ id: 'empty', steps: [] }).ok).toBe(false);
    expect(
      parseMockScenario({
        id: 'dup',
        steps: [
          { input: 'Hello', events: [{ kind: 'message', text: 'a' }] },
          { input: '  hello ', events: [{ kind: 'message', text: 'b' }] },
        ],
      }).ok,
    ).toBe(false);
    expect(
      parseMockScenario({
        id: 'bad-delay',
        steps: [
          {
            input: 'x',
            events: [
              { kind: 'message', text: 'a', delayMs: MOCK_SCENARIO_LIMITS.MAX_DELAY_MS + 1 },
            ],
          },
        ],
      }).ok,
    ).toBe(false);
    expect(() =>
      defineMockScenario({
        id: 'bad-proposal',
        steps: [{ input: 'x', events: [{ kind: 'proposal', changes: [] }] }],
      }),
    ).toThrow();
  });

  it('emits deterministic scripted events, handles unmatched input, and makes zero network calls', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      throw new Error('Network call forbidden in mock provider');
    });

    try {
      const provider = createMockProvider({ scenario: REGISTRATION_SCENARIO });
      const session = provider.createSession();
      const events: NormalizedProviderEvent[] = [];
      session.subscribe((e) => events.push(e));
      const ctrl = createManualAbortController();

      await session.connect(makeContext(), ctrl.signal);
      await session.sendText?.('  my name IS   Alex Example ', 0, ctrl.signal);
      expect(events.map((e) => e.type)).toEqual([
        'connecting',
        'connected',
        'status',
        'partialTranscript',
        'finalTranscript',
        'proposal',
        'message',
      ]);

      await session.sendText?.('unmatched utterance', 1, ctrl.signal);
      const lastEvent = events[events.length - 1];
      expect(lastEvent?.type).toBe('message');

      // Audio unsupported
      await expect(session.startAudio?.(ctrl.signal)).rejects.toMatchObject({
        providerCode: PROVIDER_ERROR_CODES.UNSUPPORTED_CAPABILITY,
      });
      await expect(session.stopAudio?.()).rejects.toMatchObject({
        providerCode: PROVIDER_ERROR_CODES.UNSUPPORTED_CAPABILITY,
      });

      await session.dispose();
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('supports simulated latency with fake scheduler and cancels cleanly with zero leaked timers', async () => {
    const scheduler = createFakeScheduler();
    const slowScenario = defineMockScenario({
      id: 'slow',
      steps: [
        {
          input: 'go',
          events: [{ kind: 'message', text: 'done', delayMs: 250 }],
        },
      ],
    });

    const provider = createMockProvider({
      scenario: slowScenario,
      scheduler,
      connectDelayMs: 100,
    });
    const session = provider.createSession();
    const ctrl = createManualAbortController();

    const connectPromise = session.connect(makeContext(), ctrl.signal);
    expect(scheduler.activeTimers()).toBe(1);
    scheduler.advanceBy(100);
    await connectPromise;
    expect(scheduler.activeTimers()).toBe(0);

    const sendPromise = session.sendText?.('go', 0, ctrl.signal);
    expect(scheduler.activeTimers()).toBe(1);
    ctrl.abort();
    await expect(sendPromise).rejects.toMatchObject({
      providerCode: PROVIDER_ERROR_CODES.SESSION_CANCELLED,
    });
    expect(scheduler.activeTimers()).toBe(0);
    await session.dispose();
  });
});
