import {
  VOICE_FLOW_ERROR_CODES,
  VoiceFlowError,
  err,
  ok,
  type ProviderErrorCode,
  type Result,
  type Scalar,
} from '@shubhamnavadiya/voice-flow-core';

export const MOCK_SCENARIO_LIMITS = Object.freeze({
  MAX_STEPS: 50,
  MAX_EVENTS_PER_STEP: 25,
  MAX_DELAY_MS: 60_000,
  MAX_CHANGES_PER_PROPOSAL: 50,
});

export interface MockProposalChange {
  readonly fieldId: string;
  readonly value: Scalar;
}

export type MockScenarioEvent =
  | {
      readonly kind: 'partialTranscript';
      readonly text: string;
      readonly delayMs?: number;
    }
  | {
      readonly kind: 'finalTranscript';
      readonly text: string;
      readonly delayMs?: number;
    }
  | {
      readonly kind: 'proposal';
      readonly eventId?: string;
      readonly changes: readonly MockProposalChange[];
      /** Optional explicit overrides for negative testing (e.g., stale revision or wrong generation). */
      readonly overrideBaseRevision?: number;
      readonly overrideGeneration?: number;
      readonly overrideSessionId?: string;
      readonly overrideSchemaVersion?: number;
      readonly delayMs?: number;
    }
  | {
      readonly kind: 'message';
      readonly text: string;
      readonly delayMs?: number;
    }
  | {
      readonly kind: 'warning';
      readonly code: string;
      readonly message: string;
      readonly delayMs?: number;
    }
  | {
      readonly kind: 'error';
      readonly code: ProviderErrorCode;
      readonly message: string;
      readonly recoverable: boolean;
      readonly retryAfterMs?: number;
      readonly delayMs?: number;
    }
  | {
      readonly kind: 'disconnected';
      readonly recoverable: boolean;
      readonly reason?: string;
      readonly delayMs?: number;
    }
  | {
      readonly kind: 'ended';
      readonly delayMs?: number;
    }
  | {
      /** Deliberately emits an arbitrary raw payload for negative-test fixtures only. */
      readonly kind: 'raw';
      readonly payload: unknown;
      readonly delayMs?: number;
    };

export interface MockScenarioStep {
  /** Normalized input string match (case-insensitive, trimmed, collapsed whitespace). */
  readonly input: string;
  readonly events: readonly MockScenarioEvent[];
}

export interface MockScenario {
  readonly id: string;
  readonly description?: string;
  readonly steps: readonly MockScenarioStep[];
}

export function normalizeMockInput(input: string): string {
  return input.trim().replace(/\s+/g, ' ').toLowerCase();
}

function isValidScalar(value: unknown): value is Scalar {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return true;
  }
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidDelay(delayMs: unknown): boolean {
  if (delayMs === undefined) return true;
  return (
    typeof delayMs === 'number' &&
    Number.isFinite(delayMs) &&
    delayMs >= 0 &&
    delayMs <= MOCK_SCENARIO_LIMITS.MAX_DELAY_MS
  );
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validates a mock scenario definition strictly and enforces step/event bounds.
 */
export function parseMockScenario(raw: unknown): Result<MockScenario> {
  if (!isPlainRecord(raw)) {
    return err(
      new VoiceFlowError(VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA, 'Mock scenario must be an object.'),
    );
  }
  const id = raw['id'];
  if (typeof id !== 'string' || id.trim().length === 0) {
    return err(
      new VoiceFlowError(VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA, 'Mock scenario id is required.'),
    );
  }
  const description = raw['description'];
  const rawSteps = raw['steps'];
  if (!Array.isArray(rawSteps) || rawSteps.length === 0) {
    return err(
      new VoiceFlowError(
        VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA,
        'Mock scenario must contain at least one step.',
      ),
    );
  }
  if (rawSteps.length > MOCK_SCENARIO_LIMITS.MAX_STEPS) {
    return err(
      new VoiceFlowError(
        VOICE_FLOW_ERROR_CODES.LIMIT_EXCEEDED,
        'Mock scenario exceeds maximum step count.',
      ),
    );
  }

  const seenInputs = new Set<string>();
  const frozenSteps: MockScenarioStep[] = [];

  for (const rawStep of rawSteps) {
    if (!isPlainRecord(rawStep)) {
      return err(
        new VoiceFlowError(
          VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA,
          'Scenario step must be an object.',
        ),
      );
    }
    const stepInput = rawStep['input'];
    if (typeof stepInput !== 'string' || stepInput.trim().length === 0) {
      return err(
        new VoiceFlowError(
          VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA,
          'Scenario step input must be a non-empty string.',
        ),
      );
    }
    const normalizedKey = normalizeMockInput(stepInput);
    if (seenInputs.has(normalizedKey)) {
      return err(
        new VoiceFlowError(
          VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA,
          'Duplicate normalized input in mock scenario.',
        ),
      );
    }
    seenInputs.add(normalizedKey);

    const rawEvents = rawStep['events'];
    if (
      !Array.isArray(rawEvents) ||
      rawEvents.length === 0 ||
      rawEvents.length > MOCK_SCENARIO_LIMITS.MAX_EVENTS_PER_STEP
    ) {
      return err(
        new VoiceFlowError(
          VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA,
          'Scenario step events count is out of bounds.',
        ),
      );
    }

    const frozenEvents: MockScenarioEvent[] = [];
    for (const rawEvent of rawEvents) {
      if (!isPlainRecord(rawEvent) || typeof rawEvent['kind'] !== 'string') {
        return err(
          new VoiceFlowError(
            VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA,
            'Scenario event must be an object with a string kind.',
          ),
        );
      }
      if (!isValidDelay(rawEvent['delayMs'])) {
        return err(
          new VoiceFlowError(
            VOICE_FLOW_ERROR_CODES.LIMIT_EXCEEDED,
            'Scenario event delayMs is invalid or exceeds limit.',
          ),
        );
      }
      if (rawEvent['kind'] === 'proposal') {
        const rawChanges = rawEvent['changes'];
        if (
          !Array.isArray(rawChanges) ||
          rawChanges.length === 0 ||
          rawChanges.length > MOCK_SCENARIO_LIMITS.MAX_CHANGES_PER_PROPOSAL
        ) {
          return err(
            new VoiceFlowError(
              VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA,
              'Proposal event changes count is out of bounds.',
            ),
          );
        }
        for (const rawChange of rawChanges) {
          if (
            !isPlainRecord(rawChange) ||
            typeof rawChange['fieldId'] !== 'string' ||
            rawChange['fieldId'].trim().length === 0 ||
            !isValidScalar(rawChange['value'])
          ) {
            return err(
              new VoiceFlowError(
                VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA,
                'Proposal change contains invalid fieldId or non-scalar value.',
              ),
            );
          }
        }
      }
      frozenEvents.push(Object.freeze({ ...(rawEvent as unknown as MockScenarioEvent) }));
    }

    frozenSteps.push(
      Object.freeze({
        input: stepInput,
        events: Object.freeze(frozenEvents),
      }),
    );
  }

  return ok(
    Object.freeze({
      id,
      ...(typeof description === 'string' ? { description } : {}),
      steps: Object.freeze(frozenSteps),
    }),
  );
}

/**
 * Defines and validates a deterministic mock scenario.
 * Throws VoiceFlowError on invalid developer configuration.
 */
export function defineMockScenario(input: MockScenario): MockScenario {
  const result = parseMockScenario(input);
  if (!result.ok) {
    throw result.error;
  }
  return result.value;
}
