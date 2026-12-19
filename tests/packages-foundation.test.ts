import { describe, expect, it } from 'vitest';
import { ADAPTER_MOCK_INFO } from '@voiceflow-rn/adapter-mock';
import { REACT_NATIVE_PACKAGE_INFO } from '@voiceflow-rn/react-native';

describe('workspace package entrypoints', () => {
  it('marks adapter-mock honestly as simulated mock-ready with no speech recognition', () => {
    expect(ADAPTER_MOCK_INFO.name).toBe('@voiceflow-rn/adapter-mock');
    expect(ADAPTER_MOCK_INFO.status).toBe('mock-ready');
    expect(ADAPTER_MOCK_INFO.isSimulated).toBe(true);
    expect(ADAPTER_MOCK_INFO.supportsSpeechRecognition).toBe(false);
    expect(ADAPTER_MOCK_INFO.capabilities).toEqual({
      text: true,
      audio: false,
      partialTranscript: true,
      finalTranscript: true,
      structuredProposals: true,
      contextUpdates: true,
    });
    expect(Object.isFrozen(ADAPTER_MOCK_INFO)).toBe(true);
  });

  it('marks react-native package honestly as unverified target compatibility foundation', () => {
    expect(REACT_NATIVE_PACKAGE_INFO.name).toBe('@voiceflow-rn/react-native');
    expect(REACT_NATIVE_PACKAGE_INFO.status).toBe('foundation-only');
    expect(REACT_NATIVE_PACKAGE_INFO.testedOnDevice).toBe(false);
    expect(REACT_NATIVE_PACKAGE_INFO.targetCompatibility.newArchitecture).toBe('target-unverified');
    expect(REACT_NATIVE_PACKAGE_INFO.targetCompatibility.expoSdk).toBe('58.x');
    expect(REACT_NATIVE_PACKAGE_INFO.targetCompatibility.reactNative).toBe('0.88.x');
    expect(REACT_NATIVE_PACKAGE_INFO.targetCompatibility.react).toBe('19.3.x');
    expect(Object.isFrozen(REACT_NATIVE_PACKAGE_INFO)).toBe(true);
  });
});
