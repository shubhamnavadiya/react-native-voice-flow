import { REGISTRATION_SCENARIO, createMockProvider } from '@voiceflow-rn/adapter-mock';
import { registerProviderContractSuite } from './provider-contract-suite.js';

registerProviderContractSuite({
  name: '@voiceflow-rn/adapter-mock',
  createProvider: () => createMockProvider({ scenario: REGISTRATION_SCENARIO }),
  sampleTextInput: 'My name is Alex Example',
});
