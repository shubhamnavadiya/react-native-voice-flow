export interface VoiceFlowStrings {
  readonly mockNotice: string;
  readonly startMockConversation: string;
  readonly startConversation: string;
  readonly pauseSession: string;
  readonly resumeSession: string;
  readonly stopSession: string;
  readonly switchToManual: string;
  readonly sendMessage: string;
  readonly messagePlaceholder: string;
  readonly cancel: string;
  readonly retry: string;
  readonly dismiss: string;
  readonly restart: string;
  readonly requiredBadge: string;
  readonly optionalBadge: string;
  readonly proposedBadge: string;
  readonly invalidBadge: string;
  readonly confirmedBadge: string;
  readonly missingBadge: string;
  readonly acceptProposal: string;
  readonly rejectProposal: string;
  readonly clearField: string;
  readonly editField: string;
  readonly booleanTrue: string;
  readonly booleanFalse: string;
  readonly booleanUnanswered: string;
  readonly dateHint: string;
  readonly progressLabel: string;
  readonly reviewTitle: string;
  readonly requestReview: string;
  readonly confirmReview: string;
  readonly submitForm: string;
  readonly submitting: string;
  readonly submittedSuccess: string;
  readonly revealSensitive: string;
  readonly hideSensitive: string;
  readonly sensitiveMasked: string;
  readonly draftInvalidNotice: string;
  readonly statusIdle: string;
  readonly statusStarting: string;
  readonly statusActive: string;
  readonly statusPaused: string;
  readonly statusReconnecting: string;
  readonly statusEnding: string;
  readonly statusEnded: string;
  readonly statusError: string;
  readonly statusManual: string;
  readonly errors: Readonly<Record<string, string>>;
}

export const defaultEnglishStrings: VoiceFlowStrings = Object.freeze({
  mockNotice: 'Mock Mode — simulated conversation. No real speech recognition.',
  startMockConversation: 'Start mock conversation',
  startConversation: 'Start conversation',
  pauseSession: 'Pause',
  resumeSession: 'Resume',
  stopSession: 'Stop',
  switchToManual: 'Switch to manual',
  sendMessage: 'Send',
  messagePlaceholder: 'Type a simulated message...',
  cancel: 'Cancel',
  retry: 'Retry',
  dismiss: 'Dismiss',
  restart: 'Restart',
  requiredBadge: 'Required',
  optionalBadge: 'Optional',
  proposedBadge: 'Suggested',
  invalidBadge: 'Invalid',
  confirmedBadge: 'Confirmed',
  missingBadge: 'Missing',
  acceptProposal: 'Accept',
  rejectProposal: 'Reject',
  clearField: 'Clear',
  editField: 'Edit',
  booleanTrue: 'Yes',
  booleanFalse: 'No',
  booleanUnanswered: 'Not selected',
  dateHint: 'Format: YYYY-MM-DD',
  progressLabel: '{completed} of {total} required fields valid ({percent}%)',
  reviewTitle: 'Review & Confirm',
  requestReview: 'Review answers',
  confirmReview: 'Confirm current review',
  submitForm: 'Submit form',
  submitting: 'Submitting...',
  submittedSuccess: 'Submission completed.',
  revealSensitive: 'Show value',
  hideSensitive: 'Hide value',
  sensitiveMasked: 'Hidden (sensitive field)',
  draftInvalidNotice: 'Resolve or clear unconfirmed edits before reviewing or submitting.',
  statusIdle: 'Ready',
  statusStarting: 'Connecting...',
  statusActive: 'Session active',
  statusPaused: 'Paused',
  statusReconnecting: 'Reconnecting...',
  statusEnding: 'Ending session...',
  statusEnded: 'Session ended',
  statusError: 'Attention needed',
  statusManual: 'Manual mode',
  errors: Object.freeze({
    REQUIRED_FIELD: 'This field is required.',
    INVALID_TYPE: 'Enter a valid value for this field.',
    INVALID_EMAIL: 'Enter a valid email address.',
    INVALID_PHONE: 'Include a valid country code (for example, +91...).',
    INVALID_DATE: 'Use a valid calendar date (YYYY-MM-DD).',
    INVALID_ENUM_VALUE: 'Choose one of the listed options.',
    INVALID_BOOLEAN: 'Choose Yes or No.',
    MIN_VALUE: 'Value is below the allowed minimum.',
    MAX_VALUE: 'Value exceeds the allowed maximum.',
    MIN_LENGTH: 'Text is too short.',
    MAX_LENGTH: 'Text exceeds the maximum allowed length.',
    UNKNOWN_FIELD: 'This field is not part of the form.',
    CUSTOM_VALIDATOR_FAILED: 'Value did not pass validation.',
    PROPOSAL_SENSITIVE_FIELD_BLOCKED: 'Sensitive fields must be entered manually.',
    PROPOSAL_STALE_REVISION: 'Ignored outdated suggestion because the form changed.',
    PROVIDER_UNAVAILABLE: 'Provider is currently unavailable. Manual mode remains available.',
    PROVIDER_NOT_CONNECTED: 'Start a session or switch to manual mode.',
    PROVIDER_UNAUTHORIZED: 'Session could not be authorized. Switch to manual mode.',
    PROVIDER_RATE_LIMITED: 'Too many requests. Please wait before retrying.',
    CONNECTION_TIMEOUT: 'Connection timed out. You can retry or switch to manual.',
    OPERATION_TIMEOUT: 'Operation timed out. Please try again.',
    SESSION_DISCONNECTED: 'Session disconnected. You can retry or continue manually.',
    RETRY_EXHAUSTED: 'Could not reconnect after several attempts. Continue manually.',
    UNSUPPORTED_CAPABILITY: 'This feature is not supported by the active provider.',
    REVIEW_INCOMPLETE: 'Fix missing or invalid fields before confirming.',
    REVIEW_PENDING_PROPOSALS: 'Accept or reject all suggested values before confirming.',
    REVIEW_STALE: 'Request review again for your latest changes.',
    SUBMISSION_NOT_CONFIRMED: 'Review and confirm your answers before submitting.',
    SUBMISSION_STALE: 'Form changed after confirmation. Review again before submitting.',
    INVALID_DRAFT: 'Enter a valid value or clear this field.',
  }),
});

