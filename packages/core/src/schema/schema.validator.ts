import { z } from 'zod';
import type { FieldKind, FieldSpec, FormSchema } from '../contracts.js';
import { CORE_ERROR_CODES } from '../errors/error.codes.js';
import { SchemaError, err, ok, type FieldError, type Result } from '../errors/sdk-error.js';
import { resolveLimits, type CoreLimits } from '../limits.js';
import { checkJsonSafety, deepFreeze, hasForbiddenKey } from '../utils/safe-data.js';
import { validateBuiltInValue } from '../validation/built-in-validators.js';
import type { CompiledFieldSpec, CompiledSchema } from './schema.types.js';

const FIELD_KIND_VALUES = [
  'string',
  'email',
  'phone',
  'number',
  'integer',
  'boolean',
  'date',
  'enum',
] as const satisfies readonly FieldKind[];

const SAFE_ID_RE = /^[a-zA-Z][a-zA-Z0-9_.-]*$/;

const SCALAR_ZOD = z.union([z.string(), z.number(), z.boolean(), z.null()]);

function createZodSchema(limits: CoreLimits) {
  const fieldSchema = z.strictObject({
    id: z.string().min(1).max(limits.maxIdLength),
    kind: z.enum(FIELD_KIND_VALUES),
    label: z.string().min(1).max(limits.maxLabelLength),
    required: z.boolean().optional(),
    sensitive: z.boolean().optional(),
    defaultValue: SCALAR_ZOD.optional(),
    description: z
      .string()
      .max(limits.maxLabelLength * 2)
      .optional(),
    options: z.array(z.string().min(1).max(limits.maxLabelLength)).min(1).optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    minLength: z.number().int().min(0).optional(),
    maxLength: z.number().int().min(0).optional(),
  });

  return z.strictObject({
    id: z.string().min(1).max(limits.maxIdLength),
    version: z.number().int().positive(),
    fields: z.array(fieldSchema).min(1).max(limits.maxFields),
  });
}

function validateFieldConstraints(
  field: FieldSpec,
  limits: CoreLimits,
): { readonly errors: readonly FieldError[]; readonly optionSet?: ReadonlySet<string> } {
  const errors: FieldError[] = [];

  if (hasForbiddenKey(field.id) || !SAFE_ID_RE.test(field.id)) {
    errors.push({
      code: CORE_ERROR_CODES.UNSAFE_FIELD_ID,
      fieldId: field.id,
      message: 'Field ID is unsafe or does not match allowed identifier syntax.',
      recoverable: false,
    });
  }

  const isNumeric = field.kind === 'number' || field.kind === 'integer';
  const isTextLike = field.kind === 'string' || field.kind === 'email' || field.kind === 'phone';
  const isEnum = field.kind === 'enum';

  if (!isNumeric && (field.min !== undefined || field.max !== undefined)) {
    errors.push({
      code: CORE_ERROR_CODES.INVALID_CONSTRAINT,
      fieldId: field.id,
      message: 'min/max constraints are only supported for number and integer fields.',
      recoverable: false,
    });
  }

  if (isNumeric && field.min !== undefined && field.max !== undefined && field.min > field.max) {
    errors.push({
      code: CORE_ERROR_CODES.INVALID_CONSTRAINT,
      fieldId: field.id,
      message: 'min cannot be greater than max.',
      recoverable: false,
    });
  }

  if (!isTextLike && (field.minLength !== undefined || field.maxLength !== undefined)) {
    errors.push({
      code: CORE_ERROR_CODES.INVALID_CONSTRAINT,
      fieldId: field.id,
      message:
        'minLength/maxLength constraints are only supported for string, email, and phone fields.',
      recoverable: false,
    });
  }

  if (
    isTextLike &&
    field.minLength !== undefined &&
    field.maxLength !== undefined &&
    field.minLength > field.maxLength
  ) {
    errors.push({
      code: CORE_ERROR_CODES.INVALID_CONSTRAINT,
      fieldId: field.id,
      message: 'minLength cannot be greater than maxLength.',
      recoverable: false,
    });
  }

  if (
    isTextLike &&
    field.maxLength !== undefined &&
    field.maxLength > limits.maxStringValueLength
  ) {
    errors.push({
      code: CORE_ERROR_CODES.INVALID_CONSTRAINT,
      fieldId: field.id,
      message: 'maxLength exceeds configured maximum string value length.',
      recoverable: false,
    });
  }

  let optionSet: Set<string> | undefined;
  if (isEnum) {
    if (!field.options || field.options.length === 0) {
      errors.push({
        code: CORE_ERROR_CODES.INVALID_CONSTRAINT,
        fieldId: field.id,
        message: 'Enum fields must declare at least one allowed option.',
        recoverable: false,
      });
    } else {
      optionSet = new Set<string>();
      for (const option of field.options) {
        if (optionSet.has(option)) {
          errors.push({
            code: CORE_ERROR_CODES.DUPLICATE_ENUM_OPTION,
            fieldId: field.id,
            message: 'Enum field contains duplicate options.',
            recoverable: false,
          });
          break;
        }
        optionSet.add(option);
      }
    }
  } else if (field.options !== undefined) {
    errors.push({
      code: CORE_ERROR_CODES.INVALID_CONSTRAINT,
      fieldId: field.id,
      message: 'options constraint is only supported for enum fields.',
      recoverable: false,
    });
  }

  if (field.defaultValue !== undefined && field.defaultValue !== null) {
    const defaultCheck = validateBuiltInValue(field, field.defaultValue, optionSet, limits);
    if (defaultCheck.errors.length > 0) {
      errors.push({
        code: CORE_ERROR_CODES.INVALID_DEFAULT,
        fieldId: field.id,
        message: 'defaultValue does not satisfy field kind or constraints.',
        recoverable: false,
      });
    }
  }

  return optionSet ? { errors, optionSet } : { errors };
}

