import { z } from 'zod';
import { err, ok, type Result } from '../errors/sdk-error.js';
import { resolveLimits, type CoreLimits } from '../limits.js';
import type { ProposalEnvelope } from '../proposals/proposal.types.js';
import { checkJsonSafety } from '../utils/safe-data.js';
import {
  PROVIDER_ERROR_CODES,
  ProviderSdkError,
  type ProviderErrorCode,
} from './provider.errors.js';

export type NormalizedProviderEvent =
  | { readonly type: 'connecting'; readonly sessionId: string; readonly generation: number }
  | { readonly type: 'connected'; readonly sessionId: string; readonly generation: number }
  | {
      readonly type: 'disconnected';
      readonly sessionId: string;
      readonly generation: number;
      readonly recoverable: boolean;
      readonly reason?: string;
    }
  | {
      readonly type: 'status';
      readonly sessionId: string;
      readonly generation: number;
      readonly state: 'ready' | 'busy' | 'idle' | 'disconnected';
    }
  | {
      readonly type: 'partialTranscript';
      readonly sessionId: string;
      readonly generation: number;
      readonly text: string;
    }
  | {
      readonly type: 'finalTranscript';
      readonly sessionId: string;
      readonly generation: number;
      readonly text: string;
    }
  | {
      readonly type: 'proposal';
      readonly sessionId: string;
      readonly generation: number;
      readonly patch: ProposalEnvelope;
    }
  | {
      readonly type: 'message';
      readonly sessionId: string;
      readonly generation: number;
      readonly text: string;
    }
  | {
      readonly type: 'warning';
      readonly sessionId: string;
      readonly generation: number;
      readonly code: string;
      readonly message: string;
    }
  | {
      readonly type: 'error';
      readonly sessionId: string;
      readonly generation: number;
      readonly code: ProviderErrorCode;
      readonly message: string;
      readonly recoverable: boolean;
      readonly retryAfterMs?: number;
    }
  | { readonly type: 'ended'; readonly sessionId: string; readonly generation: number };

const PROVIDER_ERROR_CODE_LIST = Object.values(PROVIDER_ERROR_CODES) as [
  ProviderErrorCode,
  ...ProviderErrorCode[],
];

function createEventZodSchema(limits: CoreLimits) {
  const base = {
    sessionId: z.string().min(1).max(limits.maxIdLength),
    generation: z.number().int().min(0),
  };

  const scalarSchema = z.union([z.string(), z.number(), z.boolean(), z.null()]);
  const proposalChangeSchema = z.strictObject({
    fieldId: z.string().min(1).max(limits.maxIdLength),
    proposedValue: scalarSchema,
  });
  const proposalEnvelopeSchema = z.strictObject({
    schemaId: z.string().min(1).max(limits.maxIdLength),
    schemaVersion: z.number().int().positive(),
    sessionId: z.string().min(1).max(limits.maxIdLength),
    generation: z.number().int().min(0),
    eventId: z.string().min(1).max(limits.maxIdLength),
    baseRevision: z.number().int().min(0),
    changes: z.array(proposalChangeSchema).min(1).max(limits.maxFields),
  });

  return z.discriminatedUnion('type', [
    z.strictObject({ ...base, type: z.literal('connecting') }),
    z.strictObject({ ...base, type: z.literal('connected') }),
    z.strictObject({
      ...base,
      type: z.literal('disconnected'),
      recoverable: z.boolean(),
      reason: z.string().max(limits.maxLabelLength).optional(),
    }),
    z.strictObject({
      ...base,
      type: z.literal('status'),
      state: z.enum(['ready', 'busy', 'idle', 'disconnected']),
    }),
    z.strictObject({
      ...base,
      type: z.literal('partialTranscript'),
      text: z.string().max(limits.maxStringValueLength),
    }),
    z.strictObject({
      ...base,
      type: z.literal('finalTranscript'),
      text: z.string().max(limits.maxStringValueLength),
    }),
    z.strictObject({
      ...base,
      type: z.literal('proposal'),
      patch: proposalEnvelopeSchema,
    }),
    z.strictObject({
      ...base,
      type: z.literal('message'),
      text: z.string().max(limits.maxStringValueLength),
    }),
    z.strictObject({
      ...base,
      type: z.literal('warning'),
      code: z.string().min(1).max(limits.maxIdLength),
      message: z.string().max(limits.maxLabelLength * 2),
    }),
    z.strictObject({
      ...base,
      type: z.literal('error'),
      code: z.enum(PROVIDER_ERROR_CODE_LIST),
      message: z.string().max(limits.maxLabelLength * 2),
      recoverable: z.boolean(),
      retryAfterMs: z.number().int().min(0).max(60_000).optional(),
    }),
    z.strictObject({ ...base, type: z.literal('ended') }),
  ]);
}

/**
 * Validates an untrusted provider event at runtime before routing.
 * Enforces JSON safety, prototype-key rejection, payload bounds, and strict schema shapes.
 */
export function validateProviderEvent(
  input: unknown,
  limitsOverride?: Partial<CoreLimits>,
): Result<NormalizedProviderEvent, ProviderSdkError> {
  const limits = resolveLimits(limitsOverride);
  const safety = checkJsonSafety(input, limits.maxPayloadBytes, 8);
  if (!safety.ok) {
    return err(
      new ProviderSdkError(
        PROVIDER_ERROR_CODES.INVALID_PROVIDER_EVENT,
        'Provider event rejected by safety checks.',
        {
          recoverable: false,
          operation: 'validateProviderEvent',
          meta: { reason: safety.reason ?? 'invalid' },
        },
      ),
    );
  }

  const parsed = createEventZodSchema(limits).safeParse(input);
  if (!parsed.success) {
    return err(
      new ProviderSdkError(
        PROVIDER_ERROR_CODES.INVALID_PROVIDER_EVENT,
        'Provider event failed strict schema validation.',
        {
          recoverable: false,
          operation: 'validateProviderEvent',
          meta: { issueCount: parsed.error.issues.length },
        },
      ),
    );
  }

  return ok(Object.freeze(parsed.data) as NormalizedProviderEvent);
}
