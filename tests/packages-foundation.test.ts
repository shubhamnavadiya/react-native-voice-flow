import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ADAPTER_MOCK_INFO } from '@shubhamnavadiya/voice-flow-adapter-mock';

describe('workspace package entrypoints', () => {
  it('marks adapter-mock honestly as simulated mock-ready with no speech recognition', () => {
    expect(ADAPTER_MOCK_INFO.name).toBe('@shubhamnavadiya/voice-flow-adapter-mock');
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

  it('declares honest peer dependencies and Metro-compatible exports for @shubhamnavadiya/react-native-voice-flow', () => {
    const pkgPath = resolve(import.meta.dirname, '../packages/react-native/package.json');
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
      name?: string;
      private?: boolean;
      'react-native'?: string;
      exports?: { '.'?: { 'react-native'?: string; types?: string; import?: string } };
      peerDependencies?: Record<string, string>;
      dependencies?: Record<string, string>;
    };
    expect(pkg.name).toBe('@shubhamnavadiya/react-native-voice-flow');
    expect(pkg.private).toBeUndefined();
    expect(pkg['react-native']).toBe('./dist/index.js');
    expect(pkg.exports?.['.']?.['react-native']).toBe('./dist/index.js');
    expect(pkg.exports?.['.']?.types).toBe('./dist/index.d.ts');
    expect(pkg.peerDependencies?.['react']).toBe('^19.3.0');
    expect(pkg.peerDependencies?.['react-native']).toBe('>=0.88.0 <0.89.0');
    expect(pkg.dependencies?.['@shubhamnavadiya/voice-flow-core']).toBe('workspace:*');
  });
});
