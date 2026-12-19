import type { Scalar } from '../contracts.js';

export type SubmissionPreparationStatus = 'idle' | 'ready';

export interface PreparedSubmission {
  readonly schemaId: string;
  readonly schemaVersion: number;
  readonly sessionId: string;
  readonly generation: number;
  readonly revision: number;
  readonly idempotencyKey: string;
  readonly values: Readonly<Record<string, Scalar>>;
}
