import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { VoiceFormController } from '../types/sdk.types.js';
import { ErrorMessage } from './ErrorMessage.js';
import { FormActions } from './FormActions.js';

export interface ReviewSummaryProps {
  readonly controller: VoiceFormController;
  readonly allowSensitiveReveal?: boolean;
  readonly onEditField?: (fieldId: string) => void;
  readonly style?: ViewStyle;
  readonly testID?: string;
}

export function ReviewSummary({
  controller,
  allowSensitiveReveal = false,
  onEditField,
  style,
  testID = 'vf-review-summary',
}: ReviewSummaryProps) {
  const { schema, snapshot, theme, strings } = controller;
  const [revealedIds, setRevealedIds] = useState<ReadonlySet<string>>(new Set());

  const toggleReveal = (fieldId: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(fieldId)) {
        next.delete(fieldId);
      } else {
        next.add(fieldId);
      }
      return next;
    });
  };

  return (
    <View testID={testID} style={[styles.container, style]}>
      <Text
        accessibilityRole="header"
        style={{
          color: theme.colors.text,
          fontSize: theme.typography.titleSize,
          fontWeight: '700',
          marginBottom: theme.spacing.md,
        }}
      >
        {strings.reviewTitle}
      </Text>

      {controller.hasInvalidDrafts ? (
        <ErrorMessage
          message={strings.draftInvalidNotice}
          theme={theme}
          testID={`${testID}-draft-error`}
          style={{ marginBottom: theme.spacing.md }}
        />
      ) : null}

      {controller.submissionError ? (
        <ErrorMessage
          message={controller.submissionError}
          theme={theme}
          strings={strings}
          testID={`${testID}-submit-error`}
          style={{ marginBottom: theme.spacing.md }}
        />
      ) : null}

      {snapshot.form.fields.map((field) => {
        const spec = schema.fieldsById.get(field.id);
        if (!spec) return null;
        const isSensitive = Boolean(spec.sensitive);
        const isRevealed = revealedIds.has(field.id);
        const draft = controller.drafts[field.id];

        let valueDisplay: string;
        if (draft?.invalid) {
          valueDisplay = `${draft.rawText} (${strings.invalidBadge})`;
        } else if (field.value === null) {
          valueDisplay = spec.required ? strings.missingBadge : '—';
        } else if (isSensitive && !isRevealed) {
          valueDisplay = strings.sensitiveMasked;
        } else if (typeof field.value === 'boolean') {
          valueDisplay = field.value ? strings.booleanTrue : strings.booleanFalse;
        } else {
          valueDisplay = String(field.value);
        }

        return (
          <View
            key={field.id}
            testID={`${testID}-row-${field.id}`}
            style={[
              styles.row,
              {
                backgroundColor: theme.colors.surface,
                borderColor:
                  field.status === 'invalid' || draft?.invalid
                    ? theme.colors.error
                    : field.status === 'proposed'
                      ? theme.colors.warning
                      : theme.colors.border,
                borderWidth: theme.borderWidth,
                borderRadius: theme.radius.md,
                padding: theme.spacing.md,
                marginBottom: theme.spacing.sm,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.captionSize,
                }}
              >
                {spec.label}
              </Text>
              <Text
                style={{
                  color:
                    field.status === 'invalid' || draft?.invalid
                      ? theme.colors.error
                      : theme.colors.text,
                  fontSize: theme.typography.bodySize,
                  fontWeight: '600',
                  marginTop: theme.spacing.xs,
                }}
              >
                {valueDisplay}
              </Text>
            </View>
            <View style={styles.rowActions}>
              {isSensitive && allowSensitiveReveal && field.value !== null ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isRevealed ? strings.hideSensitive : strings.revealSensitive}
                  onPress={() => {
                    toggleReveal(field.id);
                  }}
                  style={[styles.linkBtn, { marginRight: theme.spacing.sm }]}
                >
                  <Text
                    style={{
                      color: theme.colors.primary,
                      fontSize: theme.typography.captionSize,
                    }}
                  >
                    {isRevealed ? strings.hideSensitive : strings.revealSensitive}
                  </Text>
                </Pressable>
              ) : null}
              {onEditField ? (
                <Pressable
                  testID={`${testID}-edit-${field.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${strings.editField} ${spec.label}`}
                  onPress={() => {
                    onEditField(field.id);
                  }}
                  style={styles.linkBtn}
                >
                  <Text
                    style={{
                      color: theme.colors.primary,
                      fontSize: theme.typography.captionSize,
                      fontWeight: '600',
                    }}
                  >
                    {strings.editField}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })}

      <View style={{ marginTop: theme.spacing.md }}>
        {snapshot.form.reviewState !== 'confirmed' ? (
          <FormActions
            theme={theme}
            strings={strings}
            primaryLabel={strings.confirmReview}
            primaryDisabled={!controller.canConfirmReview}
            primaryTestID={`${testID}-confirm`}
            onPrimaryPress={() => {
              controller.confirmReview();
            }}
          />
        ) : (
          <FormActions
            theme={theme}
            strings={strings}
            primaryLabel={
              controller.submissionPhase === 'submitting' ? strings.submitting : strings.submitForm
            }
            primaryDisabled={!controller.canSubmit}
            primaryBusy={controller.submissionPhase === 'submitting'}
            primaryTestID={`${testID}-submit`}
            onPrimaryPress={() => {
              void controller.submit();
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkBtn: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
});
