import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { VoiceFlowStrings } from '../localization/strings.js';
import type { VoiceFlowTheme } from '../theme/theme.types.js';

export interface FormActionsProps {
  readonly theme: VoiceFlowTheme;
  readonly strings: VoiceFlowStrings;
  readonly primaryLabel: string;
  readonly primaryDisabled?: boolean;
  readonly primaryBusy?: boolean;
  readonly primaryTestID?: string;
  readonly secondaryLabel?: string;
  readonly secondaryTestID?: string;
  readonly style?: ViewStyle;
  readonly onPrimaryPress: () => void;
  readonly onSecondaryPress?: () => void;
}

export function FormActions({
  theme,
  primaryLabel,
  primaryDisabled = false,
  primaryBusy = false,
  primaryTestID = 'vf-primary-action',
  secondaryLabel,
  secondaryTestID = 'vf-secondary-action',
  style,
  onPrimaryPress,
  onSecondaryPress,
}: FormActionsProps) {
  const isDisabled = primaryDisabled || primaryBusy;
  return (
    <View style={[styles.container, style]}>
      {secondaryLabel && onSecondaryPress ? (
        <Pressable
          testID={secondaryTestID}
          accessibilityRole="button"
          accessibilityLabel={secondaryLabel}
          onPress={onSecondaryPress}
          style={[
            styles.button,
            styles.secondary,
            {
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
              borderWidth: theme.borderWidth,
              borderRadius: theme.radius.md,
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.lg,
              marginRight: theme.spacing.sm,
            },
          ]}
        >
          <Text
            style={{
              color: theme.colors.text,
              fontSize: theme.typography.bodySize,
              fontWeight: '600',
            }}
          >
            {secondaryLabel}
          </Text>
        </Pressable>
      ) : null}
      <Pressable
        testID={primaryTestID}
        accessibilityRole="button"
        accessibilityLabel={primaryLabel}
        accessibilityState={{ disabled: isDisabled, busy: primaryBusy }}
        disabled={isDisabled}
        onPress={onPrimaryPress}
        style={[
          styles.button,
          styles.primary,
          {
            backgroundColor: isDisabled ? theme.colors.disabled : theme.colors.primary,
            borderRadius: theme.radius.md,
            minHeight: theme.minTouchTarget,
            paddingHorizontal: theme.spacing.lg,
          },
        ]}
      >
        <Text
          style={{
            color: isDisabled ? theme.colors.textSecondary : theme.colors.textOnPrimary,
            fontSize: theme.typography.bodySize,
            fontWeight: '600',
          }}
        >
          {primaryLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    alignItems: 'center',
  },
  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  primary: {
    flex: 1,
  },
  secondary: {},
});
