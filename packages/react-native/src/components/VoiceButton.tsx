import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import type { SessionState } from '@shubhamnavadiya/voice-flow-core';
import type { VoiceFlowStrings } from '../localization/strings.js';
import type { VoiceFlowTheme } from '../theme/theme.types.js';

export interface VoiceButtonProps {
  readonly sessionState: SessionState;
  readonly isSimulated: boolean;
  readonly supportsAudio?: boolean;
  readonly disabled?: boolean;
  readonly theme: VoiceFlowTheme;
  readonly strings: VoiceFlowStrings;
  readonly style?: ViewStyle;
  readonly testID?: string;
  readonly onStart: () => void;
  readonly onPause?: () => void;
  readonly onResume?: () => void;
  readonly onStop?: () => void;
}

/**
 * Capability-aware session button.
 * In mock mode, displays "Start mock conversation", never requests microphone
 * permission, and never renders a recording indicator or waveform.
 */
export function VoiceButton({
  sessionState,
  isSimulated,
  supportsAudio = false,
  disabled = false,
  theme,
  strings,
  style,
  testID = 'vf-voice-button',
  onStart,
  onPause,
  onResume,
  onStop,
}: VoiceButtonProps) {
  const isBusy =
    sessionState === 'starting' || sessionState === 'reconnecting' || sessionState === 'ending';

  let label =
    isSimulated || !supportsAudio ? strings.startMockConversation : strings.startConversation;
  let onPress = onStart;
  let bg = theme.colors.primary;
  let fg = theme.colors.textOnPrimary;

  if (sessionState === 'active') {
    label = onPause ? strings.pauseSession : strings.stopSession;
    onPress = onPause ?? onStop ?? onStart;
    bg = theme.colors.surface;
    fg = theme.colors.primary;
  } else if (sessionState === 'paused') {
    label = strings.resumeSession;
    onPress = onResume ?? onStart;
  } else if (sessionState === 'starting') {
    label = strings.statusStarting;
  } else if (sessionState === 'reconnecting') {
    label = strings.statusReconnecting;
  } else if (sessionState === 'ending') {
    label = strings.statusEnding;
  }

  const isDisabled = disabled || isBusy;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: isBusy }}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: isDisabled ? theme.colors.disabled : bg,
          borderColor: theme.colors.primary,
          borderWidth: theme.borderWidth,
          borderRadius: theme.radius.md,
          minHeight: theme.minTouchTarget,
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.sm,
        },
        style,
      ]}
    >
      <Text
        style={{
          color: isDisabled ? theme.colors.textSecondary : fg,
          fontSize: theme.typography.bodySize,
          fontWeight: '600',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
