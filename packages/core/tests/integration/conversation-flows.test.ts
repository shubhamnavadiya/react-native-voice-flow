import { describe, expect, it, vi } from 'vitest';
import {
  CANCELLATION_SCENARIO,
  FIELD_SERVICE_SCENARIO,
  FITNESS_ONBOARDING_SCENARIO,
  REGISTRATION_SCENARIO,
  REVISION_CONFLICT_SCENARIO,
  SENSITIVE_FIELD_SCENARIO,
  createMockProvider,
} from '@shubhamnavadiya/voice-flow-adapter-mock';
import {
  PROVIDER_ERROR_CODES,
  createConversationController,
  defineSchema,
  type ProviderContextUpdatePayload,
  type ProviderSessionContext,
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
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
      nowMs += ms;
      for (const [id, entry] of [...timers.entries()]) {
        if (entry.fireAt <= nowMs) {
          timers.delete(id);
          entry.cb();
        }
      }
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
    },
    activeTimers(): number {
      return timers.size;
    },
  };
}

const REG_SCHEMA = defineSchema({
  id: 'reg-flow',
  version: 1,
  fields: [
    { id: 'fullName', kind: 'string', label: 'Full name', required: true },
    { id: 'email', kind: 'email', label: 'Email', required: true },
    { id: 'city', kind: 'string', label: 'City', required: true },
    { id: 'syntheticSecretRef', kind: 'string', label: 'Secret Ref', sensitive: true },
  ],
});

const FITNESS_SCHEMA = defineSchema({
  id: 'fitness',
  version: 1,
  fields: [
    { id: 'trainingGoal', kind: 'string', label: 'Goal', required: true },
    {
      id: 'experienceLevel',
      kind: 'enum',
      label: 'Level',
      required: true,
      options: ['beginner', 'intermediate', 'advanced'],
    },
    { id: 'trainingDays', kind: 'integer', label: 'Days', required: true, min: 1, max: 7 },
  ],
});

const FIELD_SCHEMA = defineSchema({
  id: 'field-report',
  version: 1,
  fields: [
    { id: 'jobReference', kind: 'string', label: 'Job Ref', required: true },
    { id: 'siteName', kind: 'string', label: 'Site Name', required: true },
    { id: 'issueDescription', kind: 'string', label: 'Description', required: true },
    { id: 'inspectionCompleted', kind: 'boolean', label: 'Completed', required: true },
  ],
});

