/**
 * Default safety limits aligned with SRS NFR-07.
 * Consumers may configure stricter (lower) limits via resolveLimits().
 */
export const CORE_LIMITS = Object.freeze({
  MAX_FIELDS: 100,
  MAX_ID_LENGTH: 256,
  MAX_LABEL_LENGTH: 256,
  MAX_STRING_VALUE_LENGTH: 4096,
  MAX_PAYLOAD_BYTES: 64 * 1024,
  MAX_EVENT_ID_CACHE: 200,
});

export interface CoreLimits {
  readonly maxFields: number;
  readonly maxIdLength: number;
  readonly maxLabelLength: number;
  readonly maxStringValueLength: number;
  readonly maxPayloadBytes: number;
  readonly maxEventIdCache: number;
}

export const DEFAULT_CORE_LIMITS: CoreLimits = Object.freeze({
  maxFields: CORE_LIMITS.MAX_FIELDS,
  maxIdLength: CORE_LIMITS.MAX_ID_LENGTH,
  maxLabelLength: CORE_LIMITS.MAX_LABEL_LENGTH,
  maxStringValueLength: CORE_LIMITS.MAX_STRING_VALUE_LENGTH,
  maxPayloadBytes: CORE_LIMITS.MAX_PAYLOAD_BYTES,
  maxEventIdCache: CORE_LIMITS.MAX_EVENT_ID_CACHE,
});

/**
 * Resolves configurable limits while clamping strictly to safe bounds
 * (1 <= value <= DEFAULT_CORE_LIMITS ceiling).
 */
export function resolveLimits(overrides?: Partial<CoreLimits>): CoreLimits {
  if (!overrides) return DEFAULT_CORE_LIMITS;

  const clamp = (value: number | undefined, ceiling: number): number => {
    if (value === undefined || !Number.isInteger(value) || value < 1) {
      return ceiling;
    }
    return Math.min(value, ceiling);
  };

  return Object.freeze({
    maxFields: clamp(overrides.maxFields, DEFAULT_CORE_LIMITS.maxFields),
    maxIdLength: clamp(overrides.maxIdLength, DEFAULT_CORE_LIMITS.maxIdLength),
    maxLabelLength: clamp(overrides.maxLabelLength, DEFAULT_CORE_LIMITS.maxLabelLength),
    maxStringValueLength: clamp(
      overrides.maxStringValueLength,
      DEFAULT_CORE_LIMITS.maxStringValueLength,
    ),
    maxPayloadBytes: clamp(overrides.maxPayloadBytes, DEFAULT_CORE_LIMITS.maxPayloadBytes),
    maxEventIdCache: clamp(overrides.maxEventIdCache, DEFAULT_CORE_LIMITS.maxEventIdCache),
  });
}

/**
 * Reserved object property names rejected at schema and proposal boundaries
 * to prevent prototype pollution (FR-02).
 */
export const FORBIDDEN_KEYS: readonly string[] = Object.freeze([
  '__proto__',
  'constructor',
  'prototype',
]);

export function isForbiddenKey(key: string): boolean {
  return FORBIDDEN_KEYS.includes(key);
}
