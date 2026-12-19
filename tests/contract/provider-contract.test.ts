import { describe, expect, it } from 'vitest';
import { VOICE_FLOW_ERROR_CODES, VoiceFlowError, type VoiceProvider } from '@voiceflow-rn/core';
import { createFoundationMockProvider } from '@voiceflow-rn/adapter-mock';

/**
 * Reusable provider contract suite foundation (expanded in Phase 2).
 * Verifies baseline metadata and capability invariants for any VoiceProvider.
 */
function verifyProviderBaselineContract(provider: VoiceProvider): void {
  expect(typeof provider.id).toBe('string');
  expect(provider.id.trim().length).toBeGreaterThan(0);
  expect(typeof provider.capabilities.text).toBe('boolean');
  expect(typeof provider.capabilities.audio).toBe('boolean');
  expect(typeof provider.capabilities.partialTranscript).toBe('boolean');
  expect(typeof provider.createSession).toBe('function');
}

describe('provider contract foundation', () => {
  it('verifies foundation mock provider declares honest capabilities and refuses session creation', () => {
    const provider = createFoundationMockProvider();

    verifyProviderBaselineContract(provider);

    expect(provider.id).toBe('mock');
    expect(provider.capabilities.audio).toBe(false);
    expect(provider.capabilities.partialTranscript).toBe(false);

    expect(() => provider.createSession()).toThrow(VoiceFlowError);

    try {
      provider.createSession();
    } catch (error) {
      expect(error).toBeInstanceOf(VoiceFlowError);
      const vfError = error as VoiceFlowError;
      expect(vfError.code).toBe(VOICE_FLOW_ERROR_CODES.NOT_IMPLEMENTED);
      expect(vfError.recoverable).toBe(false);
    }
  });
});
