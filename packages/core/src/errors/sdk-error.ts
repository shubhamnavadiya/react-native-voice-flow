import { VOICE_FLOW_ERROR_CODES, VoiceFlowError, type VoiceFlowErrorCode } from '../errors.js';
import type { CoreErrorCode } from './error.codes.js';

export type SafeErrorMeta = Readonly<Record<string, string | number | boolean>>;

export interface FieldError {
  readonly code: CoreErrorCode;
  readonly fieldId?: string;
  readonly message: string;
  readonly recoverable: boolean;
  readonly meta?: SafeErrorMeta;
}

export type Result<T, E = VoiceFlowError> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return Object.freeze({ ok: true, value });
}

export function err<E>(error: E): Result<never, E> {
  return Object.freeze({ ok: false, error });
}

export interface SdkErrorDetails {
  readonly detailCode: CoreErrorCode;
  readonly fieldId?: string;
  readonly recoverable?: boolean;
  readonly meta?: SafeErrorMeta;
  readonly issues?: readonly FieldError[];
  readonly cause?: unknown;
}

export class SdkError extends VoiceFlowError {
  public readonly detailCode: CoreErrorCode;
  public readonly fieldId: string | undefined;
  public readonly meta: SafeErrorMeta | undefined;
  public readonly issues: readonly FieldError[] | undefined;

  public constructor(code: VoiceFlowErrorCode, message: string, details: SdkErrorDetails) {
    super(code, message, {
      recoverable: details.recoverable ?? false,
      ...(details.cause !== undefined ? { cause: details.cause } : {}),
    });
    this.detailCode = details.detailCode;
    this.fieldId = details.fieldId;
    this.meta = details.meta ? Object.freeze({ ...details.meta }) : undefined;
    this.issues = details.issues
      ? Object.freeze(details.issues.map((issue) => Object.freeze({ ...issue })))
      : undefined;
  }
}

export class SchemaError extends SdkError {
  public constructor(message: string, details: SdkErrorDetails) {
    super(VOICE_FLOW_ERROR_CODES.INVALID_SCHEMA, message, details);
    this.name = 'SchemaError';
  }
}

export class ValidationError extends SdkError {
  public constructor(message: string, details: SdkErrorDetails) {
    super(VOICE_FLOW_ERROR_CODES.INVALID_PROPOSAL, message, {
      ...details,
      recoverable: details.recoverable ?? true,
    });
    this.name = 'ValidationError';
  }
}

export class StateTransitionError extends SdkError {
  public constructor(message: string, details: SdkErrorDetails) {
    super(VOICE_FLOW_ERROR_CODES.INVALID_TRANSITION, message, details);
    this.name = 'StateTransitionError';
  }
}

export class ProposalError extends SdkError {
  public constructor(message: string, details: SdkErrorDetails) {
    const code =
      details.detailCode === 'PROPOSAL_STALE_REVISION'
        ? VOICE_FLOW_ERROR_CODES.STALE_REVISION
        : details.detailCode === 'PAYLOAD_TOO_LARGE'
          ? VOICE_FLOW_ERROR_CODES.LIMIT_EXCEEDED
          : VOICE_FLOW_ERROR_CODES.INVALID_PROPOSAL;
    super(code, message, {
      ...details,
      recoverable: details.recoverable ?? true,
    });
    this.name = 'ProposalError';
  }
}

export class ReviewError extends SdkError {
  public constructor(message: string, details: SdkErrorDetails) {
    super(VOICE_FLOW_ERROR_CODES.SUBMISSION_BLOCKED, message, {
      ...details,
      recoverable: details.recoverable ?? true,
    });
    this.name = 'ReviewError';
  }
}

export class SubmissionError extends SdkError {
  public constructor(message: string, details: SdkErrorDetails) {
    super(VOICE_FLOW_ERROR_CODES.SUBMISSION_BLOCKED, message, {
      ...details,
      recoverable: details.recoverable ?? true,
    });
    this.name = 'SubmissionError';
  }
}

export class LifecycleError extends SdkError {
  public constructor(message: string, details: SdkErrorDetails) {
    super(VOICE_FLOW_ERROR_CODES.INVALID_TRANSITION, message, details);
    this.name = 'LifecycleError';
  }
}
