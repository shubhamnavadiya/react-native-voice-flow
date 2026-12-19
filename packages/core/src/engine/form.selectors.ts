import type { FieldError } from '../errors/sdk-error.js';
import type { CoreFieldState } from '../fields/field.types.js';
import type { CompiledSchema } from '../schema/schema.types.js';
import { isValueEmpty } from '../validation/built-in-validators.js';
import type { FormProgress, FormSnapshot, InternalFormState } from './form.state.js';

export function selectOrderedFields(state: InternalFormState): readonly CoreFieldState[] {
  const ordered: CoreFieldState[] = [];
  for (const fieldId of state.fieldOrder) {
    const field = state.fields[fieldId];
    if (field) {
      ordered.push(field);
    }
  }
  return Object.freeze(ordered);
}

export function selectRequiredFieldCount(schema: CompiledSchema): number {
  return schema.requiredFieldIds.length;
}

export function selectMissingFields(
  state: InternalFormState,
  schema: CompiledSchema,
): readonly string[] {
  const missing: string[] = [];
  for (const fieldId of schema.requiredFieldIds) {
    const spec = schema.fieldsById.get(fieldId);
    const field = state.fields[fieldId];
    if (!spec || !field) continue;
    if (isValueEmpty(spec, field.value) || field.status === 'empty') {
      missing.push(fieldId);
    }
  }
  return Object.freeze(missing);
}

export function selectCompletedRequiredFields(
  state: InternalFormState,
  schema: CompiledSchema,
): readonly string[] {
  const completed: string[] = [];
  for (const fieldId of schema.requiredFieldIds) {
    const spec = schema.fieldsById.get(fieldId);
    const field = state.fields[fieldId];
    if (!spec || !field) continue;
    if (
      !isValueEmpty(spec, field.value) &&
      field.errors.length === 0 &&
      field.status !== 'invalid' &&
      field.status !== 'empty'
    ) {
      completed.push(fieldId);
    }
  }
  return Object.freeze(completed);
}

export function selectInvalidFields(state: InternalFormState): readonly string[] {
  const invalid: string[] = [];
  for (const fieldId of state.fieldOrder) {
    const field = state.fields[fieldId];
    if (field && (field.status === 'invalid' || field.errors.length > 0)) {
      invalid.push(fieldId);
    }
  }
  return Object.freeze(invalid);
}

export function selectPendingProposals(state: InternalFormState): readonly string[] {
  const pending: string[] = [];
  for (const fieldId of state.fieldOrder) {
    const field = state.fields[fieldId];
    if (field?.status === 'proposed') {
      pending.push(fieldId);
    }
  }
  return Object.freeze(pending);
}

export function selectConfirmedFields(state: InternalFormState): readonly string[] {
  const confirmed: string[] = [];
  for (const fieldId of state.fieldOrder) {
    const field = state.fields[fieldId];
    if (field?.confirmed && field.status === 'confirmed') {
      confirmed.push(fieldId);
    }
  }
  return Object.freeze(confirmed);
}

export function selectValidationErrors(state: InternalFormState): readonly FieldError[] {
  const errors: FieldError[] = [];
  for (const fieldId of state.fieldOrder) {
    const field = state.fields[fieldId];
    if (field && field.errors.length > 0) {
      errors.push(...field.errors);
    }
  }
  return Object.freeze(errors);
}

export function selectProgress(state: InternalFormState, schema: CompiledSchema): FormProgress {
  const totalRequired = schema.requiredFieldIds.length;
  const completedRequired = selectCompletedRequiredFields(state, schema).length;
  if (totalRequired === 0) {
    const hasIssues =
      selectInvalidFields(state).length > 0 || selectPendingProposals(state).length > 0;
    return Object.freeze({
      totalRequired: 0,
      completedRequired: 0,
      percentage: hasIssues ? 0 : 100,
    });
  }
  return Object.freeze({
    totalRequired,
    completedRequired,
    percentage: Math.round((completedRequired / totalRequired) * 100),
  });
}

export function selectCanRequestReview(state: InternalFormState): boolean {
  return !state.disposed && !state.cancelled && state.sessionState !== 'ended';
}

export function selectCanConfirmReview(state: InternalFormState, schema: CompiledSchema): boolean {
  if (!selectCanRequestReview(state)) return false;
  if (state.reviewState !== 'review' || state.reviewRevision !== state.revision) return false;
  return (
    selectMissingFields(state, schema).length === 0 &&
    selectInvalidFields(state).length === 0 &&
    selectPendingProposals(state).length === 0
  );
}

export function selectCanPrepareSubmission(
  state: InternalFormState,
  schema: CompiledSchema,
): boolean {
  if (!selectCanRequestReview(state)) return false;
  if (state.sessionState === 'ending') return false;
  if (state.reviewState !== 'confirmed' || state.confirmedRevision !== state.revision) {
    return false;
  }
  return (
    selectMissingFields(state, schema).length === 0 &&
    selectInvalidFields(state).length === 0 &&
    selectPendingProposals(state).length === 0
  );
}

export function buildFormSnapshot(state: InternalFormState, schema: CompiledSchema): FormSnapshot {
  const fields = selectOrderedFields(state);
  const progress = selectProgress(state, schema);
  const isValid =
    selectMissingFields(state, schema).length === 0 && selectInvalidFields(state).length === 0;

  return Object.freeze({
    schemaId: state.schemaId,
    schemaVersion: state.schemaVersion,
    sessionId: state.sessionId,
    generation: state.generation,
    sessionState: state.sessionState,
    cancelled: state.cancelled,
    disposed: state.disposed,
    revision: state.revision,
    fields,
    progress,
    isValid,
    reviewState: state.reviewState,
    reviewRevision: state.reviewRevision,
    confirmedRevision: state.confirmedRevision,
    reviewSnapshot: state.reviewSnapshot,
    submissionStatus: state.submissionStatus,
    preparedSubmission: state.preparedSubmission,
  });
}
