import type { FormSchema, ProposedPatch } from '@shubhamnavadiya/voice-flow-core';

/**
 * Strictly synthetic fixture schema for unit and contract tests.
 * Contains no personal, client, or production data.
 */
export const SYNTHETIC_ONBOARDING_SCHEMA: FormSchema = Object.freeze({
  id: 'synthetic-onboarding',
  version: 1,
  fields: Object.freeze([
    Object.freeze({
      id: 'displayName',
      kind: 'string',
      label: 'Display Name',
      required: true,
      minLength: 1,
      maxLength: 80,
    }),
    Object.freeze({
      id: 'contactEmail',
      kind: 'email',
      label: 'Contact Email',
      required: true,
    }),
    Object.freeze({
      id: 'prefersTextOnly',
      kind: 'boolean',
      label: 'Prefer Text Input',
      defaultValue: false,
    }),
    Object.freeze({
      id: 'partySize',
      kind: 'integer',
      label: 'Team Size',
      min: 1,
      max: 50,
    }),
    Object.freeze({
      id: 'role',
      kind: 'enum',
      label: 'Role',
      options: Object.freeze(['developer', 'designer', 'other']),
    }),
  ]),
});

export const SYNTHETIC_VALID_PATCH: ProposedPatch = Object.freeze({
  schemaId: 'synthetic-onboarding',
  schemaVersion: 1,
  sessionId: 'sess-synthetic-001',
  eventId: 'evt-synthetic-001',
  baseRevision: 0,
  changes: Object.freeze([
    Object.freeze({ fieldId: 'displayName', value: 'Ada Demo' }),
    Object.freeze({ fieldId: 'prefersTextOnly', value: false }),
  ]),
});
