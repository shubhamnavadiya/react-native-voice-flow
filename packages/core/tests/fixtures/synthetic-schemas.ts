import { defineSchema, type FieldSpec, type FormSchema } from '@shubhamnavadiya/voice-flow-core';

/**
 * Strictly synthetic test fixtures. Contains zero real user, client, or production data.
 */
export const REGISTRATION_SCHEMA = defineSchema({
  id: 'registration',
  version: 1,
  fields: [
    {
      id: 'fullName',
      kind: 'string',
      label: 'Full name',
      required: true,
      minLength: 2,
      maxLength: 80,
    },
    { id: 'email', kind: 'email', label: 'Email address', required: true },
    { id: 'phone', kind: 'phone', label: 'Phone number', required: false },
    { id: 'age', kind: 'integer', label: 'Age', required: true, min: 18, max: 120 },
    { id: 'birthDate', kind: 'date', label: 'Birth date', required: false },
    {
      id: 'role',
      kind: 'enum',
      label: 'Role',
      required: true,
      options: ['developer', 'designer', 'qa'],
    },
    {
      id: 'acceptUpdates',
      kind: 'boolean',
      label: 'Receive release updates',
      required: true,
      defaultValue: false,
    },
    {
      id: 'governmentIdSynthetic',
      kind: 'string',
      label: 'Synthetic reference ID',
      required: false,
      sensitive: true,
    },
  ],
});

export const FIELD_SERVICE_SCHEMA = defineSchema({
  id: 'field-service',
  version: 2,
  fields: [
    {
      id: 'siteCode',
      kind: 'string',
      label: 'Site code',
      required: true,
      minLength: 3,
      maxLength: 20,
    },
    { id: 'visitDate', kind: 'date', label: 'Visit date', required: true },
    { id: 'reading', kind: 'number', label: 'Meter reading', required: true, min: 0, max: 100000 },
    { id: 'resolved', kind: 'boolean', label: 'Issue resolved', required: true },
    {
      id: 'severity',
      kind: 'enum',
      label: 'Severity',
      required: true,
      options: ['low', 'medium', 'high'],
    },
    { id: 'notes', kind: 'string', label: 'Technician notes', required: false, maxLength: 500 },
  ],
});

export function buildSyntheticSchemaOfSize(fieldCount: number): FormSchema {
  const fields: FieldSpec[] = [];
  for (let i = 0; i < fieldCount; i++) {
    const mod = i % 4;
    if (mod === 0) {
      fields.push({
        id: `field_${String(i)}`,
        kind: 'string',
        label: `String field ${String(i)}`,
        required: i < fieldCount / 2,
        minLength: 1,
        maxLength: 120,
      });
    } else if (mod === 1) {
      fields.push({
        id: `field_${String(i)}`,
        kind: 'integer',
        label: `Integer field ${String(i)}`,
        required: i < fieldCount / 2,
        min: 0,
        max: 1000,
      });
    } else if (mod === 2) {
      fields.push({
        id: `field_${String(i)}`,
        kind: 'boolean',
        label: `Boolean field ${String(i)}`,
        required: false,
      });
    } else {
      fields.push({
        id: `field_${String(i)}`,
        kind: 'enum',
        label: `Enum field ${String(i)}`,
        required: false,
        options: ['alpha', 'beta', 'gamma'],
      });
    }
  }
  return {
    id: `synthetic-${String(fieldCount)}`,
    version: 1,
    fields,
  };
}
