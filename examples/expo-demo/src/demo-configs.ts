import {
  FIELD_SERVICE_SCENARIO,
  FITNESS_ONBOARDING_SCENARIO,
  REGISTRATION_SCENARIO,
  type MockScenario,
} from '@shubhamnavadiya/voice-flow-adapter-mock';
import { defineSchema, type CompiledSchema } from '@shubhamnavadiya/voice-flow-core';

export type DemoUseCaseId = 'registration' | 'fitness' | 'field-service';

export interface DemoUseCase {
  readonly id: DemoUseCaseId;
  readonly title: string;
  readonly subtitle: string;
  readonly schema: CompiledSchema;
  readonly scenario: MockScenario;
  readonly suggestions: readonly string[];
}

export const DEMO_USE_CASES: readonly [DemoUseCase, ...DemoUseCase[]] = [
  {
    id: 'registration',
    title: 'Registration',
    subtitle: 'Full name, email, and city with structured mock proposals.',
    schema: defineSchema({
      id: 'demo-registration',
      version: 1,
      fields: [
        { id: 'fullName', kind: 'string', label: 'Full name', required: true, minLength: 2 },
        { id: 'email', kind: 'email', label: 'Email address', required: true },
        { id: 'city', kind: 'string', label: 'City', required: true },
        {
          id: 'syntheticSecretRef',
          kind: 'string',
          label: 'Reference code (manual only)',
          sensitive: true,
          description: 'Sensitive field — excluded from provider context by default.',
        },
      ],
    }),
    scenario: REGISTRATION_SCENARIO,
    suggestions: ['My name is Alex Example', 'My email is alex@example.com and city is Pune'],
  },
  {
    id: 'fitness',
    title: 'Fitness Onboarding',
    subtitle: 'Enum & integer validation with an initially invalid mock suggestion.',
    schema: defineSchema({
      id: 'demo-fitness',
      version: 1,
      fields: [
        { id: 'trainingGoal', kind: 'string', label: 'Training goal', required: true },
        {
          id: 'experienceLevel',
          kind: 'enum',
          label: 'Experience level',
          required: true,
          options: ['beginner', 'intermediate', 'advanced'],
        },
        {
          id: 'trainingDays',
          kind: 'integer',
          label: 'Training days per week',
          required: true,
          min: 1,
          max: 7,
        },
      ],
    }),
    scenario: FITNESS_ONBOARDING_SCENARIO,
    suggestions: [
      'I want strength training, expert level, 10 days a week',
      'Correction: intermediate level, 4 days a week',
    ],
  },
  {
    id: 'field-service',
    title: 'Field Service Report',
    subtitle: 'Multi-field report including boolean false (never treated as missing).',
    schema: defineSchema({
      id: 'demo-field-service',
      version: 1,
      fields: [
        { id: 'jobReference', kind: 'string', label: 'Job reference', required: true },
        { id: 'siteName', kind: 'string', label: 'Site name', required: true },
        {
          id: 'issueDescription',
          kind: 'string',
          label: 'Issue description',
          required: true,
          maxLength: 300,
        },
        {
          id: 'inspectionCompleted',
          kind: 'boolean',
          label: 'Inspection completed',
          required: true,
        },
      ],
    }),
    scenario: FIELD_SERVICE_SCENARIO,
    suggestions: ['Job FS-101 at North Plant, pump leak, not completed'],
  },
];
