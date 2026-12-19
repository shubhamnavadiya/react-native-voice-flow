import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CORE_LIMITS,
  CORE_PACKAGE_INFO,
  FORBIDDEN_KEYS,
  PACKAGE_METADATA_SCHEMA,
  VOICE_FLOW_ERROR_CODES,
  VoiceFlowError,
  isForbiddenKey,
} from '@shubhamnavadiya/voice-flow-core';
import { SYNTHETIC_ONBOARDING_SCHEMA, SYNTHETIC_VALID_PATCH } from './fixtures/synthetic-schema.js';

describe('@shubhamnavadiya/voice-flow-core foundation', () => {
  it('exports validated immutable package metadata marked core-engine-ready', () => {
    expect(CORE_PACKAGE_INFO.name).toBe('@shubhamnavadiya/voice-flow-core');
    expect(CORE_PACKAGE_INFO.version).toBe('0.1.0-beta.1');
    expect(CORE_PACKAGE_INFO.contractVersion).toBe(1);
    expect(CORE_PACKAGE_INFO.status).toBe('core-engine-ready');
    expect(Object.isFrozen(CORE_PACKAGE_INFO)).toBe(true);
  });

  it('rejects unknown or malformed metadata fields via strict Zod schema', () => {
    expect(() =>
      PACKAGE_METADATA_SCHEMA.parse({
        name: '@shubhamnavadiya/voice-flow-core',
        version: '0.0.0',
        contractVersion: 1,
        status: 'foundation-only',
        unexpected: true,
      }),
    ).toThrow();
  });

  it('enforces SRS NFR-07 default safety limits and forbidden prototype keys', () => {
    expect(CORE_LIMITS.MAX_FIELDS).toBe(100);
    expect(CORE_LIMITS.MAX_ID_LENGTH).toBe(256);
    expect(CORE_LIMITS.MAX_LABEL_LENGTH).toBe(256);
    expect(CORE_LIMITS.MAX_STRING_VALUE_LENGTH).toBe(4096);
    expect(CORE_LIMITS.MAX_PAYLOAD_BYTES).toBe(64 * 1024);
    expect(CORE_LIMITS.MAX_EVENT_ID_CACHE).toBe(200);
    expect(Object.isFrozen(CORE_LIMITS)).toBe(true);

    expect(FORBIDDEN_KEYS).toEqual(['__proto__', 'constructor', 'prototype']);
    expect(isForbiddenKey('__proto__')).toBe(true);
    expect(isForbiddenKey('constructor')).toBe(true);
    expect(isForbiddenKey('prototype')).toBe(true);
    expect(isForbiddenKey('displayName')).toBe(false);
  });

  it('creates named VoiceFlowError instances with code, recoverable flag, and optional cause', () => {
    const rootCause = new Error('synthetic cause');
    const error = new VoiceFlowError(
      VOICE_FLOW_ERROR_CODES.STALE_REVISION,
      'Proposal revision is stale',
      { recoverable: true, cause: rootCause },
    );

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(VoiceFlowError);
    expect(error.name).toBe('VoiceFlowError');
    expect(error.code).toBe('VF_STALE_REVISION');
    expect(error.recoverable).toBe(true);
    expect(error.cause).toBe(rootCause);
  });

  it('defaults VoiceFlowError.recoverable to false when omitted', () => {
    const error = new VoiceFlowError(VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA, 'Schema rejected');
    expect(error.recoverable).toBe(false);
    expect(error.cause).toBeUndefined();
  });

  it('supports strongly typed synthetic schema and proposal fixtures', () => {
    expect(SYNTHETIC_ONBOARDING_SCHEMA.fields.length).toBe(5);
    expect(SYNTHETIC_VALID_PATCH.schemaId).toBe(SYNTHETIC_ONBOARDING_SCHEMA.id);
    expect(SYNTHETIC_VALID_PATCH.baseRevision).toBe(0);
    expect(SYNTHETIC_VALID_PATCH.changes[1]?.value).toBe(false);
  });

  it('declares no React, React Native, Expo, or AI provider dependencies', () => {
    const pkgPath = resolve(process.cwd(), 'packages/core/package.json');
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
      dependencies?: Record<string, string>;
      peerDependencies?: Record<string, string>;
    };
    const depNames = [
      ...Object.keys(pkg.dependencies ?? {}),
      ...Object.keys(pkg.peerDependencies ?? {}),
    ];
    expect(depNames).toEqual(['zod']);
  });
});
