import type { Scalar } from '../contracts.js';
import { CORE_ERROR_CODES } from '../errors/error.codes.js';
import {
  LifecycleError,
  ProposalError,
  ReviewError,
  SubmissionError,
  ValidationError,
  err,
  ok,
  type Result,
  type SdkError,
} from '../errors/sdk-error.js';
import type { CoreEvent } from '../events/event.types.js';
import type { CoreFieldState, PriorFieldSnapshot } from '../fields/field.types.js';
import type { CoreLimits } from '../limits.js';
import type { ProposalPolicy } from '../proposals/proposal.types.js';
import { validateProposalEnvelope } from '../proposals/proposal.validator.js';
import type { ReviewSnapshot } from '../review/review.types.js';
import type { CompiledSchema } from '../schema/schema.types.js';
import { transitionSession } from '../session/session.machine.js';
import type { PreparedSubmission } from '../submission/submission.types.js';
import { deepFreeze, hasForbiddenKey, toSafeFrozenRecord } from '../utils/safe-data.js';
import { isValueEmpty } from '../validation/built-in-validators.js';
import { validateFieldValue } from '../validation/validation.engine.js';
import type { ValidationOptions } from '../validation/validation.types.js';
import type { FormAction } from './form.actions.js';
import {
  selectInvalidFields,
  selectMissingFields,
  selectOrderedFields,
  selectPendingProposals,
} from './form.selectors.js';
import { createInitialFormState, type InternalFormState } from './form.state.js';

export interface ReduceContext {
  readonly schema: CompiledSchema;
  readonly limits: CoreLimits;
  readonly validationOptions?: ValidationOptions;
  readonly proposalPolicy?: ProposalPolicy;
}

export interface ReduceSuccess {
  readonly state: InternalFormState;
  readonly events: readonly CoreEvent[];
}

function invalidateReviewIfActive(
  state: InternalFormState,
  nextRevision: number,
  events: CoreEvent[],
): Pick<
  InternalFormState,
  | 'reviewState'
  | 'reviewRevision'
  | 'confirmedRevision'
  | 'reviewSnapshot'
  | 'submissionStatus'
  | 'preparedSubmission'
> {
  if (state.reviewState !== 'editing') {
    events.push({
      type: 'review.invalidated',
      previousRevision: state.confirmedRevision ?? state.reviewRevision ?? state.revision,
      revision: nextRevision,
    });
  }
  return {
    reviewState: 'editing',
    reviewRevision: undefined,
    confirmedRevision: undefined,
    reviewSnapshot: undefined,
    submissionStatus: 'idle',
    preparedSubmission: undefined,
  };
}

function ensureActiveForMutation(state: InternalFormState): Result<true, LifecycleError> {
  if (state.disposed) {
    return err(
      new LifecycleError('Cannot mutate a disposed form engine.', {
        detailCode: CORE_ERROR_CODES.SESSION_DISPOSED,
      }),
    );
  }
  if (state.cancelled || state.sessionState === 'ending' || state.sessionState === 'ended') {
    return err(
      new LifecycleError('Cannot mutate a cancelled or ended session.', {
        detailCode: CORE_ERROR_CODES.SESSION_CANCELLED,
      }),
    );
  }
  return ok(true);
}

function cloneFieldsMap(
  fields: Readonly<Record<string, CoreFieldState>>,
): Record<string, CoreFieldState> {
  const copy: Record<string, CoreFieldState> = Object.create(null) as Record<
    string,
    CoreFieldState
  >;
  for (const key of Object.getOwnPropertyNames(fields)) {
    const field = fields[key];
    if (field) {
      copy[key] = field;
    }
  }
  return copy;
}

function cloneRollbackMap(
  rollbacks: Readonly<Record<string, PriorFieldSnapshot>>,
): Record<string, PriorFieldSnapshot> {
  const copy: Record<string, PriorFieldSnapshot> = Object.create(null) as Record<
    string,
    PriorFieldSnapshot
  >;
  for (const key of Object.getOwnPropertyNames(rollbacks)) {
    const entry = rollbacks[key];
    if (entry) {
      copy[key] = entry;
    }
  }
  return copy;
}

