import { describe, expect, it } from 'vitest';
import {
  CORE_ERROR_CODES,
  createValidatorRegistry,
  isLeapYear,
  isValidEmailFormat,
  isValidIsoCalendarDate,
  isValueEmpty,
  validateAndNormalizePhone,
  validateFieldValue,
} from '@shubhamnavadiya/voice-flow-core';

describe('validation engine', () => {
  it('handles string required, whitespace, and length boundaries without silent truncation', () => {
    const spec = {
      id: 'name',
      kind: 'string' as const,
      label: 'Name',
      required: true,
      minLength: 2,
      maxLength: 5,
    };

    expect(validateFieldValue(spec, '   ').errors[0]?.code).toBe(CORE_ERROR_CODES.REQUIRED_FIELD);
    expect(validateFieldValue(spec, 'a').errors[0]?.code).toBe(CORE_ERROR_CODES.MIN_LENGTH);
    const over = validateFieldValue(spec, 'abcdef');
    expect(over.valid).toBe(false);
    expect(over.errors[0]?.code).toBe(CORE_ERROR_CODES.MAX_LENGTH);
    expect(over.normalizedValue).toBe('abcdef'); // never truncated
    expect(validateFieldValue(spec, 'ab').valid).toBe(true);
    expect(validateFieldValue(spec, 'abcde').valid).toBe(true);
  });

  it('validates email format conservatively', () => {
    expect(isValidEmailFormat('user@example.com')).toBe(true);
    expect(isValidEmailFormat('first.last+tag@sub.example.co')).toBe(true);
    expect(isValidEmailFormat('bad')).toBe(false);
    expect(isValidEmailFormat('a..b@example.com')).toBe(false);
    expect(isValidEmailFormat('.a@example.com')).toBe(false);
    expect(isValidEmailFormat('a@localhost')).toBe(false);
    expect(isValidEmailFormat('a@b.123')).toBe(false);
    expect(isValidEmailFormat('a@b@c.com')).toBe(false);

    const spec = { id: 'email', kind: 'email' as const, label: 'Email', required: true };
    expect(validateFieldValue(spec, 'invalid').errors[0]?.code).toBe(
      CORE_ERROR_CODES.INVALID_EMAIL,
    );
    expect(validateFieldValue(spec, '  dev@example.com  ').normalizedValue).toBe('dev@example.com');
    expect(validateFieldValue(spec, 123).errors[0]?.code).toBe(CORE_ERROR_CODES.INVALID_TYPE);
  });

  it('validates phone numbers conservatively without guessing country codes', () => {
    expect(validateAndNormalizePhone('+91 98765-43210')).toEqual({
      valid: true,
      normalized: '+919876543210',
    });

    const ambiguous = validateAndNormalizePhone('9876543210');
    expect(ambiguous.valid).toBe(false);
    expect(ambiguous.reason).toBe('ambiguous_country_code');

    const withPolicy = validateAndNormalizePhone('98765-43210', {
      requireInternationalPrefix: false,
      defaultCountryCode: '+91',
    });
    expect(withPolicy).toEqual({ valid: true, normalized: '+919876543210' });

    const invalid = validateAndNormalizePhone('abc-123');
    expect(invalid.valid).toBe(false);
    expect(invalid.reason).toBe('invalid_format');

    const spec = { id: 'phone', kind: 'phone' as const, label: 'Phone', required: false };
    const res = validateFieldValue(spec, '9876543210');
    expect(res.errors[0]?.code).toBe(CORE_ERROR_CODES.INVALID_PHONE);
    expect(res.errors[0]?.meta?.['reason']).toBe('ambiguous_country_code');
  });

  it('validates numbers, integers, zero, negatives, NaN, and Infinity', () => {
    const numSpec = {
      id: 'temp',
      kind: 'number' as const,
      label: 'Temp',
      required: true,
      min: -10,
      max: 10,
    };
    expect(isValueEmpty(numSpec, 0)).toBe(false);
    expect(validateFieldValue(numSpec, 0).valid).toBe(true);
    expect(validateFieldValue(numSpec, -5.5).valid).toBe(true);
    expect(validateFieldValue(numSpec, Number.NaN).errors[0]?.code).toBe(
      CORE_ERROR_CODES.INVALID_TYPE,
    );
    expect(validateFieldValue(numSpec, Number.POSITIVE_INFINITY).errors[0]?.code).toBe(
      CORE_ERROR_CODES.INVALID_TYPE,
    );
    expect(validateFieldValue(numSpec, -11).errors[0]?.code).toBe(CORE_ERROR_CODES.MIN_VALUE);
    expect(validateFieldValue(numSpec, 11).errors[0]?.code).toBe(CORE_ERROR_CODES.MAX_VALUE);

    const intSpec = { id: 'count', kind: 'integer' as const, label: 'Count', required: true };
    expect(validateFieldValue(intSpec, 1.5).errors[0]?.code).toBe(CORE_ERROR_CODES.INVALID_TYPE);
    expect(validateFieldValue(intSpec, 0).valid).toBe(true);
  });

  it('validates ISO calendar dates including Gregorian leap years', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2026)).toBe(false);

    expect(isValidIsoCalendarDate('2024-02-29')).toBe(true);
    expect(isValidIsoCalendarDate('2000-02-29')).toBe(true);
    expect(isValidIsoCalendarDate('1900-02-29')).toBe(false);
    expect(isValidIsoCalendarDate('2026-02-29')).toBe(false);
    expect(isValidIsoCalendarDate('2026-04-31')).toBe(false);
    expect(isValidIsoCalendarDate('2026-13-01')).toBe(false);
    expect(isValidIsoCalendarDate('2026-12-19T00:00:00Z')).toBe(false);

    const dateSpec = { id: 'dob', kind: 'date' as const, label: 'DOB', required: true };
    expect(validateFieldValue(dateSpec, '2026-02-29').errors[0]?.code).toBe(
      CORE_ERROR_CODES.INVALID_DATE,
    );
  });

  it('validates strict booleans (false is valid and non-empty) and enums', () => {
    const boolSpec = { id: 'flag', kind: 'boolean' as const, label: 'Flag', required: true };
    expect(isValueEmpty(boolSpec, false)).toBe(false);
    expect(validateFieldValue(boolSpec, false).valid).toBe(true);
    expect(validateFieldValue(boolSpec, true).valid).toBe(true);
    expect(validateFieldValue(boolSpec, 'true').errors[0]?.code).toBe(
      CORE_ERROR_CODES.INVALID_BOOLEAN,
    );
    expect(validateFieldValue(boolSpec, 1).errors[0]?.code).toBe(CORE_ERROR_CODES.INVALID_BOOLEAN);

    const enumSpec = {
      id: 'role',
      kind: 'enum' as const,
      label: 'Role',
      options: ['a', 'b'] as const,
    };
    const optionSet = new Set(['a', 'b']);
    expect(validateFieldValue(enumSpec, 'a', optionSet).valid).toBe(true);
    expect(validateFieldValue(enumSpec, 'c', optionSet).errors[0]?.code).toBe(
      CORE_ERROR_CODES.INVALID_ENUM_VALUE,
    );
    expect(validateFieldValue(enumSpec, 1, optionSet).errors[0]?.code).toBe(
      CORE_ERROR_CODES.INVALID_ENUM_VALUE,
    );
  });

  it('supports trusted synchronous custom validators and catches thrown exceptions safely', () => {
    const registry = createValidatorRegistry();
    registry.registerFieldValidator('code', (value) => {
      if (value === 'FORBIDDEN') {
        return {
          valid: false,
          errors: [
            {
              code: CORE_ERROR_CODES.CUSTOM_VALIDATOR_FAILED,
              message: 'Code not allowed.',
              recoverable: true,
            },
          ],
        };
      }
      return { valid: true };
    });
    registry.registerKindValidator('string', (value) => {
      if (value === 'BOOM') {
        throw new Error('sensitive internal detail');
      }
      return { valid: true };
    });

    const spec = { id: 'code', kind: 'string' as const, label: 'Code', required: true };

    const rejected = validateFieldValue(spec, 'FORBIDDEN', undefined, {
      validatorRegistry: registry,
    });
    expect(rejected.valid).toBe(false);
    expect(rejected.errors[0]?.code).toBe(CORE_ERROR_CODES.CUSTOM_VALIDATOR_FAILED);

    const threw = validateFieldValue(spec, 'BOOM', undefined, { validatorRegistry: registry });
    expect(threw.valid).toBe(false);
    expect(threw.errors[0]?.code).toBe(CORE_ERROR_CODES.CUSTOM_VALIDATOR_FAILED);
    expect(threw.errors[0]?.message).not.toContain('sensitive internal detail');
  });
});
