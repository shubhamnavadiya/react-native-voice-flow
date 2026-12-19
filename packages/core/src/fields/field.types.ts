import type { FieldSource, FieldStatus, Scalar } from '../contracts.js';
import type { FieldError } from '../errors/sdk-error.js';

export interface CoreFieldState {
  readonly id: string;
  readonly value: Scalar;
  readonly status: FieldStatus;
  readonly source?: FieldSource;
  readonly version: number;
  readonly confirmed: boolean;
  readonly errors: readonly FieldError[];
  readonly pendingProposalEventId?: string;
}

export interface PriorFieldSnapshot {
  readonly value: Scalar;
  readonly status: FieldStatus;
  readonly source?: FieldSource;
  readonly confirmed: boolean;
  readonly errors: readonly FieldError[];
}
