import { z } from 'zod';

/**
 * Package metadata schema retained for Phase 0 contract checks and updated
 * to reflect Phase 1 core-engine completion (not yet published to npm).
 */
export const PACKAGE_METADATA_SCHEMA = z.strictObject({
  name: z.string().min(1).max(128),
  version: z.string().min(1).max(32),
  contractVersion: z.number().int().positive(),
  status: z.enum(['foundation-only', 'core-engine-ready']),
});

export type PackageMetadata = z.infer<typeof PACKAGE_METADATA_SCHEMA>;

export const CORE_PACKAGE_INFO: PackageMetadata = Object.freeze(
  PACKAGE_METADATA_SCHEMA.parse({
    name: '@shubhamnavadiya/voice-flow-core',
    version: '0.1.0-beta.1',
    contractVersion: 1,
    status: 'core-engine-ready',
  }),
);

// Phase 0 public contracts (preserved for backward compatibility)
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

// Base error & Phase 1 structured errors
export {
  VOICE_FLOW_ERROR_CODES,
  VoiceFlowError,
  type VoiceFlowErrorCode,
  type VoiceFlowErrorOptions,
} from './errors.js';

export { CORE_ERROR_CODES, type CoreErrorCode } from './errors/error.codes.js';

export {
  LifecycleError,
  ProposalError,
  ReviewError,
  SchemaError,
  SdkError,
  StateTransitionError,
  SubmissionError,
  ValidationError,
  err,
  ok,
  type FieldError,
  type Result,
  type SafeErrorMeta,
  type SdkErrorDetails,
} from './errors/sdk-error.js';

// Limits & safety helpers
export {
  CORE_LIMITS,
  DEFAULT_CORE_LIMITS,
  FORBIDDEN_KEYS,
  isForbiddenKey,
  resolveLimits,
  type CoreLimits,
} from './limits.js';

// Ports
export {
  createSequentialIdGenerator,
  type ClockPort,
  type IdGeneratorPort,
} from './ports/core-ports.js';

// Schema engine
export { defineSchema, parseSchema, type CompileSchemaOptions } from './schema/schema.validator.js';

export type {
  CompiledFieldSpec,
  CompiledSchema,
  InferFieldId,
  InferFieldValue,
  InferFormValues,
} from './schema/schema.types.js';

// Field types
export type { CoreFieldState, PriorFieldSnapshot } from './fields/field.types.js';

// Validation engine
export {
  daysInMonth,
  isLeapYear,
  isValidEmailFormat,
  isValidIsoCalendarDate,
  isValueEmpty,
  validateAndNormalizePhone,
} from './validation/built-in-validators.js';

export { validateFieldValue } from './validation/validation.engine.js';

export { ValidatorRegistry, createValidatorRegistry } from './validation/validator.registry.js';

export type {
  CustomValidator,
  CustomValidatorContext,
  CustomValidatorResult,
  FieldValidationResult,
  PhonePolicy,
  ValidationOptions,
  ValidatorRegistryLike,
} from './validation/validation.types.js';

// Session state machine
export {
  canTransitionSession,
  isSessionTerminal,
  transitionSession,
  type SessionEvent,
} from './session/session.machine.js';

// Proposal engine
export {
  validateProposalEnvelope,
  type ProposalValidationContext,
} from './proposals/proposal.validator.js';

export type {
  ProposalEnvelope,
  ProposalFieldChange,
  ProposalPolicy,
} from './proposals/proposal.types.js';

// Review & submission contracts
export type { CoreReviewState, ReviewSnapshot } from './review/review.types.js';

export type {
  PreparedSubmission,
  SubmissionPreparationStatus,
} from './submission/submission.types.js';

// Event system
export type { CoreEvent, CoreEventListener, CoreEventType } from './events/event.types.js';

// Deterministic form engine & selectors
export { createFormEngine, type FormEngine, type FormEngineOptions } from './engine/form-engine.js';

export type { FormAction } from './engine/form.actions.js';

export { reduceFormState, type ReduceContext, type ReduceSuccess } from './engine/form.reducer.js';

export {
  buildFormSnapshot,
  selectCanConfirmReview,
  selectCanPrepareSubmission,
  selectCanRequestReview,
  selectCompletedRequiredFields,
  selectConfirmedFields,
  selectInvalidFields,
  selectMissingFields,
  selectOrderedFields,
  selectPendingProposals,
  selectProgress,
  selectRequiredFieldCount,
  selectValidationErrors,
} from './engine/form.selectors.js';

export {
  createInitialFormState,
  type FormProgress,
  type FormSnapshot,
  type InternalFormState,
} from './engine/form.state.js';

// Phase 2: Provider abstraction layer
export {
  PROVIDER_ERROR_CODES,
  ProviderSdkError,
  isRetryableProviderError,
  normalizeUnknownProviderError,
  type ProviderErrorCode,
  type ProviderSdkErrorOptions,
  type SafeProviderErrorMeta,
} from './providers/provider.errors.js';

export {
  assertCapability,
  normalizeCapabilities,
  type ExtendedProviderCapabilities,
  type ProviderCapabilityKey,
} from './providers/provider.capabilities.js';

export {
  createManualAbortController,
  type AbortControllerLike,
  type ConversationProviderSession,
  type ConversationVoiceProvider,
  type NormalizedProviderEventListener,
  type ProviderContextUpdatePayload,
  type ProviderSessionContext,
  type ProviderVisibleField,
  type RandomPort,
  type RetryPolicy,
  type SchedulerPort,
  type TimeoutPolicy,
  type TimerHandle,
  type Unsubscribe,
} from './providers/provider.types.js';

export {
  validateProviderEvent,
  type NormalizedProviderEvent,
} from './providers/provider.events.js';

// Phase 2: Conversation orchestration
export {
  projectContextUpdate,
  projectProviderContext,
  type ContextProjectionOptions,
} from './conversation/context.projector.js';

export {
  DEFAULT_RANDOM_PORT,
  DEFAULT_RETRY_POLICY,
  DEFAULT_TIMEOUT_POLICY,
  computeRetryDelayMs,
  createDefaultScheduler,
  resolveRetryPolicy,
  resolveTimeoutPolicy,
  runWithTimeout,
  waitWithAbort,
} from './conversation/scheduler.js';

export {
  routeProviderEvent,
  type EventRouteOutcome,
  type EventRouterContext,
} from './conversation/event.router.js';

export {
  createConversationController,
  type ConversationController,
  type ConversationControllerOptions,
  type ConversationListener,
  type ConversationMessage,
  type ConversationSnapshot,
  type ConversationWarning,
  type InputMode,
  type TranscriptEntry,
} from './conversation/conversation.controller.js';
