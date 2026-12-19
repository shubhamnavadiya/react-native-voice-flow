import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { FormProgress } from '@shubhamnavadiya/voice-flow-core';
import { formatTemplate, type VoiceFlowStrings } from '../localization/strings.js';
import type { VoiceFlowTheme } from '../theme/theme.types.js';

export interface ProgressIndicatorProps {
  readonly progress: FormProgress;
  readonly pendingCount?: number;
  readonly invalidCount?: number;
  readonly theme: VoiceFlowTheme;
  readonly strings: VoiceFlowStrings;
  readonly style?: ViewStyle;
  readonly testID?: string;
}

export function ProgressIndicator({
  progress,
  pendingCount = 0,
  invalidCount = 0,
  theme,
  strings,
  style,
  testID = 'vf-progress',
}: ProgressIndicatorProps) {
  const label = formatTemplate(strings.progressLabel, {
    completed: progress.completedRequired,
    total: progress.totalRequired,
    percent: progress.percentage,
  });

  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: progress.percentage,
        text: label,
      }}
      style={[styles.container, style]}
    >
      <Text
        style={{
          color: theme.colors.text,
          fontSize: theme.typography.captionSize,
          fontWeight: '600',
          marginBottom: theme.spacing.xs,
        }}
      >
        {label}
      </Text>
      <View
        style={[
          styles.track,
          {
            backgroundColor: theme.colors.border,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${String(Math.max(0, Math.min(100, progress.percentage)))}%`,
              backgroundColor: invalidCount > 0 ? theme.colors.error : theme.colors.primary,
              borderRadius: theme.radius.pill,
            },
          ]}
        />
      </View>
      {pendingCount > 0 || invalidCount > 0 ? (
        <Text
          style={{
            color: invalidCount > 0 ? theme.colors.error : theme.colors.warning,
            fontSize: theme.typography.captionSize,
            marginTop: theme.spacing.xs,
          }}
        >
          {pendingCount > 0 ? `${String(pendingCount)} ${strings.proposedBadge}` : ''}
          {pendingCount > 0 && invalidCount > 0 ? ' · ' : ''}
          {invalidCount > 0 ? `${String(invalidCount)} ${strings.invalidBadge}` : ''}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  track: {
    height: 8,
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
