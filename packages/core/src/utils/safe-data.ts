/**
 * Pure JavaScript UTF-8 byte length calculation (no Node Buffer or DOM TextEncoder needed).
 * Ensures portability across Node.js, Hermes, JSC, and browsers.
 */
export function estimateUtf8Bytes(input: string): number {
  let bytes = 0;
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code < 0x80) {
      bytes += 1;
    } else if (code < 0x800) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff) {
      // Surrogate pair (4 UTF-8 bytes)
      bytes += 4;
      i += 1;
    } else {
      bytes += 3;
    }
  }
  return bytes;
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export const FORBIDDEN_PROPERTY_KEYS = new Set<string>(['__proto__', 'constructor', 'prototype']);

export function hasForbiddenKey(key: string): boolean {
  return FORBIDDEN_PROPERTY_KEYS.has(key);
}

export interface JsonSafetyCheckResult {
  readonly ok: boolean;
  readonly reason?:
    'circular' | 'forbidden_key' | 'max_depth' | 'payload_too_large' | 'non_json_value';
  readonly estimatedBytes?: number;
}

/**
 * Validates that an untrusted value is JSON-compatible, acyclic, free of
 * prototype-pollution keys, within max depth, and within byte limit WITHOUT
 * invoking JSON.stringify (safe against circular references and DoS).
 */
export function checkJsonSafety(
  root: unknown,
  maxBytes: number,
  maxDepth = 10,
): JsonSafetyCheckResult {
  const seen = new WeakSet();
  let bytes = 0;

  function visit(value: unknown, depth: number): JsonSafetyCheckResult {
    if (depth > maxDepth) {
      return { ok: false, reason: 'max_depth' };
    }
    if (bytes > maxBytes) {
      return { ok: false, reason: 'payload_too_large', estimatedBytes: bytes };
    }

    if (value === null) {
      bytes += 4;
      return bytes > maxBytes
        ? { ok: false, reason: 'payload_too_large', estimatedBytes: bytes }
        : { ok: true };
    }

    const type = typeof value;
    if (type === 'string') {
      bytes += estimateUtf8Bytes(value as string) + 2;
      return bytes > maxBytes
        ? { ok: false, reason: 'payload_too_large', estimatedBytes: bytes }
        : { ok: true };
    }
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) {
        return { ok: false, reason: 'non_json_value' };
      }
      bytes += String(value).length;
      return bytes > maxBytes
        ? { ok: false, reason: 'payload_too_large', estimatedBytes: bytes }
        : { ok: true };
    }
    if (type === 'boolean') {
      bytes += value ? 4 : 5;
      return bytes > maxBytes
        ? { ok: false, reason: 'payload_too_large', estimatedBytes: bytes }
        : { ok: true };
    }
    if (type !== 'object') {
      // undefined, function, symbol, bigint
      return { ok: false, reason: 'non_json_value' };
    }

    const obj = value as object;
    if (seen.has(obj)) {
      return { ok: false, reason: 'circular' };
    }
    seen.add(obj);

    if (Array.isArray(value)) {
      bytes += 2;
      for (const item of value) {
        const res = visit(item, depth + 1);
        if (!res.ok) return res;
        bytes += 1;
      }
      return bytes > maxBytes
        ? { ok: false, reason: 'payload_too_large', estimatedBytes: bytes }
        : { ok: true };
    }

    if (!isPlainObject(value)) {
      return { ok: false, reason: 'non_json_value' };
    }

    bytes += 2;
    const keys = Object.getOwnPropertyNames(value);
    for (const key of keys) {
      if (hasForbiddenKey(key)) {
        return { ok: false, reason: 'forbidden_key' };
      }
      const propValue = value[key];
      if (propValue === undefined) {
        continue;
      }
      bytes += estimateUtf8Bytes(key) + 3;
      const res = visit(propValue, depth + 1);
      if (!res.ok) return res;
      bytes += 1;
    }

    return bytes > maxBytes
      ? { ok: false, reason: 'payload_too_large', estimatedBytes: bytes }
      : { ok: true };
  }

  const finalResult = visit(root, 0);
  if (!finalResult.ok) return finalResult;
  return { ok: true, estimatedBytes: bytes };
}

/**
 * Recursively freezes plain objects and arrays while guarding against cycles.
 * Skips Maps/Sets internals because JS Object.freeze does not make Map immutable.
 */
export function deepFreeze<T>(value: T, seen = new WeakSet()): T {
  if (typeof value !== 'object' || value === null) {
    return value;
  }
  const obj = value as object;
  if (seen.has(obj)) {
    return value;
  }
  seen.add(obj);

  if (Array.isArray(value)) {
    for (const item of value) {
      deepFreeze(item, seen);
    }
    return Object.freeze(value);
  }

  if (isPlainObject(value)) {
    for (const key of Object.getOwnPropertyNames(value)) {
      deepFreeze(value[key], seen);
    }
    return Object.freeze(value);
  }

  return Object.freeze(value);
}

/**
 * Converts a Map or entry list into a frozen null-safe plain record without
 * triggering prototype setters (even if a key ever matched a prototype slot).
 */
export function toSafeFrozenRecord<V>(
  entries: Iterable<readonly [string, V]>,
): Readonly<Record<string, V>> {
  const record: Record<string, V> = Object.create(null) as Record<string, V>;
  for (const [key, value] of entries) {
    if (hasForbiddenKey(key)) {
      continue;
    }
    Object.defineProperty(record, key, {
      value,
      enumerable: true,
      writable: false,
      configurable: false,
    });
  }
  return Object.freeze(record);
}
