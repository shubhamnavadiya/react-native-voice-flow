import { useCallback, useContext, useMemo } from 'react';
import {
  VOICE_FLOW_ERROR_CODES,
  VoiceFlowError,
  type CoreFieldState,
  type FieldSpec,
  type Scalar,
} from '@shubhamnavadiya/voice-flow-core';
import { VoiceFlowContext } from '../context/VoiceFlowContext.js';
import { translateErrorCode } from '../localization/strings.js';
import type { FieldDraftState, VoiceFormController } from '../types/sdk.types.js';

export interface UseVoiceFieldResult {
  readonly spec: FieldSpec | undefined;
  readonly field: CoreFieldState | undefined;
  readonly draft: FieldDraftState | undefined;
  readonly required: boolean;
  readonly hasPendingProposal: boolean;
  readonly errorMessages: readonly string[];
  setValue(value: Scalar | undefined): void;
  clear(): void;
  confirm(): void;
  reject(): void;
}

export function useVoiceField(
  fieldId: string,
  explicitController?: VoiceFormController,
): UseVoiceFieldResult {
  const fromContext = useContext(VoiceFlowContext);
  const ctxController = explicitController ?? fromContext;
  if (!ctxController) {
    throw new VoiceFlowError(
      VOICE_FLOW_ERROR_CODES.INVALID_TRANSITION,
      'useVoiceField requires an explicit controller or a parent <VoiceFlowProvider>.',
      { recoverable: false },
    );
  }
  const spec = ctxController.schema.fieldsById.get(fieldId);
  const field = useMemo(
    () => ctxController.snapshot.form.fields.find((f) => f.id === fieldId),
    [ctxController.snapshot.form.fields, fieldId],
  );
  const draft = ctxController.drafts[fieldId];

  const errorMessages = useMemo(() => {
    const msgs = (field?.errors ?? []).map((e) =>
      translateErrorCode(ctxController.strings, e.code),
    );
    if (draft?.invalid && draft.errorCode) {
      msgs.push(translateErrorCode(ctxController.strings, draft.errorCode));
    }
    return Object.freeze(msgs);
  }, [field?.errors, draft, ctxController.strings]);

  const setValue = useCallback(
    (value: Scalar | undefined) => {
      ctxController.setField(fieldId, value);
    },
    [ctxController, fieldId],
  );

  const clear = useCallback(() => {
    ctxController.clearField(fieldId);
  }, [ctxController, fieldId]);

  const confirm = useCallback(() => {
    ctxController.confirmField(fieldId);
  }, [ctxController, fieldId]);

  const reject = useCallback(() => {
    ctxController.rejectProposal(fieldId);
  }, [ctxController, fieldId]);

  return {
    spec,
    field,
    draft,
    required: Boolean(spec?.required),
    hasPendingProposal: field?.status === 'proposed',
    errorMessages,
    setValue,
    clear,
    confirm,
    reject,
  };
}
