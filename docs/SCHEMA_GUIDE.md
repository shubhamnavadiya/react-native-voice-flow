# Schema Guide

Schemas are declarative, versioned, JSON-safe descriptions of forms. Executable functions are forbidden inside provider-visible schemas.

## Supported Field Kinds

| Kind      | Value Type        | Supported Constraints                         |
| --------- | ----------------- | --------------------------------------------- |
| `string`  | `string \| null`  | `required`, `minLength`, `maxLength`          |
| `email`   | `string \| null`  | `required`, `minLength`, `maxLength`          |
| `phone`   | `string \| null`  | `required`, `minLength`, `maxLength`          |
| `number`  | `number \| null`  | `required`, `min`, `max` (finite only)        |
| `integer` | `number \| null`  | `required`, `min`, `max` (finite ints only)   |
| `boolean` | `boolean \| null` | `required` (`false` is valid, not empty)      |
| `date`    | `string \| null`  | `required` (`YYYY-MM-DD`, Gregorian check)    |
| `enum`    | `string \| null`  | `required`, `options` (non-empty unique list) |

All fields support `id`, `kind`, `label`, `description`, `sensitive`, and `defaultValue`.

## Static vs Dynamic Schemas

- Use `defineSchema({ ... })` for static TypeScript schemas to infer field IDs (`InferFieldId`) and typed value records (`InferFormValues`). Throws `SchemaError` if invalid.
- Use `parseSchema(jsonInput)` for dynamic or untrusted runtime schemas. Returns `Result<CompiledSchema, SchemaError>`.

## Safety Limits (SRS NFR-07 Defaults)

| Limit                  | Default Ceiling |
| ---------------------- | --------------- |
| `maxFields`            | `100`           |
| `maxIdLength`          | `256` chars     |
| `maxLabelLength`       | `256` chars     |
| `maxStringValueLength` | `4096` chars    |
| `maxPayloadBytes`      | `64 KiB`        |
| `maxEventIdCache`      | `200` events    |

Custom limits passed to `resolveLimits()` are clamped so callers may only tighten limits, never exceed hard ceilings.

## Rejected Inputs

- Duplicate field IDs or invalid identifiers (must match `/^[a-zA-Z][a-zA-Z0-9_.-]*$/`)
- Forbidden keys (`__proto__`, `constructor`, `prototype`)
- Unsupported constraints for a field kind (e.g., `min` on `string`, `options` on `number`)
- Impossible bounds (`min > max`, `minLength > maxLength`, `maxLength > maxStringValueLength`)
- Missing or duplicate `enum` options
- Invalid `defaultValue` for the field's own kind or constraints
- Circular objects, non-plain objects, functions, `bigint`, `symbol`, `NaN`, `Infinity`
- Unknown extra properties (strict Zod objects)
