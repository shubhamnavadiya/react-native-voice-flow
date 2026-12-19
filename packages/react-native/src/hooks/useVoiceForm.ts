import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  createConversationController,
  defineSchema,
  type CompiledSchema,
  type ConversationController,
  type FormSchema,
  type PreparedSubmission,
  type Result,
  type Scalar,
} from '@shubhamnavadiya/voice-flow-core';
import { useAppStateLifecycle } from '../lifecycle/useAppStateLifecycle.js';
import { resolveStrings, translateErrorCode } from '../localization/strings.js';
import { resolveTheme } from '../theme/theme.utils.js';
import type {
  FieldDraftState,
  SubmissionPhase,
  UseVoiceFormOptions,
  VoiceFormController,
} from '../types/sdk.types.js';

function ensureCompiledSchema<TSchema extends FormSchema>(
  schema: CompiledSchema<TSchema> | TSchema,
): CompiledSchema {
  if ('fieldsById' in schema && 'fieldOrder' in schema) {
    return schema;
  }
  return defineSchema(schema);
}

/**
 * Primary headless React Native hook binding React components to the
 * authoritative Phase 1 FormEngine and Phase 2 ConversationController
 * via useSyncExternalStore (zero duplicate state stores).
 *
 * Ownership rules:
 * - When `options.controller` is supplied (host-owned), the hook NEVER disposes it.
 * - When created internally (SDK-owned), the hook disposes it on unmount and
 *   handles React Strict Mode setup-cleanup-setup safely.
 */
