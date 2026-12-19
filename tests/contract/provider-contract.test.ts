import {
  REGISTRATION_SCENARIO,
  createMockProvider,
} from '@shubhamnavadiya/voice-flow-adapter-mock';
import { registerProviderContractSuite } from './provider-contract-suite.js';

registerProviderContractSuite({
  name: '@shubhamnavadiya/voice-flow-adapter-mock',
  createProvider: () => createMockProvider({ scenario: REGISTRATION_SCENARIO }),
  sampleTextInput: 'My name is Alex Example',
});
