import type { FieldSpec, Scalar } from '../contracts.js';
import { CORE_ERROR_CODES } from '../errors/error.codes.js';
import type { FieldError } from '../errors/sdk-error.js';
import { resolveLimits } from '../limits.js';
import { validateBuiltInValue } from './built-in-validators.js';
import type { FieldValidationResult, ValidationOptions } from './validation.types.js';

export function validateFieldValue(
  spec: FieldSpec,
  value: Scalar | undefined,
  optionSet?: ReadonlySet<string>,
  options?: ValidationOptions,
): FieldValidationResult {
  const limits = resolveLimits(options?.limits);
  const builtIn = validateBuiltInValue(spec, value, optionSet, limits, options?.phonePolicy);
  const errors: FieldError[] = [...builtIn.errors];

  const registry = options?.validatorRegistry;
  if (registry && builtIn.errors.length === 0) {
    const validators = [
      ...registry.getKindValidators(spec.kind),
      ...registry.getFieldValidators(spec.id),
    ];

    for (const validator of validators) {
      try {
        const result = validator(builtIn.normalizedValue, { fieldId: spec.id, field: spec });
        if (!result.valid) {
          for (const issue of result.errors) {
            errors.push(
              Object.freeze({
                ...issue,
                fieldId: issue.fieldId ?? spec.id,
              }),
            );
          }
        }
      } catch {
        // Never leak raw values or stack traces from failing custom validators.
        errors.push(
          Object.freeze({
            code: CORE_ERROR_CODES.CUSTOM_VALIDATOR_FAILED,
            fieldId: spec.id,
            message: 'Custom validator threw an unexpected error.',
            recoverable: true,
          }),
        );
      }
    }
  }

  return Object.freeze({
    valid: errors.length === 0,
    normalizedValue: builtIn.normalizedValue,
    errors: Object.freeze(errors.map((e) => Object.freeze({ ...e }))),
  });
}
