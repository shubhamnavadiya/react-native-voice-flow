import type { FormSchema, Scalar } from '../contracts.js';
import { CORE_ERROR_CODES } from '../errors/error.codes.js';
import {
  ReviewError,
  SubmissionError,
  err,
  type Result,
  type SdkError,
} from '../errors/sdk-error.js';
import { CoreEventBus } from '../events/event.bus.js';
import type { CoreEventListener } from '../events/event.types.js';
import { resolveLimits, type CoreLimits } from '../limits.js';
import {
  createSequentialIdGenerator,
  type ClockPort,
  type IdGeneratorPort,
} from '../ports/core-ports.js';
import type { ProposalPolicy } from '../proposals/proposal.types.js';
import type { ReviewSnapshot } from '../review/review.types.js';
import type { CompiledSchema } from '../schema/schema.types.js';
import { defineSchema } from '../schema/schema.validator.js';
import type { SessionEvent } from '../session/session.machine.js';
import type { PreparedSubmission } from '../submission/submission.types.js';
import type { PhonePolicy, ValidatorRegistryLike } from '../validation/validation.types.js';
import type { FormAction } from './form.actions.js';
import { reduceFormState } from './form.reducer.js';
import {
  buildFormSnapshot,
  selectMissingFields,
  selectValidationErrors,
} from './form.selectors.js';
import { createInitialFormState, type FormSnapshot, type InternalFormState } from './form.state.js';

export interface FormEngineOptions<TSchema extends FormSchema = FormSchema> {
  readonly schema: CompiledSchema<TSchema> | TSchema;
  readonly sessionId?: string;
  readonly limits?: Partial<CoreLimits>;
  readonly phonePolicy?: PhonePolicy;
  readonly validatorRegistry?: ValidatorRegistryLike;
  readonly proposalPolicy?: ProposalPolicy;
  readonly clock?: ClockPort;
  readonly idGenerator?: IdGeneratorPort;
}

export interface FormEngine {
  getSnapshot(): FormSnapshot;
  subscribe(listener: CoreEventListener): () => void;
  setField(fieldId: string, value: Scalar | undefined): Result<FormSnapshot, SdkError>;
  clearField(fieldId: string): Result<FormSnapshot, SdkError>;
  confirmField(fieldId: string): Result<FormSnapshot, SdkError>;
  applyProposal(proposal: unknown): Result<FormSnapshot, SdkError>;
  rejectProposal(fieldId: string): Result<FormSnapshot, SdkError>;
  transitionSession(event: SessionEvent): Result<FormSnapshot, SdkError>;
  getMissingFields(): readonly string[];
  getValidationErrors(): ReturnType<typeof selectValidationErrors>;
  requestReview(): Result<ReviewSnapshot, SdkError>;
  confirmReview(): Result<FormSnapshot, SdkError>;
  prepareSubmission(customIdempotencyKey?: string): Result<PreparedSubmission, SdkError>;
  reset(nextSessionId?: string): Result<FormSnapshot, SdkError>;
  dispose(): void;
}

function isCompiledSchema(value: CompiledSchema | FormSchema): value is CompiledSchema {
  return 'fieldsById' in value && 'fieldOrder' in value;
}

/**
 * Creates an isolated, framework-independent deterministic form engine instance.
 * Contains zero global state, zero network calls, and zero auto-submission paths.
 */
