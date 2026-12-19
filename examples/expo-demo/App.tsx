import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  CANCELLATION_SCENARIO,
  PROVIDER_FAILURE_SCENARIO,
  REVISION_CONFLICT_SCENARIO,
  createMockProvider,
} from '@shubhamnavadiya/voice-flow-adapter-mock';
import { PROVIDER_ERROR_CODES } from '@shubhamnavadiya/voice-flow-core';
import {
  ConversationPanel,
  ErrorMessage,
  FormActions,
  ProgressIndicator,
  REACT_NATIVE_PACKAGE_INFO,
  ReviewSummary,
  StatusBanner,
  VoiceFlowProvider,
  VoiceForm,
  defaultDarkTheme,
  defaultLightTheme,
  hindiExampleStrings,
  useVoiceForm,
} from '@shubhamnavadiya/react-native-voice-flow';
import { DEMO_USE_CASES, type DemoUseCaseId } from './src/demo-configs';

type DemoScreen = 'home' | 'session' | 'editor' | 'review' | 'result' | 'playground' | 'settings';
type ThemePreference = 'system' | 'light' | 'dark';
type LocaleChoice = 'en-US' | 'hi-IN';

export default function App() {
  const systemScheme = useColorScheme();
  const [screen, setScreen] = useState<DemoScreen>('home');
  const [selectedUseCaseId, setSelectedUseCaseId] = useState<DemoUseCaseId>('registration');
  const [themePref, setThemePref] = useState<ThemePreference>('system');
  const [localeChoice, setLocaleChoice] = useState<LocaleChoice>('en-US');
  const [playgroundMode, setPlaygroundMode] = useState<
    'normal' | 'retry-exhausted' | 'stale' | 'failure' | 'cancel'
  >('normal');
  const [sessionEpoch, setSessionEpoch] = useState(0);
  const [playgroundNote, setPlaygroundNote] = useState('');

  const useCase = useMemo(
    () => DEMO_USE_CASES.find((u) => u.id === selectedUseCaseId) ?? DEMO_USE_CASES[0],
    [selectedUseCaseId],
  );

  const resolvedTheme =
    themePref === 'system'
      ? systemScheme === 'dark'
        ? defaultDarkTheme
        : defaultLightTheme
      : themePref === 'dark'
        ? defaultDarkTheme
        : defaultLightTheme;

  const mockProvider = useMemo(() => {
    if (playgroundMode === 'retry-exhausted') {
      return createMockProvider({
        scenario: useCase.scenario,
        connectFailures: Array.from({ length: 5 }, () => ({
          code: PROVIDER_ERROR_CODES.PROVIDER_UNAVAILABLE,
          message: 'Simulated transient failure',
          recoverable: true,
        })),
      });
    }
    if (playgroundMode === 'stale') {
      return createMockProvider({ scenario: REVISION_CONFLICT_SCENARIO });
    }
    if (playgroundMode === 'failure') {
      return createMockProvider({ scenario: PROVIDER_FAILURE_SCENARIO });
    }
    if (playgroundMode === 'cancel') {
      return createMockProvider({ scenario: CANCELLATION_SCENARIO });
    }
    return createMockProvider({ scenario: useCase.scenario });
  }, [useCase.scenario, playgroundMode, sessionEpoch]);

  const voiceForm = useVoiceForm({
    schema: useCase.schema,
    provider: mockProvider,
    configKey: `${useCase.id}-${playgroundMode}-${String(sessionEpoch)}`,
    locale: localeChoice,
    ...(localeChoice === 'hi-IN' ? { strings: hindiExampleStrings } : {}),
    theme: resolvedTheme,
    onSubmit: async (submission) => {
      // Strictly local demonstration handler — NO backend request is sent.
      await new Promise<void>((resolve) => {
        setTimeout(() => {
          resolve();
        }, 120);
      });
      setScreen('result');
      return { ok: true, value: { demoOnly: true, id: submission.idempotencyKey } };
    },
  });

  const navItems: readonly { readonly id: DemoScreen; readonly label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'session', label: 'Session' },
    { id: 'editor', label: 'Form' },
    { id: 'review', label: 'Review' },
    { id: 'playground', label: 'Playground' },
    { id: 'settings', label: 'Settings' },
  ];

  const resetDemo = async (
    nextUseCaseId?: DemoUseCaseId,
    nextPlayground?: typeof playgroundMode,
  ) => {
    await voiceForm.reset();
    if (nextUseCaseId) setSelectedUseCaseId(nextUseCaseId);
    if (nextPlayground) setPlaygroundMode(nextPlayground);
    setSessionEpoch((e) => e + 1);
  };

  return (
    <VoiceFlowProvider value={voiceForm}>
      {/* Uses View with top inset padding to avoid deprecated RN SafeAreaView without adding an extra dependency; production apps should prefer react-native-safe-area-context. */}
      <View
        style={[
          styles.safe,
          {
            backgroundColor: resolvedTheme.colors.background,
            paddingTop: Platform.OS === 'android' ? 28 : 44,
          },
        ]}
      >
        <StatusBar style={resolvedTheme.mode === 'dark' ? 'light' : 'dark'} />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Compact Top Bar */}
          <View
            style={[
              styles.topBar,
              {
                backgroundColor: resolvedTheme.colors.surface,
                borderBottomColor: resolvedTheme.colors.border,
              },
            ]}
          >
            <Text style={[styles.brand, { color: resolvedTheme.colors.text }]}>
              React Native Voice Flow
            </Text>
            <Text style={{ color: resolvedTheme.colors.primary, fontSize: 12, fontWeight: '600' }}>
              MOCK DEMO · NO REAL VOICE
            </Text>
          </View>

          {/* Compact Nav Strip */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={[
              styles.navStrip,
              {
                backgroundColor: resolvedTheme.colors.surface,
                borderBottomColor: resolvedTheme.colors.border,
              },
            ]}
            contentContainerStyle={styles.navContent}
          >
            {navItems.map((item) => {
              const active = screen === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    if (item.id === 'review') {
                      voiceForm.requestReview();
                    }
                    setScreen(item.id);
                  }}
                  style={[
                    styles.navChip,
                    {
                      backgroundColor: active ? resolvedTheme.colors.primarySoft : 'transparent',
                      borderRadius: resolvedTheme.radius.pill,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active
                        ? resolvedTheme.colors.primary
                        : resolvedTheme.colors.textSecondary,
                      fontWeight: active ? '700' : '500',
                      fontSize: 13,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Main Scrollable Screen Body */}
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
          >
            {screen === 'home' ? (
              <View>
                <Text style={[styles.h1, { color: resolvedTheme.colors.text }]}>
                  Conversational forms with explicit human review
                </Text>
                <Text style={[styles.subtitle, { color: resolvedTheme.colors.textSecondary }]}>
                  Interactive SDK demo powered by the real core engine, conversation controller, and
                  zero-network mock adapter. No microphone permissions or API keys required.
                </Text>

                <StatusBanner
                  sessionState={voiceForm.snapshot.sessionState}
                  mode={voiceForm.snapshot.mode}
                  isSimulated={true}
                  theme={resolvedTheme}
                  strings={voiceForm.strings}
                  style={{ marginBottom: 16 }}
                />

                {DEMO_USE_CASES.map((item) => {
                  const selected = item.id === selectedUseCaseId;
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      onPress={() => {
                        void resetDemo(item.id, 'normal');
                      }}
                      style={[
                        styles.card,
                        {
                          backgroundColor: resolvedTheme.colors.surface,
                          borderColor: selected
                            ? resolvedTheme.colors.primary
                            : resolvedTheme.colors.border,
                          borderWidth: selected ? 2 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: resolvedTheme.colors.text,
                          fontSize: 16,
                          fontWeight: '700',
                        }}
                      >
                        {selected ? '● ' : '○ '}
                        {item.title}
                      </Text>
                      <Text
                        style={{
                          color: resolvedTheme.colors.textSecondary,
                          fontSize: 13,
                          marginTop: 4,
                        }}
                      >
                        {item.subtitle}
                      </Text>
                    </Pressable>
                  );
                })}

                <FormActions
                  theme={resolvedTheme}
                  strings={voiceForm.strings}
                  primaryLabel="Try demo"
                  onPrimaryPress={() => {
                    setScreen('session');
                  }}
                />
              </View>
            ) : null}

            {screen === 'session' ? (
              <View>
                <Text style={[styles.h2, { color: resolvedTheme.colors.text }]}>
                  {useCase.title} — Simulated Session
                </Text>
                <ProgressIndicator
                  progress={voiceForm.snapshot.form.progress}
                  pendingCount={voiceForm.pendingProposalFieldIds.length}
                  invalidCount={voiceForm.invalidFieldIds.length}
                  theme={resolvedTheme}
                  strings={voiceForm.strings}
                  style={{ marginBottom: 12 }}
                />
                <ConversationPanel
                  controller={voiceForm}
                  suggestions={useCase.suggestions}
                  style={{ marginBottom: 16 }}
                />
                <FormActions
                  theme={resolvedTheme}
                  strings={voiceForm.strings}
                  primaryLabel="Open manual form editor"
                  secondaryLabel="Review"
                  onPrimaryPress={() => {
                    setScreen('editor');
                  }}
                  onSecondaryPress={() => {
                    voiceForm.requestReview();
                    setScreen('review');
                  }}
                />
              </View>
            ) : null}

            {screen === 'editor' ? (
              <View>
                <Text style={[styles.h2, { color: resolvedTheme.colors.text }]}>
                  {useCase.title} — Manual Form Editor
                </Text>
                <VoiceForm
                  controller={voiceForm}
                  onRequestReview={() => {
                    setScreen('review');
                  }}
                />
              </View>
            ) : null}

            {screen === 'review' ? (
              <ReviewSummary
                controller={voiceForm}
                allowSensitiveReveal={true}
                onEditField={() => {
                  setScreen('editor');
                }}
              />
            ) : null}

            {screen === 'result' ? (
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: resolvedTheme.colors.surface,
                    borderColor: resolvedTheme.colors.success,
                    borderWidth: 2,
                  },
                ]}
              >
                <Text
                  style={{ color: resolvedTheme.colors.success, fontSize: 20, fontWeight: '700' }}
                >
                  ✓ Local Demo Submission Complete
                </Text>
                <Text style={{ color: resolvedTheme.colors.textSecondary, marginTop: 8 }}>
                  No data was sent to an external server. This handler runs strictly in memory to
                  demonstrate explicit host submission and idempotency keys.
                </Text>
                {voiceForm.lastSubmission ? (
                  <Text
                    style={{
                      color: resolvedTheme.colors.text,
                      fontSize: 13,
                      marginTop: 12,
                      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
                    }}
                  >
                    Revision: {voiceForm.lastSubmission.revision}
                    {'\n'}Key: {voiceForm.lastSubmission.idempotencyKey}
                  </Text>
                ) : null}
                <View style={{ marginTop: 16 }}>
                  <FormActions
                    theme={resolvedTheme}
                    strings={voiceForm.strings}
                    primaryLabel="Start another demo"
                    secondaryLabel="Home"
                    onPrimaryPress={() => {
                      void resetDemo(selectedUseCaseId, 'normal').then(() => {
                        setScreen('session');
                      });
                    }}
                    onSecondaryPress={() => {
                      void resetDemo(selectedUseCaseId, 'normal').then(() => {
                        setScreen('home');
                      });
                    }}
                  />
                </View>
              </View>
            ) : null}

            {screen === 'playground' ? (
              <View>
                <Text style={[styles.h2, { color: resolvedTheme.colors.text }]}>
                  Developer Playground
                </Text>
                <Text style={[styles.subtitle, { color: resolvedTheme.colors.textSecondary }]}>
                  Trigger deterministic SDK failure, retry exhaustion, stale proposal, and
                  cancellation scenarios using the real mock adapter.
                </Text>
                {playgroundNote.length > 0 ? (
                  <ErrorMessage
                    message={playgroundNote}
                    theme={resolvedTheme}
                    onDismiss={() => {
                      setPlaygroundNote('');
                    }}
                    style={{ marginBottom: 12 }}
                  />
                ) : null}
                <View style={styles.playgroundButtons}>
                  {(
                    [
                      ['retry-exhausted', 'Simulate retry exhaustion'],
                      ['stale', 'Simulate stale proposal conflict'],
                      ['failure', 'Simulate disconnect / auth error'],
                      ['cancel', 'Simulate delayed cancellation'],
                      ['normal', 'Restore normal mock scenario'],
                    ] as const
                  ).map(([modeKey, label]) => (
                    <Pressable
                      key={modeKey}
                      accessibilityRole="button"
                      onPress={() => {
                        void resetDemo(selectedUseCaseId, modeKey).then(() => {
                          setPlaygroundNote(`Loaded playground mode: ${label}`);
                          setScreen('session');
                        });
                      }}
                      style={[
                        styles.card,
                        {
                          backgroundColor: resolvedTheme.colors.surface,
                          borderColor:
                            playgroundMode === modeKey
                              ? resolvedTheme.colors.primary
                              : resolvedTheme.colors.border,
                        },
                      ]}
                    >
                      <Text style={{ color: resolvedTheme.colors.text, fontWeight: '600' }}>
                        {label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {screen === 'settings' ? (
              <View>
                <Text style={[styles.h2, { color: resolvedTheme.colors.text }]}>Demo Settings</Text>

                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: resolvedTheme.colors.surface,
                      borderColor: resolvedTheme.colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.label, { color: resolvedTheme.colors.text }]}>Theme</Text>
                  <View style={styles.row}>
                    {(['system', 'light', 'dark'] as const).map((pref) => (
                      <Pressable
                        key={pref}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: themePref === pref }}
                        onPress={() => {
                          setThemePref(pref);
                        }}
                        style={[
                          styles.pillBtn,
                          {
                            backgroundColor:
                              themePref === pref
                                ? resolvedTheme.colors.primarySoft
                                : resolvedTheme.colors.background,
                            borderColor:
                              themePref === pref
                                ? resolvedTheme.colors.primary
                                : resolvedTheme.colors.border,
                          },
                        ]}
                      >
                        <Text style={{ color: resolvedTheme.colors.text }}>{pref}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: resolvedTheme.colors.surface,
                      borderColor: resolvedTheme.colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.label, { color: resolvedTheme.colors.text }]}>
                    UI Locale (Translation Only — Not Speech Language)
                  </Text>
                  <View style={styles.row}>
                    {(['en-US', 'hi-IN'] as const).map((loc) => (
                      <Pressable
                        key={loc}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: localeChoice === loc }}
                        onPress={() => {
                          setLocaleChoice(loc);
                        }}
                        style={[
                          styles.pillBtn,
                          {
                            backgroundColor:
                              localeChoice === loc
                                ? resolvedTheme.colors.primarySoft
                                : resolvedTheme.colors.background,
                            borderColor:
                              localeChoice === loc
                                ? resolvedTheme.colors.primary
                                : resolvedTheme.colors.border,
                          },
                        ]}
                      >
                        <Text style={{ color: resolvedTheme.colors.text }}>{loc}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: resolvedTheme.colors.surface,
                      borderColor: resolvedTheme.colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.label, { color: resolvedTheme.colors.text }]}>
                    SDK & Compatibility Status
                  </Text>
                  <Text style={{ color: resolvedTheme.colors.textSecondary, fontSize: 13 }}>
                    {REACT_NATIVE_PACKAGE_INFO.name}@{REACT_NATIVE_PACKAGE_INFO.version} (
                    {REACT_NATIVE_PACKAGE_INFO.status}){'\n'}Target Expo:{' '}
                    {REACT_NATIVE_PACKAGE_INFO.targetCompatibility.expoSdk}
                    {'\n'}Target RN: {REACT_NATIVE_PACKAGE_INFO.targetCompatibility.reactNative}
                    {'\n'}Target React: {REACT_NATIVE_PACKAGE_INFO.targetCompatibility.react}
                    {'\n'}New Architecture:{' '}
                    {REACT_NATIVE_PACKAGE_INFO.targetCompatibility.newArchitecture}
                    {'\n'}Physical device tested: {String(REACT_NATIVE_PACKAGE_INFO.testedOnDevice)}
                    {'\n'}Live voice providers: Not implemented (roadmap Phase 5–6)
                  </Text>
                </View>

                <FormActions
                  theme={resolvedTheme}
                  strings={voiceForm.strings}
                  primaryLabel="Reset current demo session"
                  onPrimaryPress={() => {
                    void resetDemo(selectedUseCaseId, 'normal');
                  }}
                />
              </View>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </VoiceFlowProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  topBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  brand: { fontSize: 18, fontWeight: '700' },
  navStrip: { borderBottomWidth: 1, maxHeight: 48 },
  navContent: { paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center' },
  navChip: { paddingHorizontal: 12, paddingVertical: 6, marginRight: 6 },
  body: { padding: 16, paddingBottom: 40 },
  h1: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  h2: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  subtitle: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  card: { padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  pillBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
    minHeight: 38,
    justifyContent: 'center',
  },
  playgroundButtons: { width: '100%' },
});
