export {
  ADAPTER_MOCK_CAPABILITIES,
  ADAPTER_MOCK_INFO,
  createMockProvider,
  type AdapterMockInfo,
} from './mock.provider.js';

export {
  createMockSession,
  type MockConnectFailure,
  type MockProviderConfig,
} from './mock.session.js';

export {
  MOCK_SCENARIO_LIMITS,
  defineMockScenario,
  normalizeMockInput,
  parseMockScenario,
  type MockProposalChange,
  type MockScenario,
  type MockScenarioEvent,
  type MockScenarioStep,
} from './mock.scenario.js';

export { materializeMockEvent, type MaterializeContext } from './mock.events.js';

export {
  CANCELLATION_SCENARIO,
  FIELD_SERVICE_SCENARIO,
  FITNESS_ONBOARDING_SCENARIO,
  PROVIDER_FAILURE_SCENARIO,
  REGISTRATION_SCENARIO,
  REVISION_CONFLICT_SCENARIO,
  SENSITIVE_FIELD_SCENARIO,
} from './scenarios/index.js';
