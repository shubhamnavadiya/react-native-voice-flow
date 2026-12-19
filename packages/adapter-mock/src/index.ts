import {
  VOICE_FLOW_ERROR_CODES,
  VoiceFlowError,
  type ProviderCapabilities,
  type ProviderSession,
  type VoiceProvider,
} from '@voiceflow-rn/core';

export const ADAPTER_MOCK_CAPABILITIES: ProviderCapabilities = Object.freeze({
  text: true,
  audio: false,
  partialTranscript: false,
});

export interface AdapterMockInfo {
  readonly name: '@voiceflow-rn/adapter-mock';
  readonly version: '0.0.0';
  readonly status: 'foundation-only';
  readonly isSimulated: true;
  readonly supportsSpeechRecognition: false;
  readonly capabilities: ProviderCapabilities;
}

export const ADAPTER_MOCK_INFO: AdapterMockInfo = Object.freeze({
  name: '@voiceflow-rn/adapter-mock',
  version: '0.0.0',
  status: 'foundation-only',
  isSimulated: true,
  supportsSpeechRecognition: false,
  capabilities: ADAPTER_MOCK_CAPABILITIES,
});

/**
 * Phase 0 placeholder provider boundary that fails explicitly rather than
 * pretending to simulate or recognize speech. Full deterministic simulation
 * will be implemented in Phase 2.
 */
export function createFoundationMockProvider(): VoiceProvider {
  return {
    id: 'mock',
    capabilities: ADAPTER_MOCK_CAPABILITIES,
    createSession(): ProviderSession {
      throw new VoiceFlowError(
        VOICE_FLOW_ERROR_CODES.NOT_IMPLEMENTED,
        'Mock provider session is not implemented in Phase 0. Scheduled for Phase 2.',
        { recoverable: false },
      );
    },
  };
}