export interface CompileSchemaOptions {
  readonly limits?: Partial<CoreLimits>;
}

/**
 * Validates and compiles an untrusted or dynamic schema input.
 * Returns a typed Result instead of throwing on invalid schema input.
 */
export function parseSchema(
  input: unknown,
  options?: CompileSchemaOptions,
): Result<CompiledSchema, SchemaError> {
  const limits = resolveLimits(options?.limits);

  const safety = checkJsonSafety(input, limits.maxPayloadBytes, 8);
  if (!safety.ok) {
    const code =
      safety.reason === 'payload_too_large'
        ? CORE_ERROR_CODES.PAYLOAD_TOO_LARGE
        : safety.reason === 'forbidden_key'
          ? CORE_ERROR_CODES.UNSAFE_FIELD_ID
          : CORE_ERROR_CODES.INVALID_SCHEMA;
    return err(
      new SchemaError('Schema rejected by boundary safety checks.', {
        detailCode: code,
        meta: { reason: safety.reason ?? 'invalid' },
      }),
    );
  }

  const zodSchema = createZodSchema(limits);
  const parsed = zodSchema.safeParse(input);
  if (!parsed.success) {
    return err(
      new SchemaError('Schema failed structural validation.', {
        detailCode: CORE_ERROR_CODES.INVALID_SCHEMA,
        meta: { issueCount: parsed.error.issues.length },
      }),
    );
  }

  const schemaData = parsed.data;
  if (hasForbiddenKey(schemaData.id) || !SAFE_ID_RE.test(schemaData.id)) {
    return err(
      new SchemaError('Schema ID is unsafe or invalid.', {
        detailCode: CORE_ERROR_CODES.UNSAFE_FIELD_ID,
      }),
    );
  }

  const seenIds = new Set<string>();
  const fieldsById = new Map<string, CompiledFieldSpec>();
  const fieldOrder: string[] = [];
  const requiredFieldIds: string[] = [];
  const sensitiveFieldIds = new Set<string>();
  const issues: FieldError[] = [];
  const clonedFields: FieldSpec[] = [];

  for (const rawField of schemaData.fields) {
    if (seenIds.has(rawField.id)) {
      issues.push({
        code: CORE_ERROR_CODES.DUPLICATE_FIELD,
        fieldId: rawField.id,
        message: 'Duplicate field ID detected in schema.',
        recoverable: false,
      });
      continue;
    }
    seenIds.add(rawField.id);

    const normalizedField: FieldSpec = {
      id: rawField.id,
      kind: rawField.kind,
      label: rawField.label,
      ...(rawField.required !== undefined ? { required: rawField.required } : {}),
      ...(rawField.sensitive !== undefined ? { sensitive: rawField.sensitive } : {}),
      ...(rawField.defaultValue !== undefined ? { defaultValue: rawField.defaultValue } : {}),
      ...(rawField.description !== undefined ? { description: rawField.description } : {}),
      ...(rawField.options !== undefined ? { options: Object.freeze([...rawField.options]) } : {}),
      ...(rawField.min !== undefined ? { min: rawField.min } : {}),
      ...(rawField.max !== undefined ? { max: rawField.max } : {}),
      ...(rawField.minLength !== undefined ? { minLength: rawField.minLength } : {}),
      ...(rawField.maxLength !== undefined ? { maxLength: rawField.maxLength } : {}),
    };

    const constraintCheck = validateFieldConstraints(normalizedField, limits);
    if (constraintCheck.errors.length > 0) {
      issues.push(...constraintCheck.errors);
      continue;
    }

    const compiledField: CompiledFieldSpec = constraintCheck.optionSet
      ? Object.freeze({ ...normalizedField, optionSet: constraintCheck.optionSet })
      : Object.freeze({ ...normalizedField });

    clonedFields.push(Object.freeze(normalizedField));
    fieldsById.set(compiledField.id, compiledField);
    fieldOrder.push(compiledField.id);
    if (compiledField.required) {
      requiredFieldIds.push(compiledField.id);
    }
    if (compiledField.sensitive) {
      sensitiveFieldIds.add(compiledField.id);
    }
  }

  if (issues.length > 0) {
    const primary = issues[0];
    return err(
      new SchemaError(primary?.message ?? 'Schema validation failed.', {
        detailCode: primary?.code ?? CORE_ERROR_CODES.INVALID_SCHEMA,
        ...(primary?.fieldId !== undefined ? { fieldId: primary.fieldId } : {}),
        issues,
      }),
    );
  }

  const frozenSchema: FormSchema = deepFreeze({
    id: schemaData.id,
    version: schemaData.version,
    fields: clonedFields,
  });

  const compiled: CompiledSchema = Object.freeze({
    id: frozenSchema.id,
    version: frozenSchema.version,
    schema: frozenSchema,
    fieldOrder: Object.freeze(fieldOrder),
    fieldsById,
    requiredFieldIds: Object.freeze(requiredFieldIds),
    sensitiveFieldIds,
  });

  return ok(compiled);
}

/**
 * Developer-friendly static schema definition helper with compile-time inference.
 * Throws SchemaError on invalid developer configuration; use `parseSchema` for
 * untrusted dynamic JSON schemas.
 */
export function defineSchema<const TSchema extends FormSchema>(
  schema: TSchema,
  options?: CompileSchemaOptions,
): CompiledSchema<TSchema> {
  const result = parseSchema(schema, options);
  if (!result.ok) {
    throw result.error;
  }
  return result.value as CompiledSchema<TSchema>;
}
