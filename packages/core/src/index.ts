import { z } from 'zod';

/**
 * Minimal Phase 0 runtime boundary check establishing Zod integration.
 * Full form schema, field constraints, and proposal envelope validation
 * will be implemented in Phase 1 (FR-01 through FR-05).
 */
export const PACKAGE_METADATA_SCHEMA = z.strictObject({
  name: z.string().min(1).max(128),
  version: z.string().min(1).max(32),
  contractVersion: z.number().int().positive(),
  status: z.literal('foundation-only'),
});

export type PackageMetadata = z.infer<typeof PACKAGE_METADATA_SCHEMA>;

export const CORE_PACKAGE_INFO: PackageMetadata = Object.freeze(
  PACKAGE_METADATA_SCHEMA.parse({
    name: '@voiceflow-rn/core',
    version: '0.0.0',
    contractVersion: 1,
    status: 'foundation-only',
  }),
);

export type {
  AbortSignalLike,
  FieldChange,
  FieldKind,
  FieldSource,
  FieldSpec,
  FieldState,
  FieldStatus,
  FormSchema,
  ProposedPatch,
  ProviderCapabilities,
  ProviderConnectContext,
  ProviderContextUpdate,
  ProviderEvent,
  ProviderSession,
  ReviewState,
  Scalar,
  SessionState,
  Submission,
  VoiceProvider,
} from './contracts.js';

export {
  VOICE_FLOW_ERROR_CODES,
  VoiceFlowError,
  type VoiceFlowErrorCode,
  type VoiceFlowErrorOptions,
} from './errors.js';

export { CORE_LIMITS, FORBIDDEN_KEYS, isForbiddenKey } from './limits.js';
