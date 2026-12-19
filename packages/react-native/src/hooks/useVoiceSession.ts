import { useContext } from 'react';
import { VOICE_FLOW_ERROR_CODES, VoiceFlowError } from '@shubhamnavadiya/voice-flow-core';
import { VoiceFlowContext } from '../context/VoiceFlowContext.js';
import type { VoiceFormController } from '../types/sdk.types.js';

export function useVoiceSession(explicitController?: VoiceFormController) {
  const fromContext = useContext(VoiceFlowContext);
  const ctrl = explicitController ?? fromContext;
  if (!ctrl) {
    throw new VoiceFlowError(
      VOICE_FLOW_ERROR_CODES.INVALID_TRANSITION,
      'useVoiceSession requires an explicit controller or a parent <VoiceFlowProvider>.',
      { recoverable: false },
    );
  }
  const { snapshot } = ctrl;
  return {
    sessionState: snapshot.sessionState,
    mode: snapshot.mode,
    connected: snapshot.connected,
    providerId: snapshot.providerId,
    isSimulated: snapshot.isSimulated,
    supportsSpeechRecognition: snapshot.supportsSpeechRecognition,
    capabilities: snapshot.capabilities,
    lastError: snapshot.lastError,
    retryAttempt: snapshot.retryAttempt,
    start: () => ctrl.start(),
    pause: () => ctrl.pause(),
    resume: () => ctrl.resume(),
    stop: () => ctrl.stop(),
    cancel: () => ctrl.cancel(),
    switchToManual: () => ctrl.switchToManual(),
  };
}
