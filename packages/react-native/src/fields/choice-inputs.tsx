import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { FieldInputProps } from './text-inputs.js';

export function BooleanField({
  spec,
  field,
  theme,
  strings,
  disabled,
  onChangeValue,
  onClearDraft,
}: FieldInputProps) {
  const isTrue = field.value === true;
  const isFalse = field.value === false;

  const renderChoice = (label: string, target: boolean, selected: boolean, suffix: string) => (
    <Pressable
      key={suffix}
      testID={`vf-bool-${spec.id}-${suffix}`}
      accessibilityRole="radio"
      accessibilityLabel={`${spec.label}: ${label}`}
      accessibilityState={{ checked: selected, disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={() => {
        onClearDraft();
        onChangeValue(target);
      }}
      style={[
        styles.option,
        {
          minHeight: theme.minTouchTarget,
          borderRadius: theme.radius.md,
          borderWidth: theme.borderWidth,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
          backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
          paddingHorizontal: theme.spacing.lg,
          marginRight: theme.spacing.sm,
        },
      ]}
    >
      <Text
        style={{
          color: selected ? theme.colors.primary : theme.colors.text,
          fontSize: theme.typography.bodySize,
          fontWeight: selected ? '600' : '400',
        }}
      >
        {selected ? '● ' : '○ '}
        {label}
      </Text>
    </Pressable>
  );

  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {renderChoice(strings.booleanTrue, true, isTrue, 'true')}
      {renderChoice(strings.booleanFalse, false, isFalse, 'false')}
      {field.value === null ? (
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.captionSize,
            alignSelf: 'center',
          }}
        >
          {strings.booleanUnanswered}
        </Text>
      ) : null}
    </View>
  );
}

export function EnumField({
  spec,
  field,
  theme,
  disabled,
  onChangeValue,
  onClearDraft,
}: FieldInputProps) {
  const options = spec.options ?? [];

  return (
    <View accessibilityRole="radiogroup" style={styles.wrap}>
      {options.map((option) => {
        const selected = field.value === option;
        return (
          <Pressable
            key={option}
            testID={`vf-enum-${spec.id}-${option}`}
            accessibilityRole="radio"
            accessibilityLabel={`${spec.label}: ${option}`}
            accessibilityState={{ checked: selected, disabled: Boolean(disabled) }}
            disabled={disabled}
            onPress={() => {
              onClearDraft();
              onChangeValue(option);
            }}
            style={[
              styles.option,
              {
                minHeight: theme.minTouchTarget,
                borderRadius: theme.radius.md,
                borderWidth: theme.borderWidth,
                borderColor: selected ? theme.colors.primary : theme.colors.border,
                backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
                paddingHorizontal: theme.spacing.md,
                marginRight: theme.spacing.sm,
                marginBottom: theme.spacing.sm,
              },
            ]}
          >
            <Text
              style={{
                color: selected ? theme.colors.primary : theme.colors.text,
                fontSize: theme.typography.bodySize,
                fontWeight: selected ? '600' : '400',
              }}
            >
              {selected ? '● ' : '○ '}
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  option: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
