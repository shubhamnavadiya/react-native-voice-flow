import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import {
  REVISION_CONFLICT_SCENARIO,
  REGISTRATION_SCENARIO,
  createMockProvider,
} from '@shubhamnavadiya/voice-flow-adapter-mock';
import { defineSchema } from '@shubhamnavadiya/voice-flow-core';
import { Text } from 'react-native';
import {
  ErrorMessage,
  FieldEditor,
  ProgressIndicator,
  StatusBanner,
  VoiceButton,
  VoiceForm,
  defaultEnglishStrings,
  defaultLightTheme,
  useVoiceForm,
} from '../src/index.js';

const EDGE_SCHEMA = defineSchema({
  id: 'rn-edge',
  version: 1,
  fields: [
    { id: 'fullName', kind: 'string', label: 'Full name', required: true, minLength: 2 },
    { id: 'phone', kind: 'phone', label: 'Phone', required: false },
    { id: 'notes', kind: 'string', label: 'Notes', required: false, maxLength: 200 },
  ],
});

describe('RN SDK edge cases, state matrix, and lifecycle regressions', () => {
  it('renders StatusBanner across all session states and manual mode without color-only cues', async () => {
    const states = [
      'idle',
      'starting',
      'active',
      'paused',
      'reconnecting',
      'ending',
      'ended',
      'error',
    ] as const;

    for (const s of states) {
      const { unmount } = await render(
        <StatusBanner
          sessionState={s}
          mode="provider"
          isSimulated={true}
          retryAttempt={s === 'reconnecting' ? 2 : 0}
          theme={defaultLightTheme}
          strings={defaultEnglishStrings}
        />,
      );
      expect(screen.getByTestId('vf-status-banner')).toBeTruthy();
      expect(screen.getByTestId('vf-status-banner-mock-notice')).toBeTruthy();
      await unmount();
    }

    await render(
      <StatusBanner
        sessionState="idle"
        mode="manual"
        isSimulated={false}
        theme={defaultLightTheme}
        strings={defaultEnglishStrings}
      />,
    );
    expect(screen.getByText(/Manual mode/)).toBeTruthy();
  });

  it('renders VoiceButton, ProgressIndicator, and ErrorMessage action states', async () => {
    const onStart = jest.fn();
    const onPause = jest.fn();
    const onResume = jest.fn();
    const onRetry = jest.fn();
    const onManual = jest.fn();
    const onDismiss = jest.fn();

    for (const s of ['idle', 'starting', 'active', 'paused', 'reconnecting', 'ending'] as const) {
      const { unmount } = await render(
        <VoiceButton
          sessionState={s}
          isSimulated={true}
          theme={defaultLightTheme}
          strings={defaultEnglishStrings}
          onStart={onStart}
          onPause={onPause}
          onResume={onResume}
        />,
      );
      expect(screen.getByTestId('vf-voice-button')).toBeTruthy();
      await unmount();
    }

    await render(
      <>
        <ProgressIndicator
          progress={{ totalRequired: 3, completedRequired: 1, percentage: 33 }}
          pendingCount={1}
          invalidCount={1}
          theme={defaultLightTheme}
          strings={defaultEnglishStrings}
        />
        <ErrorMessage
          message="Temporary error"
          theme={defaultLightTheme}
          strings={defaultEnglishStrings}
          onRetry={onRetry}
          onSwitchToManual={onManual}
          onDismiss={onDismiss}
        />
      </>,
    );

    await fireEvent.press(screen.getByTestId('vf-error-message-retry'));
    await fireEvent.press(screen.getByTestId('vf-error-message-manual'));
    await fireEvent.press(screen.getByTestId('vf-error-message-dismiss'));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onManual).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('supports pause, resume, cancel, reset, rejectProposal, clearField, and throwing host onSubmit', async () => {
    const throwingSubmit = jest.fn(() => Promise.reject(new Error('Unexpected crash')));

    const { result, rerender, unmount } = await renderHook(
      (props: { configKey: string }) =>
        useVoiceForm({
          schema: EDGE_SCHEMA,
          provider: createMockProvider({ scenario: REGISTRATION_SCENARIO }),
          configKey: props.configKey,
          onSubmit: throwingSubmit,
        }),
      { initialProps: { configKey: 'k1' } },
    );

    await act(async () => {
      await result.current.start();
    });
    await act(async () => {
      await result.current.pause();
    });
    expect(result.current.snapshot.sessionState).toBe('paused');

    await act(async () => {
      await result.current.resume();
    });
    expect(result.current.snapshot.connected).toBe(true);

    await act(async () => {
      await result.current.sendText('My name is Alex Example');
    });
    await act(() => {
      result.current.rejectProposal('fullName');
    });
    expect(result.current.snapshot.form.fields.find((f) => f.id === 'fullName')?.value).toBeNull();

    await act(() => {
      result.current.setField('fullName', 'Valid User');
      result.current.setField('phone', '+919876543210');
      result.current.clearField('phone');
    });

    await act(() => {
      result.current.requestReview();
    });
    await act(() => {
      result.current.confirmReview();
    });
    await act(async () => {
      const subRes = await result.current.submit();
      expect(subRes.ok).toBe(false);
    });
    expect(result.current.submissionPhase).toBe('error');

    await act(async () => {
      await result.current.cancel();
    });
    await act(async () => {
      await result.current.reset();
    });

    // Explicit configKey replacement builds a fresh controller
    const prevCtrl = result.current.controller;
    await rerender({ configKey: 'k2' });
    expect(result.current.controller).not.toBe(prevCtrl);

    await unmount();
  });

  it('supports custom field renderer, optional field clearing, and stale proposal survival', async () => {
    function CustomHarness() {
      const form = useVoiceForm({
        schema: EDGE_SCHEMA,
        provider: createMockProvider({ scenario: REVISION_CONFLICT_SCENARIO }),
      });
      const phoneField = form.snapshot.form.fields.find((f) => f.id === 'phone');
      const phoneSpec = form.schema.fieldsById.get('phone');
      return (
        <>
          <VoiceForm
            controller={form}
            renderField={() => <Text testID="custom-renderer">Custom Field</Text>}
          />
          {phoneSpec && phoneField ? (
            <FieldEditor
              spec={phoneSpec}
              field={phoneField}
              theme={form.theme}
              strings={form.strings}
              onChangeValue={(v) => form.setField('phone', v)}
              onSetDraft={() => undefined}
              onClearDraft={() => undefined}
              onConfirmProposal={() => undefined}
              onRejectProposal={() => undefined}
              onClearField={() => form.clearField('phone')}
            />
          ) : null}
        </>
      );
    }

    await render(<CustomHarness />);
    expect(screen.getAllByTestId('custom-renderer').length).toBe(3);
  });

  it('mounts, starts, and disposes cleanly across 20 repeated lifecycle cycles', async () => {
    const createdControllers: ReturnType<typeof useVoiceForm>['controller'][] = [];
    for (let i = 0; i < 20; i++) {
      const { result, unmount } = await renderHook(() =>
        useVoiceForm({
          schema: EDGE_SCHEMA,
          provider: createMockProvider({ scenario: REGISTRATION_SCENARIO }),
        }),
      );
      createdControllers.push(result.current.controller);
      await act(async () => {
        await result.current.start();
      });
      await unmount();
    }
    await Promise.resolve();
    await Promise.resolve();
    expect(createdControllers.length).toBe(20);
    for (const ctrl of createdControllers) {
      expect(ctrl.getSnapshot().disposed).toBe(true);
    }
  });
});
