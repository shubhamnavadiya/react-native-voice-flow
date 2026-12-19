import {
  normalizeCapabilities,
  type ConversationProviderSession,
  type ConversationVoiceProvider,
  type ExtendedProviderCapabilities,
} from '@voiceflow-rn/core';
import { createMockSession, type MockProviderConfig } from './mock.session.js';

export const ADAPTER_MOCK_CAPABILITIES: ExtendedProviderCapabilities = normalizeCapabilities({
  text: true,
  audio: false,
  partialTranscript: true,
  finalTranscript: true,
  structuredProposals: true,
  contextUpdates: true,
});

export interface AdapterMockInfo {
  readonly name: '@voiceflow-rn/adapter-mock';
  readonly version: '0.0.0';
  readonly status: 'mock-ready';
  readonly isSimulated: true;
  readonly supportsSpeechRecognition: false;
  readonly capabilities: ExtendedProviderCapabilities;
}

export const ADAPTER_MOCK_INFO: AdapterMockInfo = Object.freeze({
  name: '@voiceflow-rn/adapter-mock',
  version: '0.0.0',
  status: 'mock-ready',
  isSimulated: true,
  supportsSpeechRecognition: false,
  capabilities: ADAPTER_MOCK_CAPABILITIES,
});

/**
 * Creates a deterministic, zero-network simulation provider implementing
 * ConversationVoiceProvider. Explicitly does NOT perform real speech recognition.
 */
export function createMockProvider(config: MockProviderConfig = {}): ConversationVoiceProvider {
  const sharedState = { connectAttempt: 0 };
  return Object.freeze({
    id: 'mock',
    isSimulated: true,
    supportsSpeechRecognition: false,
    capabilities: ADAPTER_MOCK_CAPABILITIES,
    createSession(): ConversationProviderSession {
      return createMockSession(config, sharedState);
    },
  });
}
