import { useContext } from 'react';
import { VoiceFlowError, VOICE_FLOW_ERROR_CODES } from '@shubhamnavadiya/voice-flow-core';
import { VoiceFlowContext } from '../context/VoiceFlowContext.js';
import type { VoiceFormController } from '../types/sdk.types.js';

/**
 * Returns the nearest VoiceFormController from VoiceFlowProvider.
 * Throws a typed VoiceFlowError if mounted outside a provider.
 */
export function useVoiceFlowContext(): VoiceFormController {
  const ctx = useContext(VoiceFlowContext);
  if (!ctx) {
    throw new VoiceFlowError(
      VOICE_FLOW_ERROR_CODES.INVALID_TRANSITION,
      'useVoiceFlowContext must be used inside a <VoiceFlowProvider>.',
      { recoverable: false },
    );
  }
  return ctx;
}
