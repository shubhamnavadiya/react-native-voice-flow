import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { CoreFieldState, FieldSpec, Scalar } from '@shubhamnavadiya/voice-flow-core';
import { BooleanField, EnumField } from '../fields/choice-inputs.js';
import {
  DateField,
  EmailField,
  NumberField,
  PhoneField,
  TextField,
  type FieldInputProps,
} from '../fields/text-inputs.js';
import { translateErrorCode, type VoiceFlowStrings } from '../localization/strings.js';
import type { VoiceFlowTheme } from '../theme/theme.types.js';
import type { FieldDraftState } from '../types/sdk.types.js';

export type CustomFieldRenderer = (props: FieldInputProps) => React.ReactElement;

export interface FieldEditorProps {
  readonly spec: FieldSpec;
  readonly field: CoreFieldState;
  readonly draft?: FieldDraftState | undefined;
  readonly theme: VoiceFlowTheme;
  readonly strings: VoiceFlowStrings;
  readonly disabled?: boolean | undefined;
  readonly renderCustomField?: CustomFieldRenderer | undefined;
  readonly style?: ViewStyle | undefined;
  readonly onChangeValue: (value: Scalar | undefined) => void;
  readonly onSetDraft: (rawText: string, invalid: boolean, errorCode?: string) => void;
  readonly onClearDraft: () => void;
  readonly onConfirmProposal: () => void;
  readonly onRejectProposal: () => void;
  readonly onClearField: () => void;
}

export function FieldEditor({
  spec,
  field,
  draft,
  theme,
  strings,
  disabled,
  renderCustomField,
  style,
  onChangeValue,
  onSetDraft,
  onClearDraft,
  onConfirmProposal,
  onRejectProposal,
  onClearField,
}: FieldEditorProps) {
  const inputProps: FieldInputProps = {
    spec,
    field,
    draft,
    theme,
    strings,
    disabled,
    onChangeValue,
    onSetDraft,
    onClearDraft,
  };

  let control: React.ReactElement;
  if (renderCustomField) {
    control = renderCustomField(inputProps);
  } else {
    switch (spec.kind) {
      case 'email':
        control = <EmailField {...inputProps} />;
        break;
      case 'phone':
        control = <PhoneField {...inputProps} />;
        break;
      case 'number':
      case 'integer':
        control = <NumberField {...inputProps} />;
        break;
      case 'boolean':
        control = <BooleanField {...inputProps} />;
        break;
      case 'date':
        control = <DateField {...inputProps} />;
        break;
      case 'enum':
        control = <EnumField {...inputProps} />;
        break;
      case 'string':
        control = <TextField {...inputProps} />;
        break;
    }
  }

  const isProposed = field.status === 'proposed';
  const isInvalid = field.status === 'invalid' || Boolean(draft?.invalid);
  const isConfirmed = field.status === 'confirmed' && !draft?.invalid;

  const badgeText = isInvalid
    ? `! ${strings.invalidBadge}`
    : isProposed
      ? `● ${strings.proposedBadge}`
      : isConfirmed
        ? `✓ ${strings.confirmedBadge}`
        : spec.required
          ? strings.requiredBadge
          : strings.optionalBadge;

  const badgeColor = isInvalid
    ? theme.colors.error
    : isProposed
      ? theme.colors.warning
      : isConfirmed
        ? theme.colors.success
        : theme.colors.textSecondary;

  const errorMessages: string[] = field.errors.map((e) => translateErrorCode(strings, e.code));
  if (draft?.invalid && draft.errorCode) {
    errorMessages.push(translateErrorCode(strings, draft.errorCode));
  }

  return (
    <View
      testID={`vf-field-${spec.id}`}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: isInvalid
            ? theme.colors.error
            : isProposed
              ? theme.colors.warning
              : theme.colors.border,
          borderWidth: theme.borderWidth,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.md,
          marginBottom: theme.spacing.md,
        },
        style,
      ]}
    >
      <View style={styles.header}>
        <Text
          style={{
            color: theme.colors.text,
            fontSize: theme.typography.labelSize,
            fontWeight: '600',
            flex: 1,
          }}
        >
          {spec.label}
          {spec.required ? ' *' : ''}
        </Text>
        <Text
          testID={`vf-field-badge-${spec.id}`}
          style={{
            color: badgeColor,
            fontSize: theme.typography.captionSize,
            fontWeight: '600',
            marginLeft: theme.spacing.sm,
          }}
        >
          {badgeText}
        </Text>
      </View>

      {spec.description ? (
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.captionSize,
            marginBottom: theme.spacing.sm,
          }}
        >
          {spec.description}
        </Text>
      ) : null}

      <View style={{ marginTop: theme.spacing.xs }}>{control}</View>

      {errorMessages.map((msg, idx) => (
        <Text
          key={`${spec.id}-err-${String(idx)}`}
          accessibilityRole="alert"
          style={{
            color: theme.colors.error,
            fontSize: theme.typography.captionSize,
            marginTop: theme.spacing.xs,
          }}
        >
          ! {msg}
        </Text>
      ))}

      {isProposed || (!spec.required && field.value !== null) ? (
        <View style={[styles.actions, { marginTop: theme.spacing.sm }]}>
          {isProposed ? (
            <>
              <Pressable
                testID={`vf-accept-${spec.id}`}
                accessibilityRole="button"
                accessibilityLabel={`${strings.acceptProposal} ${spec.label}`}
                disabled={disabled}
                onPress={onConfirmProposal}
                style={[
                  styles.smallBtn,
                  {
                    backgroundColor: theme.colors.primary,
                    borderRadius: theme.radius.sm,
                    paddingHorizontal: theme.spacing.md,
                    marginRight: theme.spacing.sm,
                  },
                ]}
              >
                <Text
                  style={{
                    color: theme.colors.textOnPrimary,
                    fontSize: theme.typography.captionSize,
                    fontWeight: '600',
                  }}
                >
                  {strings.acceptProposal}
                </Text>
              </Pressable>
              <Pressable
                testID={`vf-reject-${spec.id}`}
                accessibilityRole="button"
                accessibilityLabel={`${strings.rejectProposal} ${spec.label}`}
                disabled={disabled}
                onPress={onRejectProposal}
                style={[
                  styles.smallBtn,
                  {
                    borderColor: theme.colors.error,
                    borderWidth: theme.borderWidth,
                    borderRadius: theme.radius.sm,
                    paddingHorizontal: theme.spacing.md,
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
                  {strings.rejectProposal}
                </Text>
              </Pressable>
            </>
          ) : null}
          {!spec.required && field.value !== null ? (
            <Pressable
              testID={`vf-clear-${spec.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${strings.clearField} ${spec.label}`}
              disabled={disabled}
              onPress={onClearField}
              style={[styles.smallBtn, { paddingHorizontal: theme.spacing.sm }]}
            >
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.captionSize,
                }}
              >
                {strings.clearField}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  smallBtn: {
    minHeight: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
