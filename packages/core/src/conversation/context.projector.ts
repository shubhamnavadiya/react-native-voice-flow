import type { Scalar } from '../contracts.js';
import type { FormSnapshot } from '../engine/form.state.js';
import { err, ok, type Result } from '../errors/sdk-error.js';
import { resolveLimits, type CoreLimits } from '../limits.js';
import { PROVIDER_ERROR_CODES, ProviderSdkError } from '../providers/provider.errors.js';
import type {
  ProviderContextUpdatePayload,
  ProviderSessionContext,
  ProviderVisibleField,
} from '../providers/provider.types.js';
import type { CompiledSchema } from '../schema/schema.types.js';
import { checkJsonSafety, deepFreeze, toSafeFrozenRecord } from '../utils/safe-data.js';

export interface ContextProjectionOptions {
  readonly locale?: string;
  /**
   * Defaults to true: sensitive field definitions (labels/metadata) are omitted
   * from provider context in addition to their values (FR-18).
   */
  readonly excludeSensitiveFieldDefinitions?: boolean;
  readonly limits?: Partial<CoreLimits>;
}

/**
 * Projects a minimal, immutable, sanitized ProviderSessionContext from the
 * compiled schema and current form snapshot.
 * Never exposes credentials, internal engine state, or sensitive values.
 */
export function projectProviderContext(
  schema: CompiledSchema,
  snapshot: FormSnapshot,
  missingFieldIds: readonly string[],
  options?: ContextProjectionOptions,
): Result<ProviderSessionContext, ProviderSdkError> {
  const limits = resolveLimits(options?.limits);
  const excludeSensitiveDefs = options?.excludeSensitiveFieldDefinitions ?? true;

  const visibleFields: ProviderVisibleField[] = [];
  const valueEntries: (readonly [string, Scalar])[] = [];
  const visibleMissing: string[] = [];
  const missingSet = new Set(missingFieldIds);

  const fieldStateById = new Map(snapshot.fields.map((f) => [f.id, f]));

  for (const fieldId of schema.fieldOrder) {
    const spec = schema.fieldsById.get(fieldId);
    if (!spec) continue;
    const isSensitive = Boolean(spec.sensitive);

    if (isSensitive && excludeSensitiveDefs) {
      continue;
    }

    const visibleField: ProviderVisibleField = {
      id: spec.id,
      kind: spec.kind,
      label: spec.label,
      required: Boolean(spec.required),
      ...(spec.description !== undefined ? { description: spec.description } : {}),
      ...(spec.options !== undefined ? { options: Object.freeze([...spec.options]) } : {}),
      ...(spec.min !== undefined ? { min: spec.min } : {}),
      ...(spec.max !== undefined ? { max: spec.max } : {}),
      ...(spec.minLength !== undefined ? { minLength: spec.minLength } : {}),
      ...(spec.maxLength !== undefined ? { maxLength: spec.maxLength } : {}),
    };
    visibleFields.push(Object.freeze(visibleField));

    if (missingSet.has(fieldId) && !isSensitive) {
      visibleMissing.push(fieldId);
    }

    // Never transmit sensitive field values to providers by default.
    if (!isSensitive) {
      const state = fieldStateById.get(fieldId);
      if (state && state.value !== null && state.status !== 'empty') {
        valueEntries.push([fieldId, state.value]);
      }
    }
  }

  const context: ProviderSessionContext = deepFreeze({
    contextVersion: 1,
    sessionId: snapshot.sessionId,
    generation: snapshot.generation,
    schemaId: schema.id,
    schemaVersion: schema.version,
    revision: snapshot.revision,
    locale: options?.locale ?? 'en-US',
    fields: Object.freeze(visibleFields),
    values: toSafeFrozenRecord(valueEntries),
    missingFieldIds: Object.freeze(visibleMissing),
  });

  const safety = checkJsonSafety(context, limits.maxPayloadBytes, 8);
  if (!safety.ok) {
    return err(
      new ProviderSdkError(
        PROVIDER_ERROR_CODES.INVALID_PROVIDER_CONTEXT,
        'Projected provider context exceeded safety limits.',
        {
          recoverable: false,
          operation: 'projectProviderContext',
          meta: { reason: safety.reason ?? 'invalid' },
        },
      ),
    );
  }

  return ok(context);
}

/**
 * Projects a minimal incremental context update payload excluding sensitive fields.
 */
export function projectContextUpdate(
  schema: CompiledSchema,
  snapshot: FormSnapshot,
  missingFieldIds: readonly string[],
  limitsOverride?: Partial<CoreLimits>,
): Result<ProviderContextUpdatePayload, ProviderSdkError> {
  const limits = resolveLimits(limitsOverride);
  const valueEntries: (readonly [string, Scalar])[] = [];
  const visibleMissing: string[] = [];
  const missingSet = new Set(missingFieldIds);
  const fieldStateById = new Map(snapshot.fields.map((f) => [f.id, f]));

  for (const fieldId of schema.fieldOrder) {
    const spec = schema.fieldsById.get(fieldId);
    if (!spec || spec.sensitive) continue;
    if (missingSet.has(fieldId)) {
      visibleMissing.push(fieldId);
    }
    const state = fieldStateById.get(fieldId);
    if (state && state.value !== null && state.status !== 'empty') {
      valueEntries.push([fieldId, state.value]);
    }
  }

  const payload: ProviderContextUpdatePayload = deepFreeze({
    sessionId: snapshot.sessionId,
    generation: snapshot.generation,
    revision: snapshot.revision,
    values: toSafeFrozenRecord(valueEntries),
    missingFieldIds: Object.freeze(visibleMissing),
  });

  const safety = checkJsonSafety(payload, limits.maxPayloadBytes, 6);
  if (!safety.ok) {
    return err(
      new ProviderSdkError(
        PROVIDER_ERROR_CODES.INVALID_PROVIDER_CONTEXT,
        'Context update payload exceeded safety limits.',
        {
          recoverable: false,
          operation: 'projectContextUpdate',
          meta: { reason: safety.reason ?? 'invalid' },
        },
      ),
    );
  }

  return ok(payload);
}
