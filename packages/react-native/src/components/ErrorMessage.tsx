import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { VoiceFlowStrings } from '../localization/strings.js';
import type { VoiceFlowTheme } from '../theme/theme.types.js';

export interface ErrorMessageProps {
  readonly message: string;
  readonly theme: VoiceFlowTheme;
  readonly strings?: VoiceFlowStrings;
  readonly testID?: string;
  readonly style?: ViewStyle;
  readonly onRetry?: (() => void) | undefined;
  readonly onDismiss?: (() => void) | undefined;
  readonly onSwitchToManual?: (() => void) | undefined;
}

export function ErrorMessage({
  message,
  theme,
  strings,
  testID = 'vf-error-message',
  style,
  onRetry,
  onDismiss,
  onSwitchToManual,
}: ErrorMessageProps) {
  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.errorSoft,
          borderColor: theme.colors.error,
          borderWidth: theme.borderWidth,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md,
        },
        style,
      ]}
    >
      <Text
        style={{
          color: theme.colors.error,
          fontSize: theme.typography.bodySize,
          fontWeight: '600',
        }}
      >
        ! {message}
      </Text>
      {onRetry || onSwitchToManual || onDismiss ? (
        <View style={[styles.actions, { marginTop: theme.spacing.sm }]}>
          {onRetry ? (
            <Pressable
              testID={`${testID}-retry`}
              accessibilityRole="button"
              accessibilityLabel={strings?.retry ?? 'Retry'}
              onPress={onRetry}
              style={[
                styles.actionBtn,
                {
                  borderColor: theme.colors.error,
                  borderWidth: theme.borderWidth,
                  borderRadius: theme.radius.sm,
                  paddingHorizontal: theme.spacing.md,
                  minHeight: 36,
                  marginRight: theme.spacing.sm,
                },
              ]}
            >
              <Text
                style={{
                  color: theme.colors.error,
                  fontSize: theme.typography.captionSize,
                  fontWeight: '600',
                }}
              >
                {strings?.retry ?? 'Retry'}
              </Text>
            </Pressable>
          ) : null}
          {onSwitchToManual ? (
            <Pressable
              testID={`${testID}-manual`}
              accessibilityRole="button"
              accessibilityLabel={strings?.switchToManual ?? 'Switch to manual'}
              onPress={onSwitchToManual}
              style={[
                styles.actionBtn,
                {
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surface,
                  borderWidth: theme.borderWidth,
                  borderRadius: theme.radius.sm,
                  paddingHorizontal: theme.spacing.md,
                  minHeight: 36,
                  marginRight: theme.spacing.sm,
                },
              ]}
            >
              <Text
                style={{
                  color: theme.colors.text,
                  fontSize: theme.typography.captionSize,
                  fontWeight: '600',
                }}
              >
                {strings?.switchToManual ?? 'Switch to manual'}
              </Text>
            </Pressable>
          ) : null}
          {onDismiss ? (
            <Pressable
              testID={`${testID}-dismiss`}
              accessibilityRole="button"
              accessibilityLabel={strings?.dismiss ?? 'Dismiss'}
              onPress={onDismiss}
              style={[
                styles.actionBtn,
                {
                  paddingHorizontal: theme.spacing.sm,
                  minHeight: 36,
                },
              ]}
            >
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.captionSize,
                }}
              >
                {strings?.dismiss ?? 'Dismiss'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  actionBtn: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
