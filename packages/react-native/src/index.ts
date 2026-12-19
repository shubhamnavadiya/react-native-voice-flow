import type { FormSchema, ReviewState, SessionState, VoiceProvider } from '@voiceflow-rn/core';

export interface ReactNativePackageInfo {
  readonly name: '@voiceflow-rn/react-native';
  readonly version: '0.0.0';
  readonly status: 'foundation-only';
  readonly targetCompatibility: {
    readonly expoSdk: '58.x';
    readonly reactNative: '0.88.x';
    readonly react: '19.3.x';
    readonly newArchitecture: 'target-unverified';
  };
  readonly testedOnDevice: false;
}

export const REACT_NATIVE_PACKAGE_INFO: ReactNativePackageInfo = Object.freeze({
  name: '@voiceflow-rn/react-native',
  version: '0.0.0',
  status: 'foundation-only',
  targetCompatibility: Object.freeze({
    expoSdk: '58.x',
    reactNative: '0.88.x',
    react: '19.3.x',
    newArchitecture: 'target-unverified',
  }),
  testedOnDevice: false,
});

/**
 * Planned configuration contract for the headless hook introduced in Phase 3.
 * Hooks and UI components are intentionally not implemented in Phase 0.
 */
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
