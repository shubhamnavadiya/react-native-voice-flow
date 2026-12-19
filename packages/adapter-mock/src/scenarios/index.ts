import { PROVIDER_ERROR_CODES } from '@shubhamnavadiya/voice-flow-core';
import { defineMockScenario } from '../mock.scenario.js';

/**
 * Strictly synthetic scenarios for deterministic SDK testing and demonstrations.
 * Contains zero real customer, personal, or proprietary data.
 */

export const REGISTRATION_SCENARIO = defineMockScenario({
  id: 'registration-demo',
  description:
    'Synthetic registration flow with partial/final transcripts and structured proposals.',
  steps: [
    {
      input: 'My name is Alex Example',
      events: [
        { kind: 'partialTranscript', text: 'My name is Alex...' },
        { kind: 'finalTranscript', text: 'My name is Alex Example' },
        {
          kind: 'proposal',
          changes: [{ fieldId: 'fullName', value: 'Alex Example' }],
        },
        { kind: 'message', text: 'Simulated proposal created for fullName.' },
      ],
    },
    {
      input: 'My email is alex@example.com and city is Pune',
      events: [
        { kind: 'finalTranscript', text: 'My email is alex@example.com and city is Pune' },
        {
          kind: 'proposal',
          changes: [
            { fieldId: 'email', value: 'alex@example.com' },
            { fieldId: 'city', value: 'Pune' },
          ],
        },
      ],
    },
  ],
});

export const FITNESS_ONBOARDING_SCENARIO = defineMockScenario({
  id: 'fitness-onboarding',
  description: 'Tests enum and numeric validation with an initially invalid provider proposal.',
  steps: [
    {
      input: 'I want strength training, expert level, 10 days a week',
      events: [
        {
          kind: 'proposal',
          changes: [
            { fieldId: 'trainingGoal', value: 'strength' },
            { fieldId: 'experienceLevel', value: 'expert-invalid' },
            { fieldId: 'trainingDays', value: 10 },
          ],
        },
      ],
    },
    {
      input: 'Correction: intermediate level, 4 days a week',
      events: [
        {
          kind: 'proposal',
          changes: [
            { fieldId: 'experienceLevel', value: 'intermediate' },
            { fieldId: 'trainingDays', value: 4 },
          ],
        },
      ],
    },
  ],
});

export const FIELD_SERVICE_SCENARIO = defineMockScenario({
  id: 'field-service-report',
  description: 'Multi-field proposal including boolean false for inspectionCompleted.',
  steps: [
    {
      input: 'Job FS-101 at North Plant, pump leak, not completed',
      events: [
        {
          kind: 'proposal',
          changes: [
            { fieldId: 'jobReference', value: 'FS-101' },
            { fieldId: 'siteName', value: 'North Plant' },
            { fieldId: 'issueDescription', value: 'Minor pump seal leak observed.' },
            { fieldId: 'inspectionCompleted', value: false },
          ],
        },
      ],
    },
  ],
});

export const SENSITIVE_FIELD_SCENARIO = defineMockScenario({
  id: 'sensitive-field-guard',
  description: 'Attempts an unauthorized update to a sensitive field (rejected by core).',
  steps: [
    {
      input: 'Try setting sensitive ref to SYNTH-999',
      events: [
        {
          kind: 'proposal',
          changes: [{ fieldId: 'syntheticSecretRef', value: 'SYNTH-999' }],
        },
      ],
    },
  ],
});

export const PROVIDER_FAILURE_SCENARIO = defineMockScenario({
  id: 'provider-failure',
  description: 'Emits a recoverable disconnect event for reconnect/manual-fallback testing.',
  steps: [
    {
      input: 'Simulate disconnect',
      events: [
        {
          kind: 'disconnected',
          recoverable: true,
          reason: 'Simulated transient disconnect.',
        },
      ],
    },
    {
      input: 'Simulate fatal error',
      events: [
        {
          kind: 'error',
          code: PROVIDER_ERROR_CODES.PROVIDER_UNAUTHORIZED,
          message: 'Simulated auth error.',
          recoverable: false,
        },
      ],
    },
  ],
});

export const REVISION_CONFLICT_SCENARIO = defineMockScenario({
  id: 'revision-conflict',
  description: 'Delayed proposal arrives with stale baseRevision after manual user edit.',
  steps: [
    {
      input: 'Delayed name suggestion',
      events: [
        {
          kind: 'proposal',
          delayMs: 100,
          overrideBaseRevision: 0,
          changes: [{ fieldId: 'fullName', value: 'Stale AI Suggestion' }],
        },
      ],
    },
  ],
});

export const CANCELLATION_SCENARIO = defineMockScenario({
  id: 'cancellation-test',
  description: 'Emits delayed proposal to verify cancellation and disposal suppress late events.',
  steps: [
    {
      input: 'Slow proposal',
      events: [
        {
          kind: 'proposal',
          delayMs: 500,
          changes: [{ fieldId: 'fullName', value: 'Late Cancelled Value' }],
        },
      ],
    },
  ],
});
