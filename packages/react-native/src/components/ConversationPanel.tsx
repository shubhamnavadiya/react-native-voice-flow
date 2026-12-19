import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type ViewStyle } from 'react-native';
import { translateErrorCode } from '../localization/strings.js';
import type { VoiceFormController } from '../types/sdk.types.js';
import { ErrorMessage } from './ErrorMessage.js';
import { StatusBanner } from './StatusBanner.js';
import { VoiceButton } from './VoiceButton.js';

export interface ConversationPanelProps {
  readonly controller: VoiceFormController;
  readonly suggestions?: readonly string[];
  readonly style?: ViewStyle;
  readonly testID?: string;
}

export function ConversationPanel({
  controller,
  suggestions = [],
  style,
  testID = 'vf-conversation-panel',
}: ConversationPanelProps) {
  const { snapshot, theme, strings } = controller;
  const [textDraft, setTextDraft] = useState('');
  const [userHistory, setUserHistory] = useState<readonly string[]>([]);

  const handleSend = (input: string) => {
    const trimmed = input.trim();
    if (trimmed.length === 0) return;
    setUserHistory((prev) => [...prev.slice(-19), trimmed]);
    setTextDraft('');
    void controller.sendText(trimmed);
  };

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: theme.borderWidth,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.md,
        },
        style,
      ]}
    >
      <StatusBanner
        sessionState={snapshot.sessionState}
        mode={snapshot.mode}
        isSimulated={snapshot.isSimulated}
        retryAttempt={snapshot.retryAttempt}
        theme={theme}
        strings={strings}
        style={{ marginBottom: theme.spacing.sm }}
      />

      {snapshot.lastError ? (
        <ErrorMessage
          message={translateErrorCode(strings, snapshot.lastError.providerCode)}
          theme={theme}
          strings={strings}
          onRetry={
            snapshot.lastError.recoverable
              ? () => {
                  void controller.start();
                }
              : undefined
          }
          onSwitchToManual={() => {
            void controller.switchToManual();
          }}
          style={{ marginBottom: theme.spacing.sm }}
        />
      ) : null}

      {snapshot.partialTranscript.length > 0 ? (
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontStyle: 'italic',
            fontSize: theme.typography.captionSize,
            marginBottom: theme.spacing.xs,
          }}
        >
          {snapshot.partialTranscript}
        </Text>
      ) : null}

      {userHistory.length > 0 || snapshot.messages.length > 0 ? (
        <View style={{ marginBottom: theme.spacing.sm }}>
          {userHistory.slice(-4).map((msg, idx) => (
            <Text
              key={`u-${String(idx)}`}
              style={{
                color: theme.colors.primary,
                fontSize: theme.typography.captionSize,
                marginBottom: theme.spacing.xs,
              }}
            >
              You: {msg}
            </Text>
          ))}
          {snapshot.messages.slice(-4).map((msg, idx) => (
            <Text
              key={`p-${String(idx)}`}
              style={{
                color: theme.colors.text,
                fontSize: theme.typography.captionSize,
                marginBottom: theme.spacing.xs,
              }}
            >
              Provider: {msg.text}
            </Text>
          ))}
        </View>
      ) : null}

      {suggestions.length > 0 ? (
        <View style={[styles.suggestions, { marginBottom: theme.spacing.sm }]}>
          {suggestions.map((suggestion, idx) => (
            <Pressable
              key={`sug-${String(idx)}`}
              testID={`${testID}-suggestion-${String(idx)}`}
              accessibilityRole="button"
              accessibilityLabel={`Use sample message: ${suggestion}`}
              disabled={!snapshot.connected}
              onPress={() => {
                handleSend(suggestion);
              }}
              style={[
                styles.chip,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderColor: theme.colors.border,
                  borderWidth: theme.borderWidth,
                  borderRadius: theme.radius.pill,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.xs,
                  marginRight: theme.spacing.sm,
                  marginBottom: theme.spacing.xs,
                  opacity: snapshot.connected ? 1 : 0.5,
                },
              ]}
            >
              <Text
                style={{
                  color: theme.colors.primary,
                  fontSize: theme.typography.captionSize,
                }}
              >
                {suggestion}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.inputRow}>
        <TextInput
          testID={`${testID}-input`}
          accessibilityLabel={strings.messagePlaceholder}
          editable={snapshot.connected}
          value={textDraft}
          onChangeText={setTextDraft}
          placeholder={strings.messagePlaceholder}
          placeholderTextColor={theme.colors.textSecondary}
          onSubmitEditing={() => {
            handleSend(textDraft);
          }}
          style={[
            styles.textInput,
            {
              color: theme.colors.text,
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.border,
              borderWidth: theme.borderWidth,
              borderRadius: theme.radius.md,
              fontSize: theme.typography.bodySize,
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.md,
              marginRight: theme.spacing.sm,
            },
          ]}
        />
        <Pressable
          testID={`${testID}-send`}
          accessibilityRole="button"
          accessibilityLabel={strings.sendMessage}
          disabled={!snapshot.connected || textDraft.trim().length === 0}
          onPress={() => {
            handleSend(textDraft);
          }}
          style={[
            styles.sendBtn,
            {
              backgroundColor:
                !snapshot.connected || textDraft.trim().length === 0
                  ? theme.colors.disabled
                  : theme.colors.primary,
              borderRadius: theme.radius.md,
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.md,
            },
          ]}
        >
          <Text
            style={{
              color:
                !snapshot.connected || textDraft.trim().length === 0
                  ? theme.colors.textSecondary
                  : theme.colors.textOnPrimary,
              fontSize: theme.typography.bodySize,
              fontWeight: '600',
            }}
          >
            {strings.sendMessage}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.controlsRow, { marginTop: theme.spacing.sm }]}>
        <VoiceButton
          sessionState={snapshot.sessionState}
          isSimulated={snapshot.isSimulated}
          supportsAudio={Boolean(snapshot.capabilities?.audio)}
          theme={theme}
          strings={strings}
          onStart={() => {
            void controller.start();
          }}
          onPause={() => {
            void controller.pause();
          }}
          onResume={() => {
            void controller.resume();
          }}
          onStop={() => {
            void controller.stop();
          }}
          style={{ flex: 1, marginRight: theme.spacing.sm }}
        />
        <Pressable
          testID={`${testID}-manual`}
          accessibilityRole="button"
          accessibilityLabel={strings.switchToManual}
          onPress={() => {
            void controller.switchToManual();
          }}
          style={[
            styles.manualBtn,
            {
              borderColor: theme.colors.border,
              borderWidth: theme.borderWidth,
              borderRadius: theme.radius.md,
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.md,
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
            {strings.switchToManual}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
  },
  sendBtn: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  manualBtn: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
