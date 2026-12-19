import type { FieldSpec, Scalar } from '../contracts.js';
import { CORE_ERROR_CODES } from '../errors/error.codes.js';
import type { FieldError } from '../errors/sdk-error.js';
import { DEFAULT_CORE_LIMITS, type CoreLimits } from '../limits.js';
import type { PhonePolicy } from './validation.types.js';

// Linear-time conservative email checks (no backtracking ReDoS patterns).
const EMAIL_LOCAL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const EMAIL_DOMAIN_LABEL_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const E164_RE = /^\+[1-9]\d{6,14}$/;
const LOCAL_DIGITS_RE = /^\d{6,14}$/;
const COUNTRY_CODE_RE = /^\+[1-9]\d{0,3}$/;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

export function isValidIsoCalendarDate(value: string): boolean {
  const match = ISO_DATE_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (year < 1 || month < 1 || month > 12) {
    return false;
  }
  const maxDay = daysInMonth(year, month);
  return day >= 1 && day <= maxDay;
}

export function isValidEmailFormat(value: string): boolean {
  if (value.length === 0 || value.length > 254) return false;
  const atIndex = value.indexOf('@');
  if (atIndex <= 0 || atIndex !== value.lastIndexOf('@')) return false;

  const local = value.slice(0, atIndex);
  const domain = value.slice(atIndex + 1);

  if (local.length > 64 || domain.length < 3 || domain.length > 253) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  if (!EMAIL_LOCAL_RE.test(local)) return false;

  const labels = domain.split('.');
  if (labels.length < 2) return false;
  for (const label of labels) {
    if (!EMAIL_DOMAIN_LABEL_RE.test(label)) return false;
  }
  const tld = labels[labels.length - 1];
  return tld !== undefined && tld.length >= 2 && !/^\d+$/.test(tld);
}

export interface PhoneCheckResult {
  readonly valid: boolean;
  readonly normalized: string;
  readonly reason?: 'invalid_format' | 'ambiguous_country_code';
}

/**
 * Conservative phone validation.
 * Strips spaces, hyphens, and parentheses only. Never guesses a country code.
 */
export function validateAndNormalizePhone(value: string, policy?: PhonePolicy): PhoneCheckResult {
  const compact = value.replace(/[()\-\s]/g, '');
  if (compact.length === 0) {
    return { valid: false, normalized: value, reason: 'invalid_format' };
  }

  if (compact.startsWith('+')) {
    if (E164_RE.test(compact)) {
      return { valid: true, normalized: compact };
    }
    return { valid: false, normalized: value, reason: 'invalid_format' };
  }

  const requireIntl =
    policy?.requireInternationalPrefix ?? policy?.defaultCountryCode === undefined;
  const countryCode = policy?.defaultCountryCode;

  if (
    !requireIntl &&
    countryCode &&
    COUNTRY_CODE_RE.test(countryCode) &&
    LOCAL_DIGITS_RE.test(compact)
  ) {
    const candidate = `${countryCode}${compact}`;
    if (E164_RE.test(candidate)) {
      return { valid: true, normalized: candidate };
    }
    return { valid: false, normalized: value, reason: 'invalid_format' };
  }

  if (LOCAL_DIGITS_RE.test(compact)) {
    return { valid: false, normalized: value, reason: 'ambiguous_country_code' };
  }

  return { valid: false, normalized: value, reason: 'invalid_format' };
}

export function isValueEmpty(spec: FieldSpec, value: Scalar | undefined): boolean {
  if (value === undefined || value === null) {
    return true;
  }
  if (typeof value === 'string') {
    if (
      spec.kind === 'string' ||
      spec.kind === 'email' ||
      spec.kind === 'phone' ||
      spec.kind === 'date'
    ) {
      return value.trim().length === 0;
    }
  }
  // false and 0 are valid non-empty values
  return false;
}

