/**
 * Default safety limits aligned with SRS NFR-07.
 * Consumers may configure stricter (lower) limits in Phase 1+.
 */
export const CORE_LIMITS = Object.freeze({
  MAX_FIELDS: 100,
  MAX_ID_LENGTH: 256,
  MAX_LABEL_LENGTH: 256,
  MAX_STRING_VALUE_LENGTH: 4096,
  MAX_PAYLOAD_BYTES: 64 * 1024,
  MAX_EVENT_ID_CACHE: 200,
});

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
