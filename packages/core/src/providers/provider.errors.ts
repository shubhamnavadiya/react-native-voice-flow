import { VOICE_FLOW_ERROR_CODES, VoiceFlowError } from '../errors.js';

export const PROVIDER_ERROR_CODES = {
  PROVIDER_UNAVAILABLE: 'PROVIDER_UNAVAILABLE',
  PROVIDER_NOT_CONNECTED: 'PROVIDER_NOT_CONNECTED',
  UNSUPPORTED_CAPABILITY: 'UNSUPPORTED_CAPABILITY',
  CONNECTION_TIMEOUT: 'CONNECTION_TIMEOUT',
  OPERATION_TIMEOUT: 'OPERATION_TIMEOUT',
  SESSION_DISCONNECTED: 'SESSION_DISCONNECTED',
  SESSION_CANCELLED: 'SESSION_CANCELLED',
  SESSION_DISPOSED: 'SESSION_DISPOSED',
  INVALID_PROVIDER_EVENT: 'INVALID_PROVIDER_EVENT',
  INVALID_PROVIDER_CONTEXT: 'INVALID_PROVIDER_CONTEXT',
  PROVIDER_RATE_LIMITED: 'PROVIDER_RATE_LIMITED',
  PROVIDER_UNAUTHORIZED: 'PROVIDER_UNAUTHORIZED',
  RETRY_EXHAUSTED: 'RETRY_EXHAUSTED',
  RESOURCE_CLEANUP_FAILED: 'RESOURCE_CLEANUP_FAILED',
  UNKNOWN_PROVIDER_ERROR: 'UNKNOWN_PROVIDER_ERROR',
} as const;

export type ProviderErrorCode = (typeof PROVIDER_ERROR_CODES)[keyof typeof PROVIDER_ERROR_CODES];

const NON_RETRYABLE_PROVIDER_ERRORS = new Set<ProviderErrorCode>([
  PROVIDER_ERROR_CODES.UNSUPPORTED_CAPABILITY,
  PROVIDER_ERROR_CODES.SESSION_CANCELLED,
  PROVIDER_ERROR_CODES.SESSION_DISPOSED,
  PROVIDER_ERROR_CODES.INVALID_PROVIDER_EVENT,
  PROVIDER_ERROR_CODES.INVALID_PROVIDER_CONTEXT,
  PROVIDER_ERROR_CODES.PROVIDER_UNAUTHORIZED,
  PROVIDER_ERROR_CODES.RETRY_EXHAUSTED,
  PROVIDER_ERROR_CODES.RESOURCE_CLEANUP_FAILED,
]);

export type SafeProviderErrorMeta = Readonly<Record<string, string | number | boolean>>;

export interface ProviderSdkErrorOptions {
  readonly recoverable?: boolean;
  readonly retryAfterMs?: number;
  readonly operation?: string;
  readonly meta?: SafeProviderErrorMeta;
  readonly cause?: unknown;
}

/**
 * Normalized, sanitized error for provider and conversation operations.
 * MUST NOT contain raw provider responses, API keys, tokens, transcripts, or sensitive values.
 */
export class ProviderSdkError extends VoiceFlowError {
  public readonly providerCode: ProviderErrorCode;
  public readonly retryAfterMs: number | undefined;
  public readonly operation: string | undefined;
  public readonly meta: SafeProviderErrorMeta | undefined;

  public constructor(
    providerCode: ProviderErrorCode,
    message: string,
    options: ProviderSdkErrorOptions = {},
  ) {
    const baseCode =
      providerCode === PROVIDER_ERROR_CODES.UNSUPPORTED_CAPABILITY
        ? VOICE_FLOW_ERROR_CODES.UNSUPPORTED_CAPABILITY
        : VOICE_FLOW_ERROR_CODES.PROVIDER_ERROR;
    const defaultRecoverable = !NON_RETRYABLE_PROVIDER_ERRORS.has(providerCode);
    super(baseCode, message, {
      recoverable: options.recoverable ?? defaultRecoverable,
      ...(options.cause !== undefined ? { cause: options.cause } : {}),
    });
    this.name = 'ProviderSdkError';
    this.providerCode = providerCode;
    this.retryAfterMs = options.retryAfterMs;
    this.operation = options.operation;
    this.meta = options.meta ? Object.freeze({ ...options.meta }) : undefined;
  }
}

export function isRetryableProviderError(error: ProviderSdkError): boolean {
  if (!error.recoverable) {
    return false;
  }
  return !NON_RETRYABLE_PROVIDER_ERRORS.has(error.providerCode);
}

export function normalizeUnknownProviderError(error: unknown, operation: string): ProviderSdkError {
  if (error instanceof ProviderSdkError) {
    return error;
  }
  return new ProviderSdkError(
    PROVIDER_ERROR_CODES.UNKNOWN_PROVIDER_ERROR,
    `Provider operation '${operation}' failed.`,
    { recoverable: false, operation, cause: error },
  );
}
