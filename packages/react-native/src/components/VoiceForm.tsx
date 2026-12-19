import { View, type ViewStyle } from 'react-native';
import type { VoiceFormController } from '../types/sdk.types.js';
import { ErrorMessage } from './ErrorMessage.js';
import { FieldEditor, type CustomFieldRenderer } from './FieldEditor.js';
import { FormActions } from './FormActions.js';
import { ProgressIndicator } from './ProgressIndicator.js';

export interface VoiceFormProps {
  readonly controller: VoiceFormController;
  readonly showProgress?: boolean;
  readonly disabled?: boolean;
  readonly header?: React.ReactElement;
  readonly footer?: React.ReactElement;
  readonly renderField?: CustomFieldRenderer;
  readonly onRequestReview?: () => void;
  readonly style?: ViewStyle;
  readonly testID?: string;
}

/**
 * Schema-driven reusable form renderer bound to a VoiceFormController.
 * Never starts a provider session automatically on render.
 */
export function VoiceForm({
  controller,
  showProgress = true,
  disabled = false,
  header,
  footer,
  renderField,
  onRequestReview,
  style,
  testID = 'vf-form',
}: VoiceFormProps) {
  const { schema, snapshot, theme, strings } = controller;

  return (
    <View testID={testID} style={[{ width: '100%' }, style]}>
      {header}

      {showProgress ? (
        <ProgressIndicator
          progress={snapshot.form.progress}
          pendingCount={controller.pendingProposalFieldIds.length}
          invalidCount={controller.invalidFieldIds.length}
          theme={theme}
          strings={strings}
          style={{ marginBottom: theme.spacing.md }}
        />
      ) : null}

      {controller.hasInvalidDrafts ? (
        <ErrorMessage
          message={strings.draftInvalidNotice}
          theme={theme}
          testID={`${testID}-draft-warning`}
          style={{ marginBottom: theme.spacing.md }}
        />
      ) : null}

      {snapshot.form.fields.map((field) => {
        const spec = schema.fieldsById.get(field.id);
        if (!spec) return null;
        return (
          <FieldEditor
            key={field.id}
            spec={spec}
            field={field}
            draft={controller.drafts[field.id]}
            theme={theme}
            strings={strings}
            disabled={disabled || controller.submissionPhase === 'submitting'}
            renderCustomField={renderField}
            onChangeValue={(value) => {
              controller.setField(field.id, value);
            }}
            onSetDraft={(rawText, invalid, errorCode) => {
              controller.setDraft(field.id, rawText, invalid, errorCode);
            }}
            onClearDraft={() => {
              controller.clearDraft(field.id);
            }}
            onConfirmProposal={() => {
              controller.confirmField(field.id);
            }}
            onRejectProposal={() => {
              controller.rejectProposal(field.id);
            }}
            onClearField={() => {
              controller.clearField(field.id);
            }}
          />
        );
      })}

      {onRequestReview ? (
        <FormActions
          theme={theme}
          strings={strings}
          primaryLabel={strings.requestReview}
          primaryDisabled={disabled || controller.hasInvalidDrafts}
          primaryTestID={`${testID}-review-button`}
          onPrimaryPress={() => {
            const res = controller.requestReview();
            if (res.ok) {
              onRequestReview();
            }
          }}
        />
      ) : null}

      {footer}
    </View>
  );
}
