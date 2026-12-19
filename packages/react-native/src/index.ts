import type {
  FormSchema,
  ReviewState,
  SessionState,
  VoiceProvider,
} from '@shubhamnavadiya/voice-flow-core';

export interface ReactNativePackageInfo {
  readonly name: '@shubhamnavadiya/react-native-voice-flow';
  readonly version: '0.1.0-beta.1';
  readonly status: 'sdk-ready-mock-only';
  readonly targetCompatibility: {
    readonly expoSdk: '58.x';
    readonly reactNative: '0.88.x';
    readonly react: '19.3.x';
    readonly newArchitecture: 'target-unverified';
  };
  readonly testedOnDevice: false;
}

export const REACT_NATIVE_PACKAGE_INFO: ReactNativePackageInfo = Object.freeze({
  name: '@shubhamnavadiya/react-native-voice-flow',
  version: '0.1.0-beta.1',
  status: 'sdk-ready-mock-only',
  targetCompatibility: Object.freeze({
    expoSdk: '58.x',
    reactNative: '0.88.x',
    react: '19.3.x',
    newArchitecture: 'target-unverified',
  }),
  testedOnDevice: false,
});

export interface VoiceFormOptions {
  readonly schema: FormSchema;
  readonly provider: VoiceProvider;
  readonly locale?: string;
}

export interface VoiceFormStatusSnapshot {
  readonly sessionState: SessionState;
  readonly reviewState: ReviewState;
  readonly revision: number;
}

// Theme
export { defaultDarkTheme, defaultLightTheme } from './theme/defaultTheme.js';
export { resolveTheme } from './theme/theme.utils.js';
export type {
  VoiceFlowColors,
  VoiceFlowRadius,
  VoiceFlowSpacing,
  VoiceFlowTheme,
  VoiceFlowThemeOverride,
  VoiceFlowTypography,
} from './theme/theme.types.js';

// Localization
export {
  defaultEnglishStrings,
  formatTemplate,
  hindiExampleStrings,
  resolveStrings,
  translateErrorCode,
  type VoiceFlowStrings,
} from './localization/strings.js';

// Lifecycle
export {
  useAppStateLifecycle,
  type AppStateLifecycleOptions,
} from './lifecycle/useAppStateLifecycle.js';

// Context & hooks
export { VoiceFlowContext } from './context/VoiceFlowContext.js';
export { VoiceFlowProvider, type VoiceFlowProviderProps } from './context/VoiceFlowProvider.js';
export { useVoiceFlowContext } from './hooks/useVoiceFlowContext.js';
export { useVoiceForm } from './hooks/useVoiceForm.js';
export { useVoiceField, type UseVoiceFieldResult } from './hooks/useVoiceField.js';
export { useVoiceSession } from './hooks/useVoiceSession.js';
export { useVoiceReview } from './hooks/useVoiceReview.js';

// SDK types
export type {
  FieldDraftState,
  SubmissionPhase,
  SubmitHandler,
  UseVoiceFormOptions,
  VoiceFormController,
} from './types/sdk.types.js';

// Fields
export { BooleanField, EnumField } from './fields/choice-inputs.js';
export {
  BaseTextField,
  DateField,
  EmailField,
  NumberField,
  PhoneField,
  TextField,
  type FieldInputProps,
} from './fields/text-inputs.js';

// Components
export { ConversationPanel, type ConversationPanelProps } from './components/ConversationPanel.js';
export { ErrorMessage, type ErrorMessageProps } from './components/ErrorMessage.js';
export {
  FieldEditor,
  type CustomFieldRenderer,
  type FieldEditorProps,
} from './components/FieldEditor.js';
export { FormActions, type FormActionsProps } from './components/FormActions.js';
export { ProgressIndicator, type ProgressIndicatorProps } from './components/ProgressIndicator.js';
export { ReviewSummary, type ReviewSummaryProps } from './components/ReviewSummary.js';
export { StatusBanner, type StatusBannerProps } from './components/StatusBanner.js';
export { VoiceButton, type VoiceButtonProps } from './components/VoiceButton.js';
export { VoiceForm, type VoiceFormProps } from './components/VoiceForm.js';
