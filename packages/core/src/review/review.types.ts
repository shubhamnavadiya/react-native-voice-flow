import type { CoreFieldState } from '../fields/field.types.js';

export type CoreReviewState = 'editing' | 'review' | 'confirmed';

export interface ReviewSnapshot {
  readonly schemaId: string;
  readonly schemaVersion: number;
  readonly sessionId: string;
  readonly generation: number;
  readonly revision: number;
  readonly fields: readonly CoreFieldState[];
  readonly missingFieldIds: readonly string[];
  readonly invalidFieldIds: readonly string[];
  readonly pendingProposalFieldIds: readonly string[];
}
