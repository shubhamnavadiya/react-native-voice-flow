import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import {
  REGISTRATION_SCENARIO,
  createMockProvider,
} from '@shubhamnavadiya/voice-flow-adapter-mock';
import { PROVIDER_ERROR_CODES, defineSchema } from '@shubhamnavadiya/voice-flow-core';
import {
  ConversationPanel,
  ReviewSummary,
  VoiceForm,
  useVoiceForm,
  type SubmitHandler,
} from '../src/index.js';

const FULL_SCHEMA = defineSchema({
  id: 'rn-ui-full',
  version: 1,
  fields: [
    { id: 'fullName', kind: 'string', label: 'Full name', required: true, minLength: 2 },
    { id: 'email', kind: 'email', label: 'Email', required: true },
    { id: 'city', kind: 'string', label: 'City', required: true },
    { id: 'age', kind: 'integer', label: 'Age', required: false, min: 18, max: 120 },
    { id: 'accepted', kind: 'boolean', label: 'Accepted', required: true },
    { id: 'visitDate', kind: 'date', label: 'Visit date', required: false },
    {
      id: 'role',
      kind: 'enum',
      label: 'Role',
      required: false,
      options: ['dev', 'pm'],
    },
    {
      id: 'secretRef',
      kind: 'string',
      label: 'Secret ref',
      sensitive: true,
    },
  ],
});

function TestHarness({
  onSubmit,
  provider = createMockProvider({ scenario: REGISTRATION_SCENARIO }),
  theme = 'light',
}: {
  onSubmit?: SubmitHandler;
  provider?: ReturnType<typeof createMockProvider>;
  theme?: 'light' | 'dark';
}) {
  const form = useVoiceForm({
    schema: FULL_SCHEMA,
    provider,
    theme,
    ...(onSubmit ? { onSubmit } : {}),
  });

  return (
    <>
      <ConversationPanel controller={form} suggestions={['My name is Alex Example']} />
      <VoiceForm controller={form} onRequestReview={() => undefined} />
      <ReviewSummary controller={form} allowSensitiveReveal={true} />
    </>
  );
}

describe('RN SDK components and integration scenarios', () => {
  it('renders mock notice honestly, blocks invalid numeric/date drafts, supports boolean false, and submits once', async () => {
    const onSubmit = jest.fn(() => Promise.resolve({ ok: true as const, value: { saved: true } }));

    await render(<TestHarness onSubmit={onSubmit} />);

    // Honest simulation notice visible; no mic claim
    expect(
      screen.getByText('Mock Mode — simulated conversation. No real speech recognition.'),
    ).toBeTruthy();
    expect(screen.getByLabelText('Start mock conversation')).toBeTruthy();

    // Start mock session and send scripted proposal
    await fireEvent.press(screen.getByTestId('vf-voice-button'));
    await act(async () => {
      await fireEvent.press(screen.getByTestId('vf-conversation-panel-suggestion-0'));
    });

    // Accept suggested fullName
    await fireEvent.press(screen.getByTestId('vf-accept-fullName'));

    // Fill email & city & boolean FALSE (must NOT count as missing!)
    await fireEvent.changeText(screen.getByTestId('vf-input-email'), 'alex@example.com');
    await fireEvent.changeText(screen.getByTestId('vf-input-city'), 'Pune');
    await fireEvent.press(screen.getByTestId('vf-bool-accepted-false'));
    await fireEvent.press(screen.getByTestId('vf-enum-role-dev'));

    // Invalid partial numeric draft blocks review & submission
    await fireEvent.changeText(screen.getByTestId('vf-input-age'), '-');
    expect(screen.getByTestId('vf-form-draft-warning')).toBeTruthy();
    const reviewBtnState = screen.getByTestId('vf-form-review-button').props[
      'accessibilityState'
    ] as { disabled?: boolean } | undefined;
    expect(reviewBtnState?.disabled).toBe(true);

    // Resolve numeric draft & test invalid date draft
    await fireEvent.changeText(screen.getByTestId('vf-input-age'), '30');
    await fireEvent.changeText(screen.getByTestId('vf-input-visitDate'), '2026-02');
    expect(screen.getByTestId('vf-form-draft-warning')).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId('vf-input-visitDate'), '2024-02-29');

    // Review -> Confirm -> Explicit Submit
    await fireEvent.press(screen.getByTestId('vf-form-review-button'));
    await fireEvent.press(screen.getByTestId('vf-review-summary-confirm'));

    // Rapid double tap should submit only once
    await act(async () => {
      await fireEvent.press(screen.getByTestId('vf-review-summary-submit'));
      await fireEvent.press(screen.getByTestId('vf-review-summary-submit'));
    });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('masks sensitive fields in ReviewSummary by default and supports dark theme rendering', async () => {
    await render(<TestHarness theme="dark" />);
    await fireEvent.changeText(screen.getByTestId('vf-input-secretRef'), 'SYNTH-SECRET');
    expect(screen.getByText('Hidden (sensitive field)')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Show value'));
    expect(screen.getByText('SYNTH-SECRET')).toBeTruthy();
  });

  it('handles provider failure, manual fallback, and host submit rejection with retry', async () => {
    let attempts = 0;
    const failingSubmit = jest.fn<SubmitHandler>(() => {
      attempts += 1;
      if (attempts === 1) {
        return Promise.resolve({
          ok: false as const,
          error: { code: 'NET', message: 'Temporary host error' },
        });
      }
      return Promise.resolve({ ok: true as const, value: { id: 'retry-ok' } });
    });

    const failingProvider = createMockProvider({
      connectFailures: [
        {
          code: PROVIDER_ERROR_CODES.PROVIDER_UNAUTHORIZED,
          message: 'Auth error',
          recoverable: false,
        },
      ],
    });

    await render(<TestHarness provider={failingProvider} onSubmit={failingSubmit} />);
    await act(async () => {
      await fireEvent.press(screen.getByTestId('vf-voice-button'));
    });
    expect(screen.getByTestId('vf-error-message')).toBeTruthy();

    // Switch to manual fallback and complete form
    await fireEvent.press(screen.getByTestId('vf-conversation-panel-manual'));
    await fireEvent.changeText(screen.getByTestId('vf-input-fullName'), 'Manual User');
    await fireEvent.changeText(screen.getByTestId('vf-input-email'), 'manual@example.com');
    await fireEvent.changeText(screen.getByTestId('vf-input-city'), 'Surat');
    await fireEvent.press(screen.getByTestId('vf-bool-accepted-true'));

    await fireEvent.press(screen.getByTestId('vf-form-review-button'));
    await fireEvent.press(screen.getByTestId('vf-review-summary-confirm'));

    await act(async () => {
      await fireEvent.press(screen.getByTestId('vf-review-summary-submit'));
    });
    expect(screen.getByTestId('vf-review-summary-submit-error')).toBeTruthy();

    // Retry unchanged confirmed form
    await act(async () => {
      await fireEvent.press(screen.getByTestId('vf-review-summary-submit'));
    });
    expect(failingSubmit).toHaveBeenCalledTimes(2);
    expect(failingSubmit.mock.calls[0]?.[0].idempotencyKey).toBe(
      failingSubmit.mock.calls[1]?.[0].idempotencyKey,
    );
  });
});
