import type { SessionState } from '../contracts.js';
import type { CoreFieldState, PriorFieldSnapshot } from '../fields/field.types.js';
import type { CoreReviewState, ReviewSnapshot } from '../review/review.types.js';
import type { CompiledSchema } from '../schema/schema.types.js';
import type {
  PreparedSubmission,
  SubmissionPreparationStatus,
} from '../submission/submission.types.js';
import { deepFreeze } from '../utils/safe-data.js';
import { validateFieldValue } from '../validation/validation.engine.js';
import type { ValidationOptions } from '../validation/validation.types.js';

export interface FormProgress {
  readonly totalRequired: number;
  readonly completedRequired: number;
  /**
   * Percentage (0..100) of required fields currently valid and non-empty.
   * NEVER treat progress percentage alone as proof of submission readiness.
   */
  readonly percentage: number;
}

export interface InternalFormState {
  readonly schemaId: string;
  readonly schemaVersion: number;
  readonly sessionId: string;
  readonly generation: number;
  readonly sessionState: SessionState;
  readonly cancelled: boolean;
  readonly disposed: boolean;
  readonly revision: number;
  readonly fields: Readonly<Record<string, CoreFieldState>>;
  readonly fieldOrder: readonly string[];
  readonly processedEventIds: readonly string[];
  readonly rollbackSnapshots: Readonly<Record<string, PriorFieldSnapshot>>;
  readonly reviewState: CoreReviewState;
  readonly reviewRevision: number | undefined;
  readonly confirmedRevision: number | undefined;
  readonly reviewSnapshot: ReviewSnapshot | undefined;
  readonly submissionStatus: SubmissionPreparationStatus;
  readonly preparedSubmission: PreparedSubmission | undefined;
  readonly lastUpdatedAt: number | undefined;
}

export interface FormSnapshot {
  readonly schemaId: string;
  readonly schemaVersion: number;
  readonly sessionId: string;
  readonly generation: number;
  readonly sessionState: SessionState;
  readonly cancelled: boolean;
  readonly disposed: boolean;
  readonly revision: number;
  readonly fields: readonly CoreFieldState[];
  readonly progress: FormProgress;
  readonly isValid: boolean;
  readonly reviewState: CoreReviewState;
  readonly reviewRevision: number | undefined;
  readonly confirmedRevision: number | undefined;
  readonly reviewSnapshot: ReviewSnapshot | undefined;
  readonly submissionStatus: SubmissionPreparationStatus;
  readonly preparedSubmission: PreparedSubmission | undefined;
}

export function createInitialFieldRecord(
  schema: CompiledSchema,
  validationOptions?: ValidationOptions,
): Readonly<Record<string, CoreFieldState>> {
  const fields: Record<string, CoreFieldState> = Object.create(null) as Record<
    string,
    CoreFieldState
  >;

  for (const fieldId of schema.fieldOrder) {
    const spec = schema.fieldsById.get(fieldId);
    if (!spec) continue;

    if (spec.defaultValue !== undefined && spec.defaultValue !== null) {
      const check = validateFieldValue(spec, spec.defaultValue, spec.optionSet, validationOptions);
      if (check.valid) {
        fields[fieldId] = deepFreeze({
          id: fieldId,
          value: check.normalizedValue,
          status: 'confirmed',
          source: 'default',
          version: 0,
          confirmed: true,
          errors: [],
        });
        continue;
      }
      fields[fieldId] = deepFreeze({
        id: fieldId,
        value: check.normalizedValue,
        status: 'invalid',
        source: 'default',
        version: 0,
        confirmed: false,
        errors: check.errors,
      });
      continue;
    }

    fields[fieldId] = deepFreeze({
      id: fieldId,
      value: null,
      status: 'empty',
      version: 0,
      confirmed: false,
      errors: [],
    });
  }

  return Object.freeze(fields);
}

export function createInitialFormState(
  schema: CompiledSchema,
  sessionId: string,
  generation = 0,
  validationOptions?: ValidationOptions,
): InternalFormState {
  const fields = createInitialFieldRecord(schema, validationOptions);
  return Object.freeze({
    schemaId: schema.id,
    schemaVersion: schema.version,
    sessionId,
    generation,
    sessionState: 'idle',
    cancelled: false,
    disposed: false,
    revision: 0,
    fields,
    fieldOrder: Object.freeze([...schema.fieldOrder]),
    processedEventIds: Object.freeze([]),
    rollbackSnapshots: Object.freeze(Object.create(null) as Record<string, PriorFieldSnapshot>),
    reviewState: 'editing',
    reviewRevision: undefined,
    confirmedRevision: undefined,
    reviewSnapshot: undefined,
    submissionStatus: 'idle',
    preparedSubmission: undefined,
    lastUpdatedAt: undefined,
  });
}
