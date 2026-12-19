import { describe, expect, it } from 'vitest';
import {
  PROVIDER_ERROR_CODES,
  ProviderSdkError,
  createManualAbortController,
  defineSchema,
  projectProviderContext,
  type ConversationVoiceProvider,
  type NormalizedProviderEvent,
} from '@shubhamnavadiya/voice-flow-core';

export interface ProviderContractOptions {
  readonly name: string;
  readonly createProvider: () => ConversationVoiceProvider;
  readonly sampleTextInput?: string;
}

const CONTRACT_SCHEMA = defineSchema({
  id: 'contract-test-schema',
  version: 1,
  fields: [
    { id: 'fullName', kind: 'string', label: 'Full name', required: true },
    { id: 'email', kind: 'email', label: 'Email', required: false },
  ],
});

/**
 * Reusable, capability-aware provider contract test suite.
 * Future adapters (OpenAI Realtime, LiveKit, Pipecat, etc.) should invoke this
 * suite using offline fixtures before claiming support.
 */
export function registerProviderContractSuite(options: ProviderContractOptions): void {
  describe(`provider contract suite: ${options.name}`, () => {
    it('declares valid identity and accurate boolean capabilities', () => {
      const provider = options.createProvider();
      expect(typeof provider.id).toBe('string');
      expect(provider.id.trim().length).toBeGreaterThan(0);
      expect(typeof provider.isSimulated).toBe('boolean');
      expect(typeof provider.supportsSpeechRecognition).toBe('boolean');
      expect(typeof provider.capabilities.text).toBe('boolean');
      expect(typeof provider.capabilities.audio).toBe('boolean');
      expect(typeof provider.capabilities.partialTranscript).toBe('boolean');
      expect(typeof provider.capabilities.finalTranscript).toBe('boolean');
      expect(typeof provider.capabilities.structuredProposals).toBe('boolean');
      expect(typeof provider.capabilities.contextUpdates).toBe('boolean');
    });

    it('creates independent sessions supporting connect, subscribe, unsubscribe, and idempotent dispose', async () => {
      const provider = options.createProvider();
      const s1 = provider.createSession();
      const s2 = provider.createSession();
      expect(s1).not.toBe(s2);

      const events1: NormalizedProviderEvent[] = [];
      const events2: NormalizedProviderEvent[] = [];
      const unsub1 = s1.subscribe((e) => events1.push(e));
      const unsub2 = s2.subscribe((e) => events2.push(e));

      const ctxRes1 = projectProviderContext(
        CONTRACT_SCHEMA,
        {
          schemaId: CONTRACT_SCHEMA.id,
          schemaVersion: CONTRACT_SCHEMA.version,
          sessionId: 'contract-s1',
          generation: 0,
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
      expect(ctxRes1.ok).toBe(true);
      if (!ctxRes1.ok) return;

      const ctrl = createManualAbortController();
      await s1.connect(ctxRes1.value, ctrl.signal);
      expect(events1.some((e) => e.type === 'connected')).toBe(true);
      expect(events2.length).toBe(0);

      // Idempotent unsubscribe
      unsub1();
      unsub1();
      unsub2();

      // Context update capability check
      if (provider.capabilities.contextUpdates && s1.updateContext) {
        await s1.updateContext(
          {
            sessionId: 'contract-s1',
            generation: 0,
            revision: 1,
            values: { fullName: 'Contract User' },
            missingFieldIds: [],
          },
          ctrl.signal,
        );
      }

      // Text input capability check
      if (provider.capabilities.text && s1.sendText) {
        await s1.sendText(options.sampleTextInput ?? 'Contract input', 1, ctrl.signal);
      }

      // Unsupported audio capability must reject cleanly with UNSUPPORTED_CAPABILITY
      if (!provider.capabilities.audio && s1.startAudio) {
        await expect(s1.startAudio(ctrl.signal)).rejects.toMatchObject({
          providerCode: PROVIDER_ERROR_CODES.UNSUPPORTED_CAPABILITY,
        });
      }

      // Idempotent dispose
      await s1.dispose();
      await s1.dispose();
      await s2.dispose();
    });

    it('rejects connection when signal is already aborted', async () => {
      const provider = options.createProvider();
      const session = provider.createSession();
      const ctrl = createManualAbortController();
      ctrl.abort();

      const ctxRes = projectProviderContext(
        CONTRACT_SCHEMA,
        {
          schemaId: CONTRACT_SCHEMA.id,
          schemaVersion: CONTRACT_SCHEMA.version,
          sessionId: 'contract-abort',
          generation: 0,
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
      expect(ctxRes.ok).toBe(true);
      if (!ctxRes.ok) return;

      await expect(session.connect(ctxRes.value, ctrl.signal)).rejects.toBeInstanceOf(
        ProviderSdkError,
      );
      await session.dispose();
    });
  });
}