/**
 * Sample Hindi UI dictionary demonstrating localization architecture.
 * Note: UI string translation is separate from provider speech-language support.
 */
export const hindiExampleStrings: Partial<VoiceFlowStrings> = Object.freeze({
  mockNotice: 'मॉक मोड — सिमुलेटेड संवाद। कोई वास्तविक स्पीच रिकग्निशन नहीं।',
  startMockConversation: 'मॉक संवाद शुरू करें',
  sendMessage: 'भेजें',
  pauseSession: 'रोकें',
  resumeSession: 'फिर शुरू करें',
  stopSession: 'बंद करें',
  switchToManual: 'मैन्युअल मोड',
  requestReview: 'उत्तर जांचें',
  confirmReview: 'समीक्षा की पुष्टि करें',
  submitForm: 'फ़ॉर्म सबमिट करें',
  reviewTitle: 'समीक्षा और पुष्टि',
  acceptProposal: 'स्वीकार करें',
  rejectProposal: 'अस्वीकार करें',
  requiredBadge: 'आवश्यक',
  optionalBadge: 'वैकल्पिक',
  booleanTrue: 'हाँ',
  booleanFalse: 'नहीं',
  statusManual: 'मैन्युअल मोड',
  statusActive: 'सत्र सक्रिय',
  statusIdle: 'तैयार',
});

export function resolveStrings(override?: Partial<VoiceFlowStrings>): VoiceFlowStrings {
  if (!override) {
    return defaultEnglishStrings;
  }
  return Object.freeze({
    ...defaultEnglishStrings,
    ...override,
    errors: Object.freeze({
      ...defaultEnglishStrings.errors,
      ...override.errors,
    }),
  });
}

export function formatTemplate(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) => {
    const replacement = values[key];
    return replacement !== undefined ? String(replacement) : match;
  });
}

export function translateErrorCode(strings: VoiceFlowStrings, code: string): string {
  return strings.errors[code] ?? 'Unable to complete this action. Please review and try again.';
}