function appendBoundedEventId(
  existing: readonly string[],
  eventId: string,
  maxCacheSize: number,
): readonly string[] {
  const next = [...existing, eventId];
  if (next.length > maxCacheSize) {
    return Object.freeze(next.slice(next.length - maxCacheSize));
  }
  return Object.freeze(next);
}

/**
 * Pure deterministic form reducer.
 * - Never mutates inputs.
 * - Never performs I/O, network requests, random ID generation, or Date.now().
 * - Emits domain event descriptors separately for the engine facade to dispatch.
 */
export function reduceFormState(
  state: InternalFormState,
  action: FormAction,
  context: ReduceContext,
): Result<ReduceSuccess, SdkError> {
  const { schema, limits, validationOptions, proposalPolicy } = context;

  switch (action.type) {
    case 'session/dispose': {
      if (state.disposed) {
        return ok({ state, events: [] });
      }
      const nextState: InternalFormState = Object.freeze({
        ...state,
        sessionState: 'ended',
        disposed: true,
        reviewState: 'editing',
        reviewRevision: undefined,
        confirmedRevision: undefined,
        reviewSnapshot: undefined,
        submissionStatus: 'idle',
        preparedSubmission: undefined,
        lastUpdatedAt: action.timestamp,
      });
      return ok({
        state: nextState,
        events: [
          {
            type: 'session.ended',
            sessionId: state.sessionId,
            generation: state.generation,
          },
        ],
      });
    }

    case 'session/reset': {
      if (state.disposed) {
        return err(
          new LifecycleError('Cannot reset a disposed form engine.', {
            detailCode: CORE_ERROR_CODES.SESSION_DISPOSED,
          }),
        );
      }
      const nextSessionId = action.sessionId ?? state.sessionId;
      const nextState = createInitialFormState(
        schema,
        nextSessionId,
        state.generation + 1,
        validationOptions,
      );
      return ok({
        state: Object.freeze({
          ...nextState,
          lastUpdatedAt: action.timestamp,
        }),
        events: [
          {
            type: 'session.reset',
            sessionId: nextSessionId,
            generation: state.generation + 1,
          },
        ],
      });
    }

    case 'session/transition': {
      if (state.disposed) {
        return err(
          new LifecycleError('Cannot transition a disposed form engine.', {
            detailCode: CORE_ERROR_CODES.SESSION_DISPOSED,
          }),
        );
      }
      const transitioned = transitionSession(state.sessionState, action.event);
      if (!transitioned.ok) {
        return transitioned;
      }

      const nextSessionState = transitioned.value;
      const isCancel = action.event === 'cancel';
      const nextGeneration =
        action.event === 'reconnect' ||
        action.event === 'resume' ||
        (action.event === 'reset' && state.sessionState !== 'idle')
          ? state.generation + 1
          : state.generation;

      const events: CoreEvent[] = [];
      if (nextSessionState !== state.sessionState || nextGeneration !== state.generation) {
        events.push({
          type: 'session.changed',
          from: state.sessionState,
          to: nextSessionState,
          generation: nextGeneration,
        });
      }
      if (nextSessionState === 'ended' && state.sessionState !== 'ended') {
        events.push({
          type: 'session.ended',
          sessionId: state.sessionId,
          generation: nextGeneration,
        });
      }

      const reviewReset =
        isCancel || nextSessionState === 'ending' || nextSessionState === 'ended'
          ? invalidateReviewIfActive(state, state.revision, events)
          : {
              reviewState: state.reviewState,
              reviewRevision: state.reviewRevision,
              confirmedRevision: state.confirmedRevision,
              reviewSnapshot: state.reviewSnapshot,
              submissionStatus: state.submissionStatus,
              preparedSubmission: state.preparedSubmission,
            };

      const nextState: InternalFormState = Object.freeze({
        ...state,
        sessionState: nextSessionState,
        generation: nextGeneration,
        cancelled: state.cancelled || isCancel,
        ...reviewReset,
        lastUpdatedAt: action.timestamp,
      });

      return ok({ state: nextState, events });
    }

    case 'field/set': {
      const guard = ensureActiveForMutation(state);
      if (!guard.ok) return guard;

      if (hasForbiddenKey(action.fieldId)) {
        return err(
          new ValidationError('Forbidden field identifier.', {
            detailCode: CORE_ERROR_CODES.UNSAFE_FIELD_ID,
            recoverable: false,
          }),
        );
      }

      const spec = schema.fieldsById.get(action.fieldId);
      const currentField = state.fields[action.fieldId];
      if (!spec || !currentField) {
        return err(
          new ValidationError('Unknown field identifier.', {
            detailCode: CORE_ERROR_CODES.UNKNOWN_FIELD,
            fieldId: action.fieldId,
          }),
        );
      }

      const validation = validateFieldValue(spec, action.value, spec.optionSet, validationOptions);
      const empty = isValueEmpty(spec, validation.normalizedValue);
      const nextStatus = !validation.valid ? 'invalid' : empty ? 'empty' : 'confirmed';

      const nextField: CoreFieldState = deepFreeze({
        id: spec.id,
        value: validation.normalizedValue,
        status: nextStatus,
        source: 'manual',
        version: currentField.version + 1,
        confirmed: validation.valid && !empty,
        errors: validation.errors,
      });

      const nextFields = cloneFieldsMap(state.fields);
      nextFields[spec.id] = nextField;

      const nextRollbacks = cloneRollbackMap(state.rollbackSnapshots);
      Reflect.deleteProperty(nextRollbacks, spec.id);

      const nextRevision = state.revision + 1;
      const events: CoreEvent[] = [
        { type: 'field.updated', fieldId: spec.id, source: 'manual', revision: nextRevision },
        {
          type: 'field.validated',
          fieldId: spec.id,
          valid: validation.valid,
          errorCodes: Object.freeze(validation.errors.map((e) => e.code)),
        },
      ];
      const reviewReset = invalidateReviewIfActive(state, nextRevision, events);

      return ok({
        state: Object.freeze({
          ...state,
          revision: nextRevision,
          fields: Object.freeze(nextFields),
          rollbackSnapshots: Object.freeze(nextRollbacks),
          ...reviewReset,
          lastUpdatedAt: action.timestamp,
        }),
        events,
      });
    }

    case 'field/clear': {
      const guard = ensureActiveForMutation(state);
      if (!guard.ok) return guard;

      const spec = schema.fieldsById.get(action.fieldId);
      const currentField = state.fields[action.fieldId];
      if (!spec || !currentField) {
        return err(
          new ValidationError('Unknown field identifier.', {
            detailCode: CORE_ERROR_CODES.UNKNOWN_FIELD,
            fieldId: action.fieldId,
          }),
        );
      }

      const nextField: CoreFieldState = deepFreeze({
        id: spec.id,
        value: null,
        status: 'empty',
        source: 'manual',
        version: currentField.version + 1,
        confirmed: false,
        errors: [],
      });

      const nextFields = cloneFieldsMap(state.fields);
      nextFields[spec.id] = nextField;

      const nextRollbacks = cloneRollbackMap(state.rollbackSnapshots);
      Reflect.deleteProperty(nextRollbacks, spec.id);

      const nextRevision = state.revision + 1;
      const events: CoreEvent[] = [
        { type: 'field.cleared', fieldId: spec.id, revision: nextRevision },
      ];
      const reviewReset = invalidateReviewIfActive(state, nextRevision, events);

      return ok({
        state: Object.freeze({
          ...state,
          revision: nextRevision,
          fields: Object.freeze(nextFields),
          rollbackSnapshots: Object.freeze(nextRollbacks),
          ...reviewReset,
          lastUpdatedAt: action.timestamp,
        }),
        events,
      });
    }

    case 'field/confirm': {
      const guard = ensureActiveForMutation(state);
      if (!guard.ok) return guard;

      const spec = schema.fieldsById.get(action.fieldId);
      const currentField = state.fields[action.fieldId];
      if (!spec || !currentField) {
        return err(
          new ValidationError('Unknown field identifier.', {
            detailCode: CORE_ERROR_CODES.UNKNOWN_FIELD,
            fieldId: action.fieldId,
          }),
        );
      }

      const validation = validateFieldValue(
        spec,
        currentField.value,
        spec.optionSet,
        validationOptions,
      );
      if (!validation.valid) {
        return err(
          new ValidationError('Cannot confirm a field with validation errors.', {
            detailCode: validation.errors[0]?.code ?? CORE_ERROR_CODES.INVALID_TYPE,
            fieldId: spec.id,
            issues: validation.errors,
          }),
        );
      }

      const empty = isValueEmpty(spec, validation.normalizedValue);
      const nextField: CoreFieldState = deepFreeze({
        id: spec.id,
        value: validation.normalizedValue,
        status: empty ? 'empty' : 'confirmed',
        ...(currentField.source !== undefined ? { source: currentField.source } : {}),
        version: currentField.version + 1,
        confirmed: !empty,
        errors: [],
      });

      const nextFields = cloneFieldsMap(state.fields);
      nextFields[spec.id] = nextField;

      const nextRollbacks = cloneRollbackMap(state.rollbackSnapshots);
      Reflect.deleteProperty(nextRollbacks, spec.id);

      const nextRevision = state.revision + 1;
      const events: CoreEvent[] = [
        {
          type: 'field.updated',
          fieldId: spec.id,
          source: currentField.source ?? 'manual',
          revision: nextRevision,
        },
      ];
      const reviewReset = invalidateReviewIfActive(state, nextRevision, events);

      return ok({
        state: Object.freeze({
          ...state,
          revision: nextRevision,
          fields: Object.freeze(nextFields),
          rollbackSnapshots: Object.freeze(nextRollbacks),
          ...reviewReset,
          lastUpdatedAt: action.timestamp,
        }),
        events,
      });
    }

    case 'proposal/apply': {
      const guard = ensureActiveForMutation(state);
      if (!guard.ok) return guard;

      const validated = validateProposalEnvelope(action.proposal, {
        schema,
        sessionId: state.sessionId,
        generation: state.generation,
        currentRevision: state.revision,
        processedEventIds: new Set(state.processedEventIds),
        limits,
        ...(proposalPolicy !== undefined ? { policy: proposalPolicy } : {}),
      });
      if (!validated.ok) {
        return validated;
      }

      const envelope = validated.value;
      const nextFields = cloneFieldsMap(state.fields);
      const nextRollbacks = cloneRollbackMap(state.rollbackSnapshots);
      const nextRevision = state.revision + 1;
      const events: CoreEvent[] = [];
      const appliedFieldIds: string[] = [];

      for (const change of envelope.changes) {
        const spec = schema.fieldsById.get(change.fieldId);
        const currentField = state.fields[change.fieldId];
        if (!spec || !currentField) continue;

        // Preserve prior state so rejecting this proposal restores cleanly.
        if (!(spec.id in nextRollbacks)) {
          nextRollbacks[spec.id] = deepFreeze({
            value: currentField.value,
            status: currentField.status,
            ...(currentField.source !== undefined ? { source: currentField.source } : {}),
            confirmed: currentField.confirmed,
            errors: currentField.errors,
          });
        }

        const validation = validateFieldValue(
          spec,
          change.proposedValue,
          spec.optionSet,
          validationOptions,
        );

        const nextField: CoreFieldState = deepFreeze({
          id: spec.id,
          value: validation.normalizedValue,
          status: validation.valid ? 'proposed' : 'invalid',
          source: 'provider',
          version: currentField.version + 1,
          confirmed: false,
          errors: validation.errors,
          pendingProposalEventId: envelope.eventId,
        });

        nextFields[spec.id] = nextField;
        appliedFieldIds.push(spec.id);
        events.push({
          type: 'field.updated',
          fieldId: spec.id,
          source: 'provider',
          revision: nextRevision,
        });
        events.push({
          type: 'field.validated',
          fieldId: spec.id,
          valid: validation.valid,
          errorCodes: Object.freeze(validation.errors.map((e) => e.code)),
        });
      }

      events.push({
        type: 'proposal.accepted',
        eventId: envelope.eventId,
        fieldIds: Object.freeze(appliedFieldIds),
        revision: nextRevision,
      });
      const reviewReset = invalidateReviewIfActive(state, nextRevision, events);

      return ok({
        state: Object.freeze({
          ...state,
          revision: nextRevision,
          fields: Object.freeze(nextFields),
          rollbackSnapshots: Object.freeze(nextRollbacks),
          processedEventIds: appendBoundedEventId(
            state.processedEventIds,
            envelope.eventId,
            limits.maxEventIdCache,
          ),
          ...reviewReset,
          lastUpdatedAt: action.timestamp,
        }),
        events,
      });
    }

    case 'proposal/reject': {
      const guard = ensureActiveForMutation(state);
      if (!guard.ok) return guard;

      const currentField = state.fields[action.fieldId];
      if (!currentField) {
        return err(
          new ProposalError('Unknown field identifier.', {
            detailCode: CORE_ERROR_CODES.UNKNOWN_FIELD,
            fieldId: action.fieldId,
          }),
        );
      }

      if (currentField.pendingProposalEventId === undefined) {
        return err(
          new ProposalError('No pending provider proposal exists for this field.', {
            detailCode: CORE_ERROR_CODES.PROPOSAL_NOT_PENDING,
            fieldId: action.fieldId,
          }),
        );
      }

      const prior = state.rollbackSnapshots[action.fieldId];
      const nextField: CoreFieldState = prior
        ? deepFreeze({
            id: action.fieldId,
            value: prior.value,
            status: prior.status,
            ...(prior.source !== undefined ? { source: prior.source } : {}),
            version: currentField.version + 1,
            confirmed: prior.confirmed,
            errors: prior.errors,
          })
        : deepFreeze({
            id: action.fieldId,
            value: null,
            status: 'empty',
            version: currentField.version + 1,
            confirmed: false,
            errors: [],
          });

      const nextFields = cloneFieldsMap(state.fields);
      nextFields[action.fieldId] = nextField;

      const nextRollbacks = cloneRollbackMap(state.rollbackSnapshots);
      Reflect.deleteProperty(nextRollbacks, action.fieldId);

      const nextRevision = state.revision + 1;
      const events: CoreEvent[] = [
        { type: 'proposal.rejected', fieldId: action.fieldId, revision: nextRevision },
      ];
      const reviewReset = invalidateReviewIfActive(state, nextRevision, events);

      return ok({
        state: Object.freeze({
          ...state,
          revision: nextRevision,
          fields: Object.freeze(nextFields),
          rollbackSnapshots: Object.freeze(nextRollbacks),
          ...reviewReset,
          lastUpdatedAt: action.timestamp,
        }),
        events,
      });
    }

    case 'review/request': {
      const guard = ensureActiveForMutation(state);
      if (!guard.ok) return guard;

      const missingFieldIds = selectMissingFields(state, schema);
      const invalidFieldIds = selectInvalidFields(state);
      const pendingProposalFieldIds = selectPendingProposals(state);

      const snapshot: ReviewSnapshot = deepFreeze({
        schemaId: state.schemaId,
        schemaVersion: state.schemaVersion,
        sessionId: state.sessionId,
        generation: state.generation,
        revision: state.revision,
        fields: selectOrderedFields(state),
        missingFieldIds,
        invalidFieldIds,
        pendingProposalFieldIds,
      });

      const events: CoreEvent[] = [
        { type: 'review.requested', revision: state.revision, reviewState: 'review' },
      ];

      return ok({
        state: Object.freeze({
          ...state,
          reviewState: 'review',
          reviewRevision: state.revision,
          confirmedRevision: undefined,
          reviewSnapshot: snapshot,
          submissionStatus: 'idle',
          preparedSubmission: undefined,
          lastUpdatedAt: action.timestamp,
        }),
        events,
      });
    }

    case 'review/confirm': {
      const guard = ensureActiveForMutation(state);
      if (!guard.ok) return guard;

      if (state.reviewState !== 'review' || state.reviewRevision !== state.revision) {
        return err(
          new ReviewError('Review must be requested for the current revision before confirming.', {
            detailCode: CORE_ERROR_CODES.REVIEW_STALE,
          }),
        );
      }

      const missing = selectMissingFields(state, schema);
      const invalid = selectInvalidFields(state);
      if (missing.length > 0 || invalid.length > 0) {
        return err(
          new ReviewError('Cannot confirm review while required fields are missing or invalid.', {
            detailCode: CORE_ERROR_CODES.REVIEW_INCOMPLETE,
            meta: { missingCount: missing.length, invalidCount: invalid.length },
          }),
        );
      }

      const pending = selectPendingProposals(state);
      if (pending.length > 0) {
        return err(
          new ReviewError(
            'All pending provider proposals must be confirmed or rejected before confirming review.',
            {
              detailCode: CORE_ERROR_CODES.REVIEW_PENDING_PROPOSALS,
              meta: { pendingCount: pending.length },
            },
          ),
        );
      }

      return ok({
        state: Object.freeze({
          ...state,
          reviewState: 'confirmed',
          confirmedRevision: state.revision,
          lastUpdatedAt: action.timestamp,
        }),
        events: [{ type: 'review.confirmed', revision: state.revision }],
      });
    }

    case 'submission/prepare': {
      const guard = ensureActiveForMutation(state);
      if (!guard.ok) return guard;

      if (state.reviewState !== 'confirmed' || state.confirmedRevision !== state.revision) {
        return err(
          new SubmissionError(
            'Current revision must be reviewed and confirmed before submission.',
            {
              detailCode:
                state.reviewState === 'confirmed'
                  ? CORE_ERROR_CODES.SUBMISSION_STALE
                  : CORE_ERROR_CODES.SUBMISSION_NOT_CONFIRMED,
            },
          ),
        );
      }

      const missing = selectMissingFields(state, schema);
      const invalid = selectInvalidFields(state);
      const pending = selectPendingProposals(state);
      if (missing.length > 0 || invalid.length > 0 || pending.length > 0) {
        return err(
          new SubmissionError('Form contains missing, invalid, or unconfirmed fields.', {
            detailCode: CORE_ERROR_CODES.SUBMISSION_NOT_CONFIRMED,
            meta: {
              missingCount: missing.length,
              invalidCount: invalid.length,
              pendingCount: pending.length,
            },
          }),
        );
      }

      // Preserve existing idempotency key for identical confirmed revision retries.
      if (
        state.preparedSubmission?.revision === state.revision &&
        state.preparedSubmission.sessionId === state.sessionId
      ) {
        return ok({ state, events: [] });
      }

      const entries: (readonly [string, Scalar])[] = [];
      for (const fieldId of state.fieldOrder) {
        const field = state.fields[fieldId];
        entries.push([fieldId, field ? field.value : null]);
      }

      const prepared: PreparedSubmission = deepFreeze({
        schemaId: state.schemaId,
        schemaVersion: state.schemaVersion,
        sessionId: state.sessionId,
        generation: state.generation,
        revision: state.revision,
        idempotencyKey: action.idempotencyKey,
        values: toSafeFrozenRecord(entries),
      });

      return ok({
        state: Object.freeze({
          ...state,
          submissionStatus: 'ready',
          preparedSubmission: prepared,
          lastUpdatedAt: action.timestamp,
        }),
        events: [
          {
            type: 'submission.prepared',
            revision: state.revision,
            idempotencyKey: action.idempotencyKey,
          },
        ],
      });
    }
  }
}
