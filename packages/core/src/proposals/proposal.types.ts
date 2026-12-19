import type { Scalar } from '../contracts.js';

export interface ProposalFieldChange {
  readonly fieldId: string;
  readonly proposedValue: Scalar;
}

/**
 * Strict, untrusted AI proposal envelope for Phase 1.
 * Adapters map provider outputs (including legacy ProposedPatch) into this envelope.
 */
export interface ProposalEnvelope {
  readonly schemaId: string;
  readonly schemaVersion: number;
  readonly sessionId: string;
  readonly generation: number;
  readonly eventId: string;
  readonly baseRevision: number;
  readonly changes: readonly ProposalFieldChange[];
}

export interface ProposalPolicy {
  /**
   * Sensitive fields are blocked from provider proposals by default (FR-18).
   * Host must opt in explicitly.
   */
  readonly allowSensitiveProviderProposals?: boolean;
}
