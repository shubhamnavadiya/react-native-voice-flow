import { z } from 'zod';
import { CORE_ERROR_CODES } from '../errors/error.codes.js';
import { ProposalError, err, ok, type Result } from '../errors/sdk-error.js';
import type { CoreLimits } from '../limits.js';
import type { CompiledSchema } from '../schema/schema.types.js';
import { checkJsonSafety, hasForbiddenKey } from '../utils/safe-data.js';
import type { ProposalEnvelope, ProposalPolicy } from './proposal.types.js';

const SCALAR_ZOD = z.union([z.string(), z.number(), z.boolean(), z.null()]);

function createProposalZodSchema(limits: CoreLimits) {
  const changeSchema = z.strictObject({
    fieldId: z.string().min(1).max(limits.maxIdLength),
    proposedValue: SCALAR_ZOD,
  });

  return z.strictObject({
    schemaId: z.string().min(1).max(limits.maxIdLength),
    schemaVersion: z.number().int().positive(),
    sessionId: z.string().min(1).max(limits.maxIdLength),
    generation: z.number().int().min(0),
    eventId: z.string().min(1).max(limits.maxIdLength),
    baseRevision: z.number().int().min(0),
    changes: z.array(changeSchema).min(1).max(limits.maxFields),
  });
}

export interface ProposalValidationContext {
  readonly schema: CompiledSchema;
  readonly sessionId: string;
  readonly generation: number;
  readonly currentRevision: number;
  readonly processedEventIds: ReadonlySet<string>;
  readonly limits: CoreLimits;
  readonly policy?: ProposalPolicy;
}

/**
 * Atomically validates an untrusted proposal envelope before any state mutation.
 * Rejects malformed payloads, mismatches, duplicates, stale revisions, unknown
 * fields, unsafe keys, and sensitive fields (unless explicitly permitted).
 */
export function validateProposalEnvelope(
  input: unknown,
  context: ProposalValidationContext,
): Result<ProposalEnvelope, ProposalError> {
  const safety = checkJsonSafety(input, context.limits.maxPayloadBytes, 6);
  if (!safety.ok) {
    const detailCode =
      safety.reason === 'payload_too_large'
        ? CORE_ERROR_CODES.PAYLOAD_TOO_LARGE
        : safety.reason === 'forbidden_key'
          ? CORE_ERROR_CODES.UNSAFE_FIELD_ID
          : CORE_ERROR_CODES.INVALID_PROPOSAL;
    return err(
      new ProposalError('Proposal rejected by boundary safety checks.', {
        detailCode,
        meta: { reason: safety.reason ?? 'invalid' },
      }),
    );
  }

  const parsed = createProposalZodSchema(context.limits).safeParse(input);
  if (!parsed.success) {
    return err(
      new ProposalError('Proposal failed strict envelope validation.', {
        detailCode: CORE_ERROR_CODES.INVALID_PROPOSAL,
        meta: { issueCount: parsed.error.issues.length },
      }),
    );
  }

  const envelope = parsed.data;

  if (
    envelope.schemaId !== context.schema.id ||
    envelope.schemaVersion !== context.schema.version
  ) {
    return err(
      new ProposalError('Proposal schema identity or version does not match active form.', {
        detailCode: CORE_ERROR_CODES.PROPOSAL_SCHEMA_MISMATCH,
      }),
    );
  }

  if (envelope.sessionId !== context.sessionId) {
    return err(
      new ProposalError('Proposal sessionId does not match active session.', {
        detailCode: CORE_ERROR_CODES.PROPOSAL_SESSION_MISMATCH,
      }),
    );
  }

  if (envelope.generation !== context.generation) {
    return err(
      new ProposalError('Proposal generation does not match active session generation.', {
        detailCode: CORE_ERROR_CODES.PROPOSAL_GENERATION_MISMATCH,
      }),
    );
  }

  if (context.processedEventIds.has(envelope.eventId)) {
    return err(
      new ProposalError('Proposal eventId was already processed.', {
        detailCode: CORE_ERROR_CODES.PROPOSAL_DUPLICATE_EVENT,
      }),
    );
  }

  if (envelope.baseRevision !== context.currentRevision) {
    return err(
      new ProposalError('Proposal baseRevision does not match current form revision.', {
        detailCode: CORE_ERROR_CODES.PROPOSAL_STALE_REVISION,
        meta: {
          expectedRevision: context.currentRevision,
          receivedRevision: envelope.baseRevision,
        },
      }),
    );
  }

  const seenFields = new Set<string>();
  const allowSensitive = context.policy?.allowSensitiveProviderProposals ?? false;

  for (const change of envelope.changes) {
    if (hasForbiddenKey(change.fieldId)) {
      return err(
        new ProposalError('Proposal contains a forbidden field identifier.', {
          detailCode: CORE_ERROR_CODES.UNSAFE_FIELD_ID,
        }),
      );
    }

    if (seenFields.has(change.fieldId)) {
      return err(
        new ProposalError('Proposal contains duplicate changes for the same field.', {
          detailCode: CORE_ERROR_CODES.PROPOSAL_DUPLICATE_FIELD,
          fieldId: change.fieldId,
        }),
      );
    }
    seenFields.add(change.fieldId);

    if (!context.schema.fieldsById.has(change.fieldId)) {
      return err(
        new ProposalError('Proposal references an unknown field.', {
          detailCode: CORE_ERROR_CODES.UNKNOWN_FIELD,
          fieldId: change.fieldId,
        }),
      );
    }

    if (!allowSensitive && context.schema.sensitiveFieldIds.has(change.fieldId)) {
      return err(
        new ProposalError('Provider proposals are blocked for sensitive fields.', {
          detailCode: CORE_ERROR_CODES.PROPOSAL_SENSITIVE_FIELD_BLOCKED,
          fieldId: change.fieldId,
        }),
      );
    }
  }

  return ok(
    Object.freeze({
      schemaId: envelope.schemaId,
      schemaVersion: envelope.schemaVersion,
      sessionId: envelope.sessionId,
      generation: envelope.generation,
      eventId: envelope.eventId,
      baseRevision: envelope.baseRevision,
      changes: Object.freeze(
        envelope.changes.map((c) =>
          Object.freeze({ fieldId: c.fieldId, proposedValue: c.proposedValue }),
        ),
      ),
    }),
  );
}
