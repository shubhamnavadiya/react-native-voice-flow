import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import type { CoreFieldState, FieldSpec, Scalar } from '@shubhamnavadiya/voice-flow-core';
import type { VoiceFlowStrings } from '../localization/strings.js';
import type { VoiceFlowTheme } from '../theme/theme.types.js';
import type { FieldDraftState } from '../types/sdk.types.js';

export interface FieldInputProps {
  readonly spec: FieldSpec;
  readonly field: CoreFieldState;
  readonly draft?: FieldDraftState | undefined;
  readonly theme: VoiceFlowTheme;
  readonly strings: VoiceFlowStrings;
  readonly disabled?: boolean | undefined;
  readonly onChangeValue: (value: Scalar | undefined) => void;
  readonly onSetDraft: (rawText: string, invalid: boolean, errorCode?: string) => void;
  readonly onClearDraft: () => void;
}

export function BaseTextField({
  spec,
  field,
  draft,
  theme,
  disabled,
  keyboardType,
  autoCapitalize,
  secureTextEntry,
  placeholder,
  multiline,
  onChangeValue,
  onClearDraft,
}: FieldInputProps & {
  readonly keyboardType?: TextInputProps['keyboardType'];
  readonly autoCapitalize?: TextInputProps['autoCapitalize'];
  readonly secureTextEntry?: boolean;
  readonly placeholder?: string;
  readonly multiline?: boolean;
}) {
  const displayValue =
    draft !== undefined ? draft.rawText : typeof field.value === 'string' ? field.value : '';
  const hasError = field.status === 'invalid' || Boolean(draft?.invalid);

  return (
    <TextInput
      testID={`vf-input-${spec.id}`}
      accessibilityLabel={spec.label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      editable={!disabled}
      value={displayValue}
      placeholder={placeholder}
      placeholderTextColor={theme.colors.textSecondary}
      keyboardType={keyboardType ?? 'default'}
      autoCapitalize={autoCapitalize ?? 'sentences'}
      secureTextEntry={secureTextEntry ?? Boolean(spec.sensitive)}
      multiline={multiline ?? false}
      maxLength={spec.maxLength}
      onChangeText={(text) => {
        onClearDraft();
        onChangeValue(text.length === 0 ? null : text);
      }}
      style={[
        styles.input,
        {
          backgroundColor: theme.colors.surface,
          color: theme.colors.text,
          borderColor: hasError ? theme.colors.error : theme.colors.border,
          borderWidth: theme.borderWidth,
          borderRadius: theme.radius.md,
          fontSize: theme.typography.bodySize,
          minHeight: multiline ? 84 : theme.minTouchTarget,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
        },
        multiline ? styles.multiline : null,
      ]}
    />
  );
}

export function TextField(props: FieldInputProps) {
  return (
    <BaseTextField
      {...props}
      multiline={Boolean(props.spec.maxLength && props.spec.maxLength > 160)}
    />
  );
}

export function EmailField(props: FieldInputProps) {
  return (
    <BaseTextField
      {...props}
      keyboardType="email-address"
      autoCapitalize="none"
      placeholder="name@example.com"
    />
  );
}

export function PhoneField(props: FieldInputProps) {
  return (
    <BaseTextField
      {...props}
      keyboardType="phone-pad"
      autoCapitalize="none"
      placeholder="+91 9876543210"
    />
  );
}

export function NumberField({
  spec,
  field,
  draft,
  theme,
  disabled,
  onChangeValue,
  onSetDraft,
  onClearDraft,
}: FieldInputProps) {
  const isInteger = spec.kind === 'integer';
  const displayValue =
    draft !== undefined
      ? draft.rawText
      : typeof field.value === 'number'
        ? String(field.value)
        : '';
  const hasError = field.status === 'invalid' || Boolean(draft?.invalid);

  return (
    <TextInput
      testID={`vf-input-${spec.id}`}
      accessibilityLabel={spec.label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      editable={!disabled}
      value={displayValue}
      placeholder={isInteger ? '0' : '0.0'}
      placeholderTextColor={theme.colors.textSecondary}
      keyboardType={isInteger ? 'number-pad' : 'decimal-pad'}
      onChangeText={(raw) => {
        const trimmed = raw.trim();
        if (trimmed.length === 0) {
          onClearDraft();
          onChangeValue(null);
          return;
        }
        // Preserve incomplete numeric drafts (e.g. '-', '.', '1.') without coercing to 0.
        if (
          trimmed === '-' ||
          trimmed === '.' ||
          trimmed === '-.' ||
          (!isInteger && trimmed.endsWith('.'))
        ) {
          onSetDraft(raw, true, 'INVALID_DRAFT');
          return;
        }
        const parsed = Number(trimmed);
        if (!Number.isFinite(parsed) || (isInteger && !Number.isInteger(parsed))) {
          onSetDraft(raw, true, 'INVALID_TYPE');
          return;
        }
        onClearDraft();
        onChangeValue(parsed);
      }}
      style={[
        styles.input,
        {
          backgroundColor: theme.colors.surface,
          color: theme.colors.text,
          borderColor: hasError ? theme.colors.error : theme.colors.border,
          borderWidth: theme.borderWidth,
          borderRadius: theme.radius.md,
          fontSize: theme.typography.bodySize,
          minHeight: theme.minTouchTarget,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
        },
      ]}
    />
  );
}

const ISO_DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

export function DateField({
  spec,
  field,
  draft,
  theme,
  strings,
  disabled,
  onChangeValue,
  onSetDraft,
  onClearDraft,
}: FieldInputProps) {
  const displayValue =
    draft !== undefined ? draft.rawText : typeof field.value === 'string' ? field.value : '';
  const hasError = field.status === 'invalid' || Boolean(draft?.invalid);

  return (
    <View>
      <TextInput
        testID={`vf-input-${spec.id}`}
        accessibilityLabel={`${spec.label} (${strings.dateHint})`}
        accessibilityState={{ disabled: Boolean(disabled) }}
        editable={!disabled}
        value={displayValue}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={theme.colors.textSecondary}
        autoCapitalize="none"
        maxLength={10}
        onChangeText={(raw) => {
          const trimmed = raw.trim();
          if (trimmed.length === 0) {
            onClearDraft();
            onChangeValue(null);
            return;
          }
          if (!ISO_DATE_FORMAT.test(trimmed)) {
            onSetDraft(raw, true, 'INVALID_DATE');
            return;
          }
          onClearDraft();
          onChangeValue(trimmed);
        }}
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.surface,
            color: theme.colors.text,
            borderColor: hasError ? theme.colors.error : theme.colors.border,
            borderWidth: theme.borderWidth,
            borderRadius: theme.radius.md,
            fontSize: theme.typography.bodySize,
            minHeight: theme.minTouchTarget,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
          },
        ]}
      />
      <Text
        style={{
          color: theme.colors.textSecondary,
          fontSize: theme.typography.captionSize,
          marginTop: theme.spacing.xs,
        }}
      >
        {strings.dateHint}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    width: '100%',
  },
  multiline: {
    textAlignVertical: 'top',
  },
});
