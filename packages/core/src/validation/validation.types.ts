import type { FieldKind, FieldSpec, Scalar } from '../contracts.js';
import type { FieldError } from '../errors/sdk-error.js';
import type { CoreLimits } from '../limits.js';

export interface PhonePolicy {
  /**
   * When true, phone numbers must begin with '+' (E.164 international format).
   * When false, an explicit `countryCode` (e.g., '+91', '+1') MUST be provided.
   * Defaults to true (never guesses a country code).
   */
  readonly requireInternationalPrefix?: boolean;
  /**
   * Explicit country dialing prefix (e.g., '+91' or '+1') permitted for local digits.
   */
  readonly defaultCountryCode?: string;
}

export interface ValidationOptions {
  readonly limits?: Partial<CoreLimits>;
  readonly phonePolicy?: PhonePolicy;
  readonly validatorRegistry?: ValidatorRegistryLike;
}

export interface CustomValidatorContext {
  readonly fieldId: string;
  readonly field: FieldSpec;
}

export type CustomValidatorResult =
  { readonly valid: true } | { readonly valid: false; readonly errors: readonly FieldError[] };

/**
 * Trusted host-supplied synchronous, deterministic validator.
 * Providers MUST NEVER supply custom validators.
 */
export type CustomValidator = (
  value: Scalar,
  context: CustomValidatorContext,
) => CustomValidatorResult;

export interface ValidatorRegistryLike {
  getFieldValidators(fieldId: string): readonly CustomValidator[];
  getKindValidators(kind: FieldKind): readonly CustomValidator[];
}

export interface FieldValidationResult {
  readonly valid: boolean;
  readonly normalizedValue: Scalar;
  readonly errors: readonly FieldError[];
}
