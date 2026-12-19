import { describe, expect, it, jest } from '@jest/globals';
import { AppState } from 'react-native';
import { renderHook, act } from '@testing-library/react-native';
import {
  REGISTRATION_SCENARIO,
  createMockProvider,
} from '@shubhamnavadiya/voice-flow-adapter-mock';
import { createConversationController, defineSchema } from '@shubhamnavadiya/voice-flow-core';
import {
  REACT_NATIVE_PACKAGE_INFO,
  VoiceFlowProvider,
  hindiExampleStrings,
  useVoiceField,
  useVoiceFlowContext,
  useVoiceForm,
  useVoiceReview,
  useVoiceSession,
  resolveTheme,
  resolveStrings,
  formatTemplate,
  translateErrorCode,
} from '../src/index.js';
import type { ReactNode } from 'react';

const TEST_SCHEMA = defineSchema({
  id: 'rn-hooks-test',
  version: 1,
  fields: [
    { id: 'fullName', kind: 'string', label: 'Full name', required: true, minLength: 2 },
    { id: 'email', kind: 'email', label: 'Email', required: true },
    { id: 'city', kind: 'string', label: 'City', required: true },
    { id: 'age', kind: 'integer', label: 'Age', required: false, min: 18, max: 120 },
  ],
});

describe('RN SDK hooks, ownership, and lifecycle', () => {
  it('supports SDK-owned controller, stable snapshots, manual edits, and explicit submission', async () => {
    const onSubmit = jest.fn(() => Promise.resolve({ ok: true as const, value: { id: 'ok-1' } }));
    const provider = createMockProvider({ scenario: REGISTRATION_SCENARIO });

    const { result, rerender, unmount } = await renderHook(
      (props: { onSubmit: typeof onSubmit }) =>
        useVoiceForm({
          schema: TEST_SCHEMA,
          provider,
          onSubmit: props.onSubmit,
        }),
      { initialProps: { onSubmit } },
    );

    const firstController = result.current.controller;
    const firstSnapshot = result.current.snapshot;

    // Re-rendering with new callback ref must NOT recreate controller or reset state
    await rerender({ onSubmit: jest.fn(onSubmit) });
    expect(result.current.controller).toBe(firstController);
    expect(result.current.snapshot).toBe(firstSnapshot);

    // Connect mock provider & send scripted input
    await act(async () => {
      const startRes = await result.current.start();
      expect(startRes.ok).toBe(true);
    });
    expect(result.current.snapshot.isSimulated).toBe(true);
    expect(result.current.snapshot.supportsSpeechRecognition).toBe(false);

    await act(async () => {
      await result.current.sendText('My name is Alex Example');
      await result.current.sendText('My email is alex@example.com and city is Pune');
    });

    await act(() => {
      result.current.confirmField('fullName');
      result.current.confirmField('email');
      result.current.confirmField('city');
    });

    await act(() => {
      expect(result.current.requestReview().ok).toBe(true);
    });
    await act(() => {
      expect(result.current.confirmReview().ok).toBe(true);
    });

    await act(async () => {
      const subRes = await result.current.submit();
      expect(subRes.ok).toBe(true);
    });
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(result.current.submissionPhase).toBe('success');

    await unmount();
  });

  it('does NOT dispose host-owned controller on unmount', async () => {
    const hostController = createConversationController({
      schema: TEST_SCHEMA,
      provider: createMockProvider({ scenario: REGISTRATION_SCENARIO }),
      sessionId: 'host-owned-1',
    });

    const { unmount } = await renderHook(() =>
      useVoiceForm({
        schema: TEST_SCHEMA,
        controller: hostController,
      }),
    );

    await unmount();
    await new Promise<void>((r) => {
      setTimeout(() => {
        r();
      }, 10);
    });
    expect(hostController.getSnapshot().disposed).toBe(false);
    await hostController.dispose();
  });

  it('pauses active session on AppState background and cleans up listener', async () => {
    let listener: ((state: string) => void) | undefined;
    const removeMock = jest.fn();
    const original = AppState.addEventListener.bind(AppState);
    const spy = jest.spyOn(AppState, 'addEventListener').mockImplementation((_evt, cb) => {
      listener = cb as (state: string) => void;
      return { remove: removeMock };
    });

    try {
      const { result, unmount } = await renderHook(() =>
        useVoiceForm({
          schema: TEST_SCHEMA,
          provider: createMockProvider({ scenario: REGISTRATION_SCENARIO }),
        }),
      );

      await act(async () => {
        await result.current.start();
      });
      expect(result.current.snapshot.connected).toBe(true);

      // Transition to background pauses active session
      await act(() => {
        listener?.('background');
      });
      expect(result.current.snapshot.connected).toBe(false);

      await unmount();
      expect(removeMock).toHaveBeenCalled();
    } finally {
      spy.mockRestore();
      AppState.addEventListener = original;
    }
  });

  it('isolates two independent useVoiceForm instances', async () => {
    const hookA = await renderHook(() =>
      useVoiceForm({
        schema: TEST_SCHEMA,
        provider: createMockProvider({ scenario: REGISTRATION_SCENARIO }),
      }),
    );
    const hookB = await renderHook(() =>
      useVoiceForm({
        schema: TEST_SCHEMA,
        provider: createMockProvider({ scenario: REGISTRATION_SCENARIO }),
      }),
    );

    await act(() => {
      hookA.result.current.setField('fullName', 'User A');
    });

    expect(hookA.result.current.snapshot.form.fields.find((f) => f.id === 'fullName')?.value).toBe(
      'User A',
    );
    expect(
      hookB.result.current.snapshot.form.fields.find((f) => f.id === 'fullName')?.value,
    ).toBeNull();

    await hookA.unmount();
    await hookB.unmount();
  });

  it('exposes useVoiceField, useVoiceSession, useVoiceReview via VoiceFlowProvider and throws outside context', async () => {
    await expect(renderHook(() => useVoiceFlowContext())).rejects.toThrow();

    const { result, unmount } = await renderHook(() => {
      const form = useVoiceForm({
        schema: TEST_SCHEMA,
        provider: createMockProvider({ scenario: REGISTRATION_SCENARIO }),
      });
      return form;
    });

    const wrapper = ({ children }: { children: ReactNode }) => (
      <VoiceFlowProvider value={result.current}>{children}</VoiceFlowProvider>
    );

    const fieldHook = await renderHook(() => useVoiceField('fullName'), { wrapper });
    const sessionHook = await renderHook(() => useVoiceSession(), { wrapper });
    const reviewHook = await renderHook(() => useVoiceReview(), { wrapper });

    expect(fieldHook.result.current.required).toBe(true);
    expect(sessionHook.result.current.isSimulated).toBe(true);
    expect(reviewHook.result.current.canSubmit).toBe(false);

    // Exercise wrapped actions on useVoiceSession and useVoiceReview
    await act(async () => {
      await sessionHook.result.current.start();
      await sessionHook.result.current.pause();
      await sessionHook.result.current.resume();
      await sessionHook.result.current.switchToManual();
      await sessionHook.result.current.stop();
      await sessionHook.result.current.cancel();
    });
    await act(() => {
      reviewHook.result.current.requestReview();
      reviewHook.result.current.confirmReview();
    });
    await act(async () => {
      const sub = await reviewHook.result.current.submit();
      expect(sub.ok).toBe(false);
    });

    await fieldHook.unmount();
    await sessionHook.unmount();
    await reviewHook.unmount();
    await unmount();
  });

  it('resolves light/dark themes, overrides, and Hindi localization with safe English fallback', () => {
    const light = resolveTheme('light', { colors: { primary: '#123456' } });
    const dark = resolveTheme('dark');
    expect(light.colors.primary).toBe('#123456');
    expect(dark.mode).toBe('dark');

    const hi = resolveStrings(hindiExampleStrings);
    expect(hi.startMockConversation).toBe('मॉक संवाद शुरू करें');
    expect(hi.dateHint).toBe('Format: YYYY-MM-DD'); // fallback to English
    expect(formatTemplate('{a}/{b}', { a: 2, b: 5 })).toBe('2/5');
    expect(translateErrorCode(hi, 'UNKNOWN_CUSTOM')).toContain('Unable to complete');
  });

  it('marks react-native package metadata honestly as mock-only SDK with unverified device support', () => {
    expect(REACT_NATIVE_PACKAGE_INFO.name).toBe('@shubhamnavadiya/react-native-voice-flow');
    expect(REACT_NATIVE_PACKAGE_INFO.status).toBe('sdk-ready-mock-only');
    expect(REACT_NATIVE_PACKAGE_INFO.testedOnDevice).toBe(false);
    expect(REACT_NATIVE_PACKAGE_INFO.targetCompatibility.newArchitecture).toBe('target-unverified');
    expect(REACT_NATIVE_PACKAGE_INFO.targetCompatibility.expoSdk).toBe('58.x');
    expect(REACT_NATIVE_PACKAGE_INFO.targetCompatibility.reactNative).toBe('0.88.x');
    expect(REACT_NATIVE_PACKAGE_INFO.targetCompatibility.react).toBe('19.3.x');
    expect(Object.isFrozen(REACT_NATIVE_PACKAGE_INFO)).toBe(true);
  });
});