export function useVoiceForm<TSchema extends FormSchema = FormSchema>(
  options: UseVoiceFormOptions<TSchema>,
): VoiceFormController {
  const onSubmitRef = useRef(options.onSubmit);
  const onErrorRef = useRef(options.onError);
  const onCompleteRef = useRef(options.onComplete);
  onSubmitRef.current = options.onSubmit;
  onErrorRef.current = options.onError;
  onCompleteRef.current = options.onComplete;

  const isHostOwned = options.controller !== undefined;
  const configKey = options.configKey ?? 'default';

  const compiledSchemaRef = useRef<{ key: string; schema: CompiledSchema } | null>(null);
  if (compiledSchemaRef.current?.key !== configKey) {
    compiledSchemaRef.current = {
      key: configKey,
      schema: ensureCompiledSchema(options.schema),
    };
  }
  const compiledSchema = compiledSchemaRef.current.schema;

  // Manage controller instance lifecycle without recreating on ordinary re-renders.
  const ownedRef = useRef<{ key: string; ctrl: ConversationController } | null>(null);
  const activeController: ConversationController = useMemo(() => {
    if (options.controller) {
      return options.controller;
    }
    if (ownedRef.current?.key === configKey && !ownedRef.current.ctrl.getSnapshot().disposed) {
      return ownedRef.current.ctrl;
    }
    const created = createConversationController({
      schema: compiledSchema,
      ...(options.provider !== undefined ? { provider: options.provider } : {}),
      ...(options.locale !== undefined ? { locale: options.locale } : {}),
      ...(options.limits !== undefined ? { limits: options.limits } : {}),
      ...(options.phonePolicy !== undefined ? { phonePolicy: options.phonePolicy } : {}),
      ...(options.proposalPolicy !== undefined ? { proposalPolicy: options.proposalPolicy } : {}),
      ...(options.validatorRegistry !== undefined
        ? { validatorRegistry: options.validatorRegistry }
        : {}),
    });
    ownedRef.current = { key: configKey, ctrl: created };
    return created;
  }, [options.controller, configKey]);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Dispose SDK-owned controller only when truly unmounting or configKey changes.
  // Deferred via microtask so React 19 Strict Mode setup-cleanup-setup sets
  // mountedRef back to true before the microtask runs and keeps the active instance alive.
  useEffect(() => {
    if (isHostOwned) {
      return;
    }
    const current = activeController;
    return () => {
      void Promise.resolve().then(() => {
        if (!mountedRef.current) {
          void current.dispose();
        }
      });
    };
  }, [isHostOwned, activeController]);

  const subscribe = useCallback(
    (onStoreChange: () => void) => activeController.subscribe(onStoreChange),
    [activeController],
  );
  const getSnapshot = useCallback(() => activeController.getSnapshot(), [activeController]);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const [drafts, setDrafts] = useState<Readonly<Record<string, FieldDraftState>>>({});
  const [submissionPhase, setSubmissionPhase] = useState<SubmissionPhase>('idle');
  const [submissionError, setSubmissionError] = useState<string | undefined>(undefined);
  const [lastSubmission, setLastSubmission] = useState<PreparedSubmission | undefined>(undefined);
  const submitInFlightRef = useRef(false);

  const theme = useMemo(
    () => resolveTheme(options.theme ?? 'light', options.themeOverride),
    [options.theme, options.themeOverride],
  );
  const strings = useMemo(() => resolveStrings(options.strings), [options.strings]);
  const locale = options.locale ?? 'en-US';

  const hasInvalidDrafts = useMemo(() => Object.values(drafts).some((d) => d.invalid), [drafts]);

  // Reset ephemeral UI state when revision invalidates confirmation.
  useEffect(() => {
    if (snapshot.form.reviewState !== 'confirmed' && submissionPhase === 'error') {
      setSubmissionError(undefined);
      setSubmissionPhase('idle');
    }
  }, [snapshot.form.reviewState, submissionPhase]);

  useAppStateLifecycle({
    enabled: options.pauseOnBackground ?? true,
    onBackground: () => {
      if (activeController.getSnapshot().connected) {
        void activeController.pause();
      }
    },
  });

  const setDraft = useCallback(
    (fieldId: string, rawText: string, invalid: boolean, errorCode?: string) => {
      setDrafts((prev) => ({
        ...prev,
        [fieldId]: {
          rawText,
          invalid,
          ...(errorCode !== undefined ? { errorCode } : {}),
        },
      }));
    },
    [],
  );

  const clearDraft = useCallback((fieldId: string) => {
    setDrafts((prev) => {
      if (!(fieldId in prev)) return prev;
      const next = { ...prev };
      Reflect.deleteProperty(next, fieldId);
      return next;
    });
  }, []);

  const missingFieldIds = useMemo(
    () =>
      snapshot.form.fields
        .filter((f) => {
          const spec = compiledSchema.fieldsById.get(f.id);
          return Boolean(spec?.required) && (f.status === 'empty' || f.value === null);
        })
        .map((f) => f.id),
    [snapshot.form.fields, compiledSchema],
  );

  const pendingProposalFieldIds = useMemo(
    () => snapshot.form.fields.filter((f) => f.status === 'proposed').map((f) => f.id),
    [snapshot.form.fields],
  );

  const invalidFieldIds = useMemo(
    () =>
      snapshot.form.fields
        .filter((f) => f.status === 'invalid' || f.errors.length > 0)
        .map((f) => f.id),
    [snapshot.form.fields],
  );

  const canConfirmReview =
    snapshot.form.reviewState === 'review' &&
    snapshot.form.reviewRevision === snapshot.form.revision &&
    missingFieldIds.length === 0 &&
    invalidFieldIds.length === 0 &&
    pendingProposalFieldIds.length === 0 &&
    !hasInvalidDrafts;

  const canSubmit =
    snapshot.form.reviewState === 'confirmed' &&
    snapshot.form.confirmedRevision === snapshot.form.revision &&
    missingFieldIds.length === 0 &&
    invalidFieldIds.length === 0 &&
    pendingProposalFieldIds.length === 0 &&
    !hasInvalidDrafts &&
    submissionPhase !== 'submitting' &&
    !snapshot.form.cancelled &&
    !snapshot.disposed;

  const start = useCallback(async () => {
    const res = await activeController.start();
    if (!res.ok) onErrorRef.current?.(res.error);
    return res;
  }, [activeController]);

  const stop = useCallback(async () => {
    const res = await activeController.stop();
    if (!res.ok) onErrorRef.current?.(res.error);
    return res;
  }, [activeController]);

  const pause = useCallback(async () => {
    const res = await activeController.pause();
    if (!res.ok) onErrorRef.current?.(res.error);
    return res;
  }, [activeController]);

  const resume = useCallback(async () => {
    const res = await activeController.resume();
    if (!res.ok) onErrorRef.current?.(res.error);
    return res;
  }, [activeController]);

  const cancel = useCallback(async () => {
    const res = await activeController.stop();
    if (mountedRef.current) {
      setDrafts({});
      setSubmissionPhase('idle');
      setSubmissionError(undefined);
    }
    return res;
  }, [activeController]);

  const switchToManual = useCallback(async () => {
    const res = await activeController.switchToManual();
    if (!res.ok) onErrorRef.current?.(res.error);
    return res;
  }, [activeController]);

  const sendText = useCallback(
    async (input: string) => {
      const res = await activeController.sendText(input);
      if (!res.ok) onErrorRef.current?.(res.error);
      return res;
    },
    [activeController],
  );

  const setField = useCallback(
    (fieldId: string, value: Scalar | undefined) => {
      const res = activeController.setField(fieldId, value);
      if (!res.ok) onErrorRef.current?.(res.error);
      return res;
    },
    [activeController],
  );

  const clearField = useCallback(
    (fieldId: string) => {
      clearDraft(fieldId);
      const res = activeController.clearField(fieldId);
      if (!res.ok) onErrorRef.current?.(res.error);
      return res;
    },
    [activeController, clearDraft],
  );

  const confirmField = useCallback(
    (fieldId: string) => {
      clearDraft(fieldId);
      const res = activeController.acceptProposal(fieldId);
      if (!res.ok) onErrorRef.current?.(res.error);
      return res;
    },
    [activeController, clearDraft],
  );

  const rejectProposal = useCallback(
    (fieldId: string) => {
      clearDraft(fieldId);
      const res = activeController.rejectProposal(fieldId);
      if (!res.ok) onErrorRef.current?.(res.error);
      return res;
    },
    [activeController, clearDraft],
  );

  const requestReview = useCallback(() => {
    const res = activeController.requestReview();
    if (!res.ok) onErrorRef.current?.(res.error);
    return res;
  }, [activeController]);

  const confirmReview = useCallback(() => {
    const res = activeController.confirmReview();
    if (!res.ok) onErrorRef.current?.(res.error);
    return res;
  }, [activeController]);

  const submit = useCallback(async (): Promise<
    Result<PreparedSubmission, { readonly code: string; readonly message: string }>
  > => {
    if (submitInFlightRef.current) {
      return {
        ok: false,
        error: { code: 'SUBMISSION_IN_FLIGHT', message: 'Submission already in progress.' },
      };
    }

    if (hasInvalidDrafts) {
      return {
        ok: false,
        error: { code: 'INVALID_DRAFT', message: strings.draftInvalidNotice },
      };
    }

    const prepared = activeController.prepareSubmission();
    if (!prepared.ok) {
      const msg = translateErrorCode(strings, prepared.error.detailCode);
      setSubmissionError(msg);
      setSubmissionPhase('error');
      onErrorRef.current?.(prepared.error);
      return { ok: false, error: { code: prepared.error.detailCode, message: msg } };
    }

    if (!onSubmitRef.current) {
      setLastSubmission(prepared.value);
      setSubmissionPhase('success');
      setSubmissionError(undefined);
      onCompleteRef.current?.(prepared.value);
      return { ok: true, value: prepared.value };
    }

    submitInFlightRef.current = true;
    setSubmissionPhase('submitting');
    setSubmissionError(undefined);

    try {
      const hostRes = await onSubmitRef.current(prepared.value);
      if (!mountedRef.current) {
        return {
          ok: false,
          error: { code: 'UNMOUNTED', message: 'Component unmounted before submission finished.' },
        };
      }
      if (!hostRes.ok) {
        const msg = hostRes.error.message || 'Submission failed.';
        setSubmissionPhase('error');
        setSubmissionError(msg);
        return {
          ok: false,
          error: { code: hostRes.error.code ?? 'HOST_SUBMIT_FAILED', message: msg },
        };
      }
      setLastSubmission(prepared.value);
      setSubmissionPhase('success');
      setSubmissionError(undefined);
      onCompleteRef.current?.(prepared.value);
      return { ok: true, value: prepared.value };
    } catch {
      if (mountedRef.current) {
        const msg = 'Submission failed due to an unexpected host error.';
        setSubmissionPhase('error');
        setSubmissionError(msg);
      }
      return {
        ok: false,
        error: { code: 'HOST_SUBMIT_FAILED', message: 'Submission failed.' },
      };
    } finally {
      submitInFlightRef.current = false;
    }
  }, [activeController, hasInvalidDrafts, strings]);

  const reset = useCallback(async () => {
    await activeController.stop();
    if (mountedRef.current) {
      setDrafts({});
      setSubmissionPhase('idle');
      setSubmissionError(undefined);
      setLastSubmission(undefined);
    }
  }, [activeController]);

  return {
    schema: compiledSchema,
    controller: activeController,
    snapshot,
    theme,
    strings,
    locale,
    drafts,
    hasInvalidDrafts,
    submissionPhase,
    submissionError,
    lastSubmission,
    missingFieldIds,
    pendingProposalFieldIds,
    invalidFieldIds,
    canConfirmReview,
    canSubmit,
    setDraft,
    clearDraft,
    start,
    stop,
    pause,
    resume,
    cancel,
    switchToManual,
    sendText,
    setField,
    clearField,
    confirmField,
    rejectProposal,
    requestReview,
    confirmReview,
    submit,
    reset,
  };
}
