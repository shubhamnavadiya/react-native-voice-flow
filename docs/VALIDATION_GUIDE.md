# Validation Guide

Validation in `@shubhamnavadiya/voice-flow-core` is synchronous, deterministic, and side-effect free.

## Field-Kind Policies

- **String**: Never silently truncated. Whitespace-only values count as empty when `required: true`. Checks `minLength`, `maxLength`, and `maxStringValueLength`.
- **Email**: Trims outer whitespace, checks linear-time conservative format (`local@domain.tld`, length <= 254, single `@`, no consecutive/edge dots, non-numeric TLD >= 2 chars). **Does not verify email ownership.**
- **Phone**: Strips spaces, hyphens, and parentheses only. Requires leading `+` (E.164) by default and **never guesses a country code**. Ambiguous local numbers return `INVALID_PHONE` with `meta: { reason: 'ambiguous_country_code' }`. Host may opt into an explicit `phonePolicy: { requireInternationalPrefix: false, defaultCountryCode: '+91' }`.
- **Number / Integer**: Accepts finite numbers only (`NaN`, `Infinity`, `-Infinity`, and strings rejected). `0` and negative numbers are valid non-empty values when bounds allow.
- **Boolean**: Accepts strict `true` or `false` only — never coerces strings or integers. `false` is valid and non-empty.
- **Date**: Strict ISO calendar format `YYYY-MM-DD` with Gregorian leap-year validation (`2024-02-29` and `2000-02-29` valid; `1900-02-29`, `2026-02-29`, and `2026-04-31` invalid). Avoids `Date` timezone shifts.
- **Enum**: Exact match against the field's `optionSet` (`O(1)` lookup).

## Trusted Host Custom Validators

Register synchronous deterministic validators per engine using `createValidatorRegistry()`:

```ts
const registry = createValidatorRegistry();
registry.registerFieldValidator('siteCode', (value) =>
  typeof value === 'string' && value.startsWith('SITE-')
    ? { valid: true }
    : {
        valid: false,
        errors: [
          {
            code: 'CUSTOM_VALIDATOR_FAILED',
            message: 'Site code must start with SITE-.',
            recoverable: true,
          },
        ],
      },
);
```

Thrown exceptions are caught and converted into safe `CUSTOM_VALIDATOR_FAILED` errors without exposing raw values or stack traces.

## Error Codes (`CORE_ERROR_CODES`)

Validation: `REQUIRED_FIELD`, `INVALID_TYPE`, `INVALID_EMAIL`, `INVALID_PHONE`, `INVALID_DATE`, `INVALID_ENUM_VALUE`, `INVALID_BOOLEAN`, `MIN_VALUE`, `MAX_VALUE`, `MIN_LENGTH`, `MAX_LENGTH`, `UNKNOWN_FIELD`, `CUSTOM_VALIDATOR_FAILED`.

Schema: `INVALID_SCHEMA`, `DUPLICATE_FIELD`, `UNSAFE_FIELD_ID`, `DUPLICATE_ENUM_OPTION`, `INVALID_CONSTRAINT`, `INVALID_DEFAULT`, `PAYLOAD_TOO_LARGE`.

Proposals: `INVALID_PROPOSAL`, `PROPOSAL_SCHEMA_MISMATCH`, `PROPOSAL_SESSION_MISMATCH`, `PROPOSAL_GENERATION_MISMATCH`, `PROPOSAL_DUPLICATE_EVENT`, `PROPOSAL_STALE_REVISION`, `PROPOSAL_DUPLICATE_FIELD`, `PROPOSAL_SENSITIVE_FIELD_BLOCKED`, `PROPOSAL_NOT_PENDING`.

Lifecycle/Review/Submission: `INVALID_TRANSITION`, `SESSION_CANCELLED`, `SESSION_DISPOSED`, `REVIEW_INCOMPLETE`, `REVIEW_PENDING_PROPOSALS`, `REVIEW_STALE`, `SUBMISSION_NOT_CONFIRMED`, `SUBMISSION_STALE`.
