import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { SessionState } from '@shubhamnavadiya/voice-flow-core';
import type { VoiceFlowStrings } from '../localization/strings.js';
import type { VoiceFlowTheme } from '../theme/theme.types.js';
import type { InputMode } from '@shubhamnavadiya/voice-flow-core';

export interface StatusBannerProps {
  readonly sessionState: SessionState;
  readonly mode: InputMode;
  readonly isSimulated: boolean;
  readonly retryAttempt?: number;
  readonly theme: VoiceFlowTheme;
  readonly strings: VoiceFlowStrings;
  readonly style?: ViewStyle;
  readonly testID?: string;
}

export function StatusBanner({
  sessionState,
  mode,
  isSimulated,
  retryAttempt = 0,
  theme,
  strings,
  style,
  testID = 'vf-status-banner',
}: StatusBannerProps) {
  let label = strings.statusIdle;
  let indicator = '○';
  let bg = theme.colors.primarySoft;
  let fg = theme.colors.primary;

  if (mode === 'manual' && sessionState !== 'error') {
    label = strings.statusManual;
    indicator = '✎';
    bg = theme.colors.surface;
    fg = theme.colors.textSecondary;
  } else {
    switch (sessionState) {
      case 'starting':
        label = strings.statusStarting;
        indicator = '◌';
        break;
      case 'active':
        label = strings.statusActive;
        indicator = '●';
        bg = theme.colors.successSoft;
        fg = theme.colors.success;
        break;
      case 'paused':
        label = strings.statusPaused;
        indicator = '❚❚';
        bg = theme.colors.warningSoft;
        fg = theme.colors.warning;
        break;
      case 'reconnecting':
        label =
          retryAttempt > 0
            ? `${strings.statusReconnecting} (#${String(retryAttempt)})`
            : strings.statusReconnecting;
        indicator = '↻';
        bg = theme.colors.warningSoft;
        fg = theme.colors.warning;
        break;
      case 'ending':
        label = strings.statusEnding;
        indicator = '◌';
        break;
      case 'ended':
        label = strings.statusEnded;
        indicator = '■';
        bg = theme.colors.surface;
        fg = theme.colors.textSecondary;
        break;
      case 'error':
        label = strings.statusError;
        indicator = '!';
        bg = theme.colors.errorSoft;
        fg = theme.colors.error;
        break;
      case 'idle':
        label = strings.statusIdle;
        indicator = '○';
        break;
    }
  }

  return (
    <View
      testID={testID}
      accessibilityRole="text"
      accessibilityLabel={isSimulated ? `${label}. ${strings.mockNotice}` : label}
      style={[
        styles.banner,
        {
          backgroundColor: bg,
          borderColor: theme.colors.border,
          borderWidth: theme.borderWidth,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
        },
        style,
      ]}
    >
      <Text style={{ color: fg, fontSize: theme.typography.labelSize, fontWeight: '600' }}>
        {indicator} {label}
      </Text>
      {isSimulated ? (
        <Text
          testID={`${testID}-mock-notice`}
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.captionSize,
            marginTop: theme.spacing.xs,
          }}
        >
          {strings.mockNotice}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: '100%',
  },
});
