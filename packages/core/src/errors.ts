export const VOICE_FLOW_ERROR_CODES = {
  INVALID_SCHEMA: 'VF_INVALID_SCHEMA',
  INVALID_PROPOSAL: 'VF_INVALID_PROPOSAL',
  LIMIT_EXCEEDED: 'VF_LIMIT_EXCEEDED',
  STALE_REVISION: 'VF_STALE_REVISION',
  INVALID_TRANSITION: 'VF_INVALID_TRANSITION',
  SUBMISSION_BLOCKED: 'VF_SUBMISSION_BLOCKED',
  PROVIDER_ERROR: 'VF_PROVIDER_ERROR',
  UNSUPPORTED_CAPABILITY: 'VF_UNSUPPORTED_CAPABILITY',
  NOT_IMPLEMENTED: 'VF_NOT_IMPLEMENTED',
} as const;

export type VoiceFlowErrorCode =
  (typeof VOICE_FLOW_ERROR_CODES)[keyof typeof VOICE_FLOW_ERROR_CODES];

export interface VoiceFlowErrorOptions {
  readonly recoverable?: boolean;
  readonly cause?: unknown;
}

/**
 * Named, structured error base class for React Native Voice Flow.
 * Messages MUST remain sanitized and MUST NOT include raw transcripts,
 * tokens, credentials, or sensitive field values.
 */
export class VoiceFlowError extends Error {
  public readonly code: VoiceFlowErrorCode;
  public readonly recoverable: boolean;

  public constructor(
    code: VoiceFlowErrorCode,
    message: string,
    options: VoiceFlowErrorOptions = {},
  ) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = 'VoiceFlowError';
    this.code = code;
    this.recoverable = options.recoverable ?? false;
  }
}
