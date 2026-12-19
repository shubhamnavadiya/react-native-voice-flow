/**
 * Injected clock port keeping the pure reducer free of Date.now() calls.
 */
export interface ClockPort {
  now(): number;
}

/**
 * Injected ID generator port keeping the pure reducer free of random ID generation.
 */
export interface IdGeneratorPort {
  nextId(prefix?: string): string;
}

/**
 * Creates a deterministic, instance-scoped sequential ID generator.
 * Uses zero global state and zero randomness.
 */
export function createSequentialIdGenerator(namespace = 'vf'): IdGeneratorPort {
  let counter = 0;
  return {
    nextId(prefix?: string): string {
      counter += 1;
      return prefix
        ? `${namespace}-${prefix}-${String(counter)}`
        : `${namespace}-${String(counter)}`;
    },
  };
}
