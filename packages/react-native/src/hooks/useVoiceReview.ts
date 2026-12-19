import { useContext } from 'react';
import { VOICE_FLOW_ERROR_CODES, VoiceFlowError } from '@shubhamnavadiya/voice-flow-core';
import { VoiceFlowContext } from '../context/VoiceFlowContext.js';
import type { VoiceFormController } from '../types/sdk.types.js';

export function useVoiceReview(explicitController?: VoiceFormController) {
  const fromContext = useContext(VoiceFlowContext);
  const ctrl = explicitController ?? fromContext;
  if (!ctrl) {
    throw new VoiceFlowError(
      VOICE_FLOW_ERROR_CODES.INVALID_TRANSITION,
      'useVoiceReview requires an explicit controller or a parent <VoiceFlowProvider>.',
      { recoverable: false },
    );
  }
  const { form } = ctrl.snapshot;
  return {
    reviewState: form.reviewState,
    reviewRevision: form.reviewRevision,
    confirmedRevision: form.confirmedRevision,
    reviewSnapshot: form.reviewSnapshot,
    missingFieldIds: ctrl.missingFieldIds,
    invalidFieldIds: ctrl.invalidFieldIds,
    pendingProposalFieldIds: ctrl.pendingProposalFieldIds,
    hasInvalidDrafts: ctrl.hasInvalidDrafts,
    canConfirmReview: ctrl.canConfirmReview,
    canSubmit: ctrl.canSubmit,
    requestReview: () => ctrl.requestReview(),
    confirmReview: () => ctrl.confirmReview(),
    submit: () => ctrl.submit(),
  };
}
