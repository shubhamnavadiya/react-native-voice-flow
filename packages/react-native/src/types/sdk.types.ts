import type {
  ConversationController,
  ConversationSnapshot,
  ConversationVoiceProvider,
  CompiledSchema,
  FormSchema,
  PreparedSubmission,
  Result,
  ReviewSnapshot,
  Scalar,
  SdkError,
  ProviderSdkError,
  PhonePolicy,
  ProposalPolicy,
  ValidatorRegistryLike,
  CoreLimits,
} from '@shubhamnavadiya/voice-flow-core';
import type { VoiceFlowStrings } from '../localization/strings.js';
import type { VoiceFlowTheme, VoiceFlowThemeOverride } from '../theme/theme.types.js';

export type SubmissionPhase = 'idle' | 'submitting' | 'success' | 'error';

export type SubmitHandler = (
  submission: PreparedSubmission,
) => Promise<Result<unknown, { readonly code?: string; readonly message: string }>>;

export interface FieldDraftState {
  readonly rawText: string;
  readonly invalid: boolean;
  readonly errorCode?: string;
}

export interface UseVoiceFormOptions<TSchema extends FormSchema = FormSchema> {
  readonly schema: CompiledSchema<TSchema> | TSchema;
  readonly provider?: ConversationVoiceProvider;
  /** Optional host-owned controller. When supplied, the SDK will NOT dispose it on unmount. */
  readonly controller?: ConversationController;
  /** Explicit configuration key: changing it rebuilds an SDK-owned controller. */
  readonly configKey?: string;
  readonly locale?: string;
  readonly strings?: Partial<VoiceFlowStrings>;
  readonly theme?: VoiceFlowTheme | 'light' | 'dark';
  readonly themeOverride?: VoiceFlowThemeOverride;
  readonly limits?: Partial<CoreLimits>;
  readonly phonePolicy?: PhonePolicy;
  readonly proposalPolicy?: ProposalPolicy;
  readonly validatorRegistry?: ValidatorRegistryLike;
  /** Pause/disconnect active provider session when the app backgrounds (default: true). */
  readonly pauseOnBackground?: boolean;
  readonly onSubmit?: SubmitHandler;
  readonly onError?: (error: SdkError | ProviderSdkError) => void;
  readonly onComplete?: (submission: PreparedSubmission) => void;
}

export interface VoiceFormController {
  readonly schema: CompiledSchema;
  readonly controller: ConversationController;
  readonly snapshot: ConversationSnapshot;
  readonly theme: VoiceFlowTheme;
  readonly strings: VoiceFlowStrings;
  readonly locale: string;
  readonly drafts: Readonly<Record<string, FieldDraftState>>;
  readonly hasInvalidDrafts: boolean;
  readonly submissionPhase: SubmissionPhase;
  readonly submissionError: string | undefined;
  readonly lastSubmission: PreparedSubmission | undefined;
  readonly missingFieldIds: readonly string[];
  readonly pendingProposalFieldIds: readonly string[];
  readonly invalidFieldIds: readonly string[];
  readonly canConfirmReview: boolean;
  readonly canSubmit: boolean;

  setDraft(fieldId: string, rawText: string, invalid: boolean, errorCode?: string): void;
  clearDraft(fieldId: string): void;

  start(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  stop(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  pause(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  resume(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  cancel(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  switchToManual(): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  sendText(input: string): Promise<Result<ConversationSnapshot, ProviderSdkError>>;
  setField(fieldId: string, value: Scalar | undefined): Result<unknown, SdkError>;
  clearField(fieldId: string): Result<unknown, SdkError>;
  confirmField(fieldId: string): Result<unknown, SdkError>;
  rejectProposal(fieldId: string): Result<unknown, SdkError>;
  requestReview(): Result<ReviewSnapshot, SdkError>;
  confirmReview(): Result<unknown, SdkError>;
  submit(): Promise<
    Result<PreparedSubmission, { readonly code: string; readonly message: string }>
  >;
  reset(): Promise<void>;
}