export function createFormEngine<TSchema extends FormSchema = FormSchema>(
  options: FormEngineOptions<TSchema>,
): FormEngine {
  const limits = resolveLimits(options.limits);
  const compiledSchema = isCompiledSchema(options.schema)
    ? options.schema
    : defineSchema(options.schema, { limits });

  const idGenerator = options.idGenerator ?? createSequentialIdGenerator(compiledSchema.id);
  const clock = options.clock;
  const validationOptions = {
    limits,
    ...(options.phonePolicy !== undefined ? { phonePolicy: options.phonePolicy } : {}),
    ...(options.validatorRegistry !== undefined
      ? { validatorRegistry: options.validatorRegistry }
      : {}),
  };

  const initialSessionId = options.sessionId ?? idGenerator.nextId('sess');
  let state: InternalFormState = createInitialFormState(
    compiledSchema,
    initialSessionId,
    0,
    validationOptions,
  );
  let cachedState: InternalFormState | undefined;
  let cachedSnapshot: FormSnapshot | undefined;

  function getCachedSnapshot(): FormSnapshot {
    if (cachedState === state && cachedSnapshot) {
      return cachedSnapshot;
    }
    const next = buildFormSnapshot(state, compiledSchema);
    cachedState = state;
    cachedSnapshot = next;
    return next;
  }

  const bus = new CoreEventBus();
  const reduceContext = {
    schema: compiledSchema,
    limits,
    validationOptions,
    ...(options.proposalPolicy !== undefined ? { proposalPolicy: options.proposalPolicy } : {}),
  };

  const now = (): number | undefined => (clock ? clock.now() : undefined);

  function dispatch(action: FormAction): Result<FormSnapshot, SdkError> {
    const result = reduceFormState(state, action, reduceContext);
    if (!result.ok) {
      bus.emit({
        type: 'error',
        code: result.error.detailCode,
        ...(result.error.fieldId !== undefined ? { fieldId: result.error.fieldId } : {}),
        recoverable: result.error.recoverable,
      });
      return result;
    }

    state = result.value.state;
    for (const event of result.value.events) {
      bus.emit(event);
    }
    return { ok: true, value: getCachedSnapshot() };
  }

  function optionalTimestamp(): { readonly timestamp?: number } {
    const ts = now();
    return ts !== undefined ? { timestamp: ts } : {};
  }

  return {
    getSnapshot(): FormSnapshot {
      return getCachedSnapshot();
    },

    subscribe(listener: CoreEventListener): () => void {
      return bus.subscribe(listener);
    },

    setField(fieldId: string, value: Scalar | undefined): Result<FormSnapshot, SdkError> {
      return dispatch({ type: 'field/set', fieldId, value, ...optionalTimestamp() });
    },

    clearField(fieldId: string): Result<FormSnapshot, SdkError> {
      return dispatch({ type: 'field/clear', fieldId, ...optionalTimestamp() });
    },

    confirmField(fieldId: string): Result<FormSnapshot, SdkError> {
      return dispatch({ type: 'field/confirm', fieldId, ...optionalTimestamp() });
    },

    applyProposal(proposal: unknown): Result<FormSnapshot, SdkError> {
      return dispatch({ type: 'proposal/apply', proposal, ...optionalTimestamp() });
    },

    rejectProposal(fieldId: string): Result<FormSnapshot, SdkError> {
      return dispatch({ type: 'proposal/reject', fieldId, ...optionalTimestamp() });
    },

    transitionSession(event: SessionEvent): Result<FormSnapshot, SdkError> {
      return dispatch({ type: 'session/transition', event, ...optionalTimestamp() });
    },

    getMissingFields(): readonly string[] {
      return selectMissingFields(state, compiledSchema);
    },

    getValidationErrors() {
      return selectValidationErrors(state);
    },

    requestReview(): Result<ReviewSnapshot, SdkError> {
      const res = dispatch({ type: 'review/request', ...optionalTimestamp() });
      if (!res.ok) return res;
      if (!res.value.reviewSnapshot) {
        return err(
          new ReviewError('Review snapshot was not created.', {
            detailCode: CORE_ERROR_CODES.REVIEW_STALE,
          }),
        );
      }
      return { ok: true, value: res.value.reviewSnapshot };
    },

    confirmReview(): Result<FormSnapshot, SdkError> {
      return dispatch({ type: 'review/confirm', ...optionalTimestamp() });
    },

    prepareSubmission(customIdempotencyKey?: string): Result<PreparedSubmission, SdkError> {
      const key =
        customIdempotencyKey ??
        (state.preparedSubmission?.revision === state.revision
          ? state.preparedSubmission.idempotencyKey
          : idGenerator.nextId('sub'));

      const res = dispatch({
        type: 'submission/prepare',
        idempotencyKey: key,
        ...optionalTimestamp(),
      });
      if (!res.ok) return res;
      if (!res.value.preparedSubmission) {
        return err(
          new SubmissionError('Submission payload was not prepared.', {
            detailCode: CORE_ERROR_CODES.SUBMISSION_NOT_CONFIRMED,
          }),
        );
      }
      return { ok: true, value: res.value.preparedSubmission };
    },

    reset(nextSessionId?: string): Result<FormSnapshot, SdkError> {
      return dispatch({
        type: 'session/reset',
        ...(nextSessionId !== undefined ? { sessionId: nextSessionId } : {}),
        ...optionalTimestamp(),
      });
    },

    dispose(): void {
      if (state.disposed) {
        return;
      }
      dispatch({ type: 'session/dispose', ...optionalTimestamp() });
      bus.clear();
    },
  };
}
