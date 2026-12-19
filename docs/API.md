# Public API Reference — `@shubhamnavadiya/voice-flow-core` (Phase 1)

> Status: **`core-engine-ready`** (`0.1.0-beta.1`, `@shubhamnavadiya/voice-flow-core`, beta prerelease).
> `@shubhamnavadiya/voice-flow-adapter-mock` and `@shubhamnavadiya/react-native-voice-flow` remain `foundation-only` (scheduled for Phases 2 and 3).

## Error Strategy

All expected runtime failures (invalid dynamic schemas, validation errors, stale/invalid proposals, illegal transitions, incomplete review, blocked submission, disposed/cancelled session) return a typed discriminated union:

```ts
type Result<T, E> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };
```

The single intentional fail-fast exception helper is `defineSchema(input)`, which throws `SchemaError` for invalid static developer-authored schemas. Use `parseSchema(input)` for untrusted or dynamic JSON schemas to receive `Result<CompiledSchema, SchemaError>`.

Error subclasses (all extend `VoiceFlowError`): `SdkError`, `SchemaError`, `ValidationError`, `StateTransitionError`, `ProposalError`, `ReviewError`, `SubmissionError`, `LifecycleError`.

## Schema Engine

- `defineSchema<const TSchema extends FormSchema>(schema, options?)`: Compiles and freezes a static schema with compile-time field ID and value inference. Throws `SchemaError` on invalid configuration.
- `parseSchema(input, options?)`: Validates untrusted JSON schemas via safety checks + strict Zod schema. Returns `Result<CompiledSchema, SchemaError>`.
- Type helpers: `InferFieldId<TSchema>`, `InferFieldValue<TSpec>`, `InferFormValues<TSchema>`, `CompiledSchema`, `CompiledFieldSpec`.

## Validation Engine

- `validateFieldValue(spec, value, optionSet?, options?)`: Runs built-in checks + optional trusted host `ValidatorRegistry`.
- `createValidatorRegistry()` / `ValidatorRegistry`: Per-instance synchronous validator registry (`registerFieldValidator`, `registerKindValidator`).
- Built-in helpers: `isValueEmpty`, `isValidEmailFormat`, `validateAndNormalizePhone`, `isValidIsoCalendarDate`, `isLeapYear`, `daysInMonth`.

## Form Engine & Reducer

- `createFormEngine(options)`: Creates an isolated engine instance with zero global state or network calls.
  - `getSnapshot(): FormSnapshot`
  - `subscribe(listener): () => void` (idempotent unsubscribe)
  - `setField(fieldId, value): Result<FormSnapshot, SdkError>`
  - `clearField(fieldId): Result<FormSnapshot, SdkError>`
  - `confirmField(fieldId): Result<FormSnapshot, SdkError>`
  - `applyProposal(proposal): Result<FormSnapshot, SdkError>`
  - `rejectProposal(fieldId): Result<FormSnapshot, SdkError>`
  - `transitionSession(event): Result<FormSnapshot, SdkError>`
  - `getMissingFields(): readonly string[]`
  - `getValidationErrors(): readonly FieldError[]`
  - `requestReview(): Result<ReviewSnapshot, SdkError>`
  - `confirmReview(): Result<FormSnapshot, SdkError>`
  - `prepareSubmission(customIdempotencyKey?): Result<PreparedSubmission, SdkError>`
  - `reset(nextSessionId?): Result<FormSnapshot, SdkError>`
  - `dispose(): void` (idempotent)
- Pure reducer: `reduceFormState(state, action, context)`, `createInitialFormState(schema, sessionId, generation?, validationOptions?)`.
- Selectors: `buildFormSnapshot`, `selectOrderedFields`, `selectRequiredFieldCount`, `selectMissingFields`, `selectCompletedRequiredFields`, `selectInvalidFields`, `selectPendingProposals`, `selectConfirmedFields`, `selectValidationErrors`, `selectProgress`, `selectCanRequestReview`, `selectCanConfirmReview`, `selectCanPrepareSubmission`.

## Session State Machine & Proposals

- `canTransitionSession(current, event)`, `transitionSession(current, event)`, `isSessionTerminal(state)`.
- `validateProposalEnvelope(input, context)`: Strict untrusted proposal envelope validator (`ProposalEnvelope`, `ProposalFieldChange`, `ProposalPolicy`).

## Limits & Ports

- `CORE_LIMITS`, `DEFAULT_CORE_LIMITS`, `resolveLimits(overrides?)`, `FORBIDDEN_KEYS`, `isForbiddenKey`.
- `ClockPort`, `IdGeneratorPort`, `createSequentialIdGenerator(namespace?)`.

## Events

`CoreEvent` union: `form.initialized`, `field.updated`, `field.cleared`, `field.validated`, `proposal.accepted`, `proposal.rejected`, `review.requested`, `review.confirmed`, `review.invalidated`, `submission.prepared`, `session.changed`, `session.reset`, `session.ended`, `error`.

## Phase 2 Additions — Provider Abstraction & Conversation Controller

### From `@shubhamnavadiya/voice-flow-core`

- **Provider Errors:** `PROVIDER_ERROR_CODES`, `ProviderSdkError`, `isRetryableProviderError`, `normalizeUnknownProviderError`
- **Capabilities:** `normalizeCapabilities`, `assertCapability`, `ExtendedProviderCapabilities`
- **Contracts & Ports:** `ConversationVoiceProvider`, `ConversationProviderSession`, `ProviderSessionContext`, `ProviderVisibleField`, `ProviderContextUpdatePayload`, `createManualAbortController`, `SchedulerPort`, `RandomPort`, `RetryPolicy`, `TimeoutPolicy`
- **Normalized Events:** `NormalizedProviderEvent`, `validateProviderEvent`
- **Context Projection:** `projectProviderContext`, `projectContextUpdate`
- **Scheduling & Routing:** `DEFAULT_RETRY_POLICY`, `DEFAULT_TIMEOUT_POLICY`, `createDefaultScheduler`, `resolveRetryPolicy`, `resolveTimeoutPolicy`, `computeRetryDelayMs`, `waitWithAbort`, `runWithTimeout`, `routeProviderEvent`
- **Conversation Controller:** `createConversationController`, `ConversationController`, `ConversationSnapshot`, `ConversationControllerOptions`

### From `@shubhamnavadiya/voice-flow-adapter-mock`

- `ADAPTER_MOCK_INFO` (`status: 'mock-ready'`, `isSimulated: true`, `supportsSpeechRecognition: false`)
- `ADAPTER_MOCK_CAPABILITIES`
- `createMockProvider(config?)`, `createMockSession(config, sharedState)`
- `defineMockScenario`, `parseMockScenario`, `normalizeMockInput`, `MOCK_SCENARIO_LIMITS`, `materializeMockEvent`
- Built-in scenarios: `REGISTRATION_SCENARIO`, `FITNESS_ONBOARDING_SCENARIO`, `FIELD_SERVICE_SCENARIO`, `SENSITIVE_FIELD_SCENARIO`, `PROVIDER_FAILURE_SCENARIO`, `REVISION_CONFLICT_SCENARIO`, `CANCELLATION_SCENARIO`

## Phase 0 Backwards-Compatible Contracts

All Phase 0 exports from `contracts.ts` (`VoiceProvider`, `ProviderSession`, `ProposedPatch`, `AbortSignalLike`, etc.), `CORE_PACKAGE_INFO`, `PACKAGE_METADATA_SCHEMA`, and `VoiceFlowError` remain exported unchanged in shape (with `CORE_PACKAGE_INFO.status === 'core-engine-ready'`).