export function validateBuiltInValue(
  spec: FieldSpec,
  value: Scalar | undefined,
  optionSet: ReadonlySet<string> | undefined,
  limits: CoreLimits = DEFAULT_CORE_LIMITS,
  phonePolicy?: PhonePolicy,
): { readonly normalizedValue: Scalar; readonly errors: readonly FieldError[] } {
  const errors: FieldError[] = [];
  const fieldId = spec.id;

  if (value === undefined || value === null) {
    if (spec.required) {
      errors.push({
        code: CORE_ERROR_CODES.REQUIRED_FIELD,
        fieldId,
        message: 'Field is required.',
        recoverable: true,
      });
    }
    return { normalizedValue: null, errors };
  }

  switch (spec.kind) {
    case 'string': {
      if (typeof value !== 'string') {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_TYPE,
          fieldId,
          message: 'Expected a string value.',
          recoverable: true,
          meta: { expected: 'string' },
        });
        return { normalizedValue: value, errors };
      }
      if (value.length > limits.maxStringValueLength) {
        errors.push({
          code: CORE_ERROR_CODES.MAX_LENGTH,
          fieldId,
          message: 'Value exceeds maximum allowed length.',
          recoverable: true,
          meta: { max: limits.maxStringValueLength },
        });
        return { normalizedValue: value, errors };
      }
      if (spec.required && value.trim().length === 0) {
        errors.push({
          code: CORE_ERROR_CODES.REQUIRED_FIELD,
          fieldId,
          message: 'Field is required.',
          recoverable: true,
        });
        return { normalizedValue: value, errors };
      }
      if (spec.minLength !== undefined && value.length < spec.minLength) {
        errors.push({
          code: CORE_ERROR_CODES.MIN_LENGTH,
          fieldId,
          message: 'Value is shorter than the minimum length.',
          recoverable: true,
          meta: { min: spec.minLength },
        });
      }
      if (spec.maxLength !== undefined && value.length > spec.maxLength) {
        errors.push({
          code: CORE_ERROR_CODES.MAX_LENGTH,
          fieldId,
          message: 'Value exceeds the maximum length.',
          recoverable: true,
          meta: { max: spec.maxLength },
        });
      }
      return { normalizedValue: value, errors };
    }

    case 'email': {
      if (typeof value !== 'string') {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_TYPE,
          fieldId,
          message: 'Expected an email string.',
          recoverable: true,
          meta: { expected: 'email' },
        });
        return { normalizedValue: value, errors };
      }
      if (value.length > limits.maxStringValueLength) {
        errors.push({
          code: CORE_ERROR_CODES.MAX_LENGTH,
          fieldId,
          message: 'Value exceeds maximum allowed length.',
          recoverable: true,
          meta: { max: limits.maxStringValueLength },
        });
        return { normalizedValue: value, errors };
      }
      const trimmed = value.trim();
      if (trimmed.length === 0) {
        if (spec.required) {
          errors.push({
            code: CORE_ERROR_CODES.REQUIRED_FIELD,
            fieldId,
            message: 'Field is required.',
            recoverable: true,
          });
        }
        return { normalizedValue: trimmed, errors };
      }
      if (spec.minLength !== undefined && trimmed.length < spec.minLength) {
        errors.push({
          code: CORE_ERROR_CODES.MIN_LENGTH,
          fieldId,
          message: 'Email is shorter than the minimum length.',
          recoverable: true,
          meta: { min: spec.minLength },
        });
      }
      if (spec.maxLength !== undefined && trimmed.length > spec.maxLength) {
        errors.push({
          code: CORE_ERROR_CODES.MAX_LENGTH,
          fieldId,
          message: 'Email exceeds the maximum length.',
          recoverable: true,
          meta: { max: spec.maxLength },
        });
      }
      if (!isValidEmailFormat(trimmed)) {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_EMAIL,
          fieldId,
          message: 'Invalid email format.',
          recoverable: true,
        });
      }
      return { normalizedValue: trimmed, errors };
    }

    case 'phone': {
      if (typeof value !== 'string') {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_TYPE,
          fieldId,
          message: 'Expected a phone number string.',
          recoverable: true,
          meta: { expected: 'phone' },
        });
        return { normalizedValue: value, errors };
      }
      if (value.length > limits.maxStringValueLength) {
        errors.push({
          code: CORE_ERROR_CODES.MAX_LENGTH,
          fieldId,
          message: 'Value exceeds maximum allowed length.',
          recoverable: true,
          meta: { max: limits.maxStringValueLength },
        });
        return { normalizedValue: value, errors };
      }
      const trimmed = value.trim();
      if (trimmed.length === 0) {
        if (spec.required) {
          errors.push({
            code: CORE_ERROR_CODES.REQUIRED_FIELD,
            fieldId,
            message: 'Field is required.',
            recoverable: true,
          });
        }
        return { normalizedValue: trimmed, errors };
      }
      if (spec.minLength !== undefined && trimmed.length < spec.minLength) {
        errors.push({
          code: CORE_ERROR_CODES.MIN_LENGTH,
          fieldId,
          message: 'Phone value is shorter than the minimum length.',
          recoverable: true,
          meta: { min: spec.minLength },
        });
      }
      if (spec.maxLength !== undefined && trimmed.length > spec.maxLength) {
        errors.push({
          code: CORE_ERROR_CODES.MAX_LENGTH,
          fieldId,
          message: 'Phone value exceeds the maximum length.',
          recoverable: true,
          meta: { max: spec.maxLength },
        });
      }
      const phoneCheck = validateAndNormalizePhone(trimmed, phonePolicy);
      if (!phoneCheck.valid) {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_PHONE,
          fieldId,
          message:
            phoneCheck.reason === 'ambiguous_country_code'
              ? 'Phone number requires an explicit country code.'
              : 'Invalid phone number format.',
          recoverable: true,
          meta: { reason: phoneCheck.reason ?? 'invalid_format' },
        });
        return { normalizedValue: trimmed, errors };
      }
      return { normalizedValue: phoneCheck.normalized, errors };
    }

    case 'number':
    case 'integer': {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_TYPE,
          fieldId,
          message: 'Expected a finite number.',
          recoverable: true,
          meta: { expected: spec.kind },
        });
        return { normalizedValue: value, errors };
      }
      if (spec.kind === 'integer' && !Number.isInteger(value)) {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_TYPE,
          fieldId,
          message: 'Expected an integer value.',
          recoverable: true,
          meta: { expected: 'integer' },
        });
        return { normalizedValue: value, errors };
      }
      if (spec.min !== undefined && value < spec.min) {
        errors.push({
          code: CORE_ERROR_CODES.MIN_VALUE,
          fieldId,
          message: 'Value is below the allowed minimum.',
          recoverable: true,
          meta: { min: spec.min },
        });
      }
      if (spec.max !== undefined && value > spec.max) {
        errors.push({
          code: CORE_ERROR_CODES.MAX_VALUE,
          fieldId,
          message: 'Value exceeds the allowed maximum.',
          recoverable: true,
          meta: { max: spec.max },
        });
      }
      return { normalizedValue: value, errors };
    }

    case 'boolean': {
      if (typeof value !== 'boolean') {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_BOOLEAN,
          fieldId,
          message: 'Expected a boolean value.',
          recoverable: true,
        });
      }
      return { normalizedValue: value, errors };
    }

    case 'date': {
      if (typeof value !== 'string') {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_TYPE,
          fieldId,
          message: 'Expected an ISO date string (YYYY-MM-DD).',
          recoverable: true,
          meta: { expected: 'date' },
        });
        return { normalizedValue: value, errors };
      }
      const trimmed = value.trim();
      if (trimmed.length === 0) {
        if (spec.required) {
          errors.push({
            code: CORE_ERROR_CODES.REQUIRED_FIELD,
            fieldId,
            message: 'Field is required.',
            recoverable: true,
          });
        }
        return { normalizedValue: trimmed, errors };
      }
      if (!isValidIsoCalendarDate(trimmed)) {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_DATE,
          fieldId,
          message: 'Invalid calendar date. Expected YYYY-MM-DD.',
          recoverable: true,
        });
      }
      return { normalizedValue: trimmed, errors };
    }

    case 'enum': {
      if (typeof value !== 'string') {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_ENUM_VALUE,
          fieldId,
          message: 'Expected one of the allowed option strings.',
          recoverable: true,
        });
        return { normalizedValue: value, errors };
      }
      const allowed = optionSet ? optionSet.has(value) : (spec.options?.includes(value) ?? false);
      if (!allowed) {
        errors.push({
          code: CORE_ERROR_CODES.INVALID_ENUM_VALUE,
          fieldId,
          message: 'Value is not one of the allowed options.',
          recoverable: true,
        });
      }
      return { normalizedValue: value, errors };
    }
  }
}