describe('Phase 2 conversation integration flows', () => {
  it('Flow 1: completes registration conversation with zero network calls', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      throw new Error('Network call forbidden');
    });

    try {
      const provider = createMockProvider({ scenario: REGISTRATION_SCENARIO });
      const ctrl = createConversationController({
        schema: REG_SCHEMA,
        provider,
        sessionId: 'int-1',
      });

      expect((await ctrl.start()).ok).toBe(true);
      expect(ctrl.getSnapshot().isSimulated).toBe(true);
      expect(ctrl.getSnapshot().supportsSpeechRecognition).toBe(false);

      expect((await ctrl.sendText('My name is Alex Example')).ok).toBe(true);
      expect(ctrl.getSnapshot().form.fields.find((f) => f.id === 'fullName')?.value).toBe(
        'Alex Example',
      );
      expect(ctrl.getSnapshot().form.fields.find((f) => f.id === 'fullName')?.status).toBe(
        'proposed',
      );
      expect(ctrl.getSnapshot().transcripts.length).toBe(1);

      expect((await ctrl.sendText('My email is alex@example.com and city is Pune')).ok).toBe(true);
      expect(ctrl.acceptProposal('fullName').ok).toBe(true);
      expect(ctrl.acceptProposal('email').ok).toBe(true);
      expect(ctrl.acceptProposal('city').ok).toBe(true);

      expect(ctrl.requestReview().ok).toBe(true);
      expect(ctrl.confirmReview().ok).toBe(true);

      const sub = ctrl.prepareSubmission();
      expect(sub.ok).toBe(true);
      if (sub.ok) {
        expect(sub.value.values['fullName']).toBe('Alex Example');
        expect(sub.value.values['email']).toBe('alex@example.com');
        expect(sub.value.values['city']).toBe('Pune');
      }

      expect((await ctrl.stop()).ok).toBe(true);
      expect((await ctrl.dispose()).ok).toBe(true);
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('Flow 2: rejects stale delayed proposal after manual user edit', async () => {
    const scheduler = createFakeScheduler();
    const provider = createMockProvider({ scenario: REVISION_CONFLICT_SCENARIO, scheduler });
    const ctrl = createConversationController({
      schema: REG_SCHEMA,
      provider,
      scheduler,
      sessionId: 'int-2',
    });

    expect((await ctrl.start()).ok).toBe(true);
    const sendPromise = ctrl.sendText('Delayed name suggestion');

    // Manual edit happens while delayed proposal is in flight
    expect(ctrl.setField('fullName', 'Manual Override').ok).toBe(true);
    await scheduler.advanceBy(100);
    await sendPromise;

    const field = ctrl.getSnapshot().form.fields.find((f) => f.id === 'fullName');
    expect(field?.value).toBe('Manual Override');
    expect(field?.status).toBe('confirmed');
    expect(ctrl.getSnapshot().warnings.length).toBeGreaterThanOrEqual(1);
    await ctrl.dispose();
  });

  it('Flow 3: retries transient failures up to cap, then preserves state for manual fallback', async () => {
    const scheduler = createFakeScheduler();
    const provider = createMockProvider({
      scheduler,
      connectFailures: [
        {
          code: PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE,
          message: 'Fail 1',
          recoverable: true,
        },
        {
          code: PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE,
          message: 'Fail 2',
          recoverable: true,
        },
        {
          code: PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE,
          message: 'Fail 3',
          recoverable: true,
        },
        {
          code: PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE,
          message: 'Fail 4',
          recoverable: true,
        },
      ],
    });
    const ctrl = createConversationController({
      schema: REG_SCHEMA,
      provider,
      scheduler,
      random: { next: () => 0.5 },
      retryPolicy: { maxRetries: 2, initialDelayMs: 100, maxDelayMs: 500, jitterRatio: 0 },
      sessionId: 'int-3',
    });

    const startPromise = ctrl.start();
    await scheduler.advanceBy(100);
    await scheduler.advanceBy(200);
    const res = await startPromise;

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.providerCode).toBe(PROVIDER_ERROR_CODES.RETRY_EXHAUSTED);
    }
    expect(scheduler.activeTimers()).toBe(0);

    // Manual fallback still works
    expect((await ctrl.switchToManual()).ok).toBe(true);
    expect(ctrl.getSnapshot().mode).toBe('manual');
    expect(ctrl.setField('fullName', 'Manual Fallback').ok).toBe(true);
    expect(ctrl.setField('email', 'manual@example.com').ok).toBe(true);
    expect(ctrl.setField('city', 'Surat').ok).toBe(true);
    expect(ctrl.requestReview().ok).toBe(true);
    expect(ctrl.confirmReview().ok).toBe(true);
    expect(ctrl.prepareSubmission().ok).toBe(true);
    await ctrl.dispose();
  });

  it('Flow 4: cancellation suppresses late proposal and leaves zero active timers', async () => {
    const scheduler = createFakeScheduler();
    const provider = createMockProvider({ scenario: CANCELLATION_SCENARIO, scheduler });
    const ctrl = createConversationController({
      schema: REG_SCHEMA,
      provider,
      scheduler,
      sessionId: 'int-4',
    });

    expect((await ctrl.start()).ok).toBe(true);
    const sendPromise = ctrl.sendText('Slow proposal');
    expect(scheduler.activeTimers()).toBeGreaterThanOrEqual(1);

    await ctrl.stop();
    await scheduler.advanceBy(1000);
    await sendPromise;

    expect(ctrl.getSnapshot().form.fields.find((f) => f.id === 'fullName')?.value).toBeNull();
    expect(scheduler.activeTimers()).toBe(0);
    await ctrl.dispose();
  });

  it('Flow 5: sensitive fields never enter provider context and provider proposals are blocked', async () => {
    const seenContexts: (ProviderSessionContext | ProviderContextUpdatePayload)[] = [];
    const provider = createMockProvider({
      scenario: SENSITIVE_FIELD_SCENARIO,
      onContextReceived: (ctx) => seenContexts.push(ctx),
    });
    const ctrl = createConversationController({
      schema: REG_SCHEMA,
      provider,
      sessionId: 'int-5',
    });

    ctrl.setField('syntheticSecretRef', 'MANUAL-SECRET');
    expect((await ctrl.start()).ok).toBe(true);
    await ctrl.sendText('Try setting sensitive ref to SYNTH-999');

    for (const ctx of seenContexts) {
      expect(ctx.values['syntheticSecretRef']).toBeUndefined();
      if ('fields' in ctx) {
        expect(ctx.fields.some((f) => f.id === 'syntheticSecretRef')).toBe(false);
      }
    }
    expect(ctrl.getSnapshot().form.fields.find((f) => f.id === 'syntheticSecretRef')?.value).toBe(
      'MANUAL-SECRET',
    );
    await ctrl.dispose();
  });

  it('validates fitness onboarding and field service scenarios (including boolean false)', async () => {
    const fitnessCtrl = createConversationController({
      schema: FITNESS_SCHEMA,
      provider: createMockProvider({ scenario: FITNESS_ONBOARDING_SCENARIO }),
      sessionId: 'int-fit',
    });
    expect((await fitnessCtrl.start()).ok).toBe(true);
    await fitnessCtrl.sendText('I want strength training, expert level, 10 days a week');
    expect(fitnessCtrl.getSnapshot().form.isValid).toBe(false);
    await fitnessCtrl.sendText('Correction: intermediate level, 4 days a week');
    expect(fitnessCtrl.acceptProposal('trainingGoal').ok).toBe(true);
    expect(fitnessCtrl.acceptProposal('experienceLevel').ok).toBe(true);
    expect(fitnessCtrl.acceptProposal('trainingDays').ok).toBe(true);
    expect(fitnessCtrl.requestReview().ok).toBe(true);
    expect(fitnessCtrl.confirmReview().ok).toBe(true);
    expect(fitnessCtrl.prepareSubmission().ok).toBe(true);
    await fitnessCtrl.dispose();

    const fieldCtrl = createConversationController({
      schema: FIELD_SCHEMA,
      provider: createMockProvider({ scenario: FIELD_SERVICE_SCENARIO }),
      sessionId: 'int-fs',
    });
    expect((await fieldCtrl.start()).ok).toBe(true);
    await fieldCtrl.sendText('Job FS-101 at North Plant, pump leak, not completed');
    expect(
      fieldCtrl.getSnapshot().form.fields.find((f) => f.id === 'inspectionCompleted')?.value,
    ).toBe(false);
    await fieldCtrl.dispose();
  });

  it('runs 20 repeated session lifecycles cleanly with zero leaked timers', async () => {
    const scheduler = createFakeScheduler();
    for (let i = 0; i < 20; i++) {
      const provider = createMockProvider({ scenario: REGISTRATION_SCENARIO, scheduler });
      const ctrl = createConversationController({
        schema: REG_SCHEMA,
        provider,
        scheduler,
        sessionId: `repeat-${String(i)}`,
      });
      expect((await ctrl.start()).ok).toBe(true);
      await ctrl.sendText('My name is Alex Example');
      await ctrl.stop();
      await ctrl.dispose();
    }
    expect(scheduler.activeTimers()).toBe(0);
  });
});
