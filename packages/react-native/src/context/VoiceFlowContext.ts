import { createContext } from 'react';
import type { VoiceFormController } from '../types/sdk.types.js';

export const VoiceFlowContext = createContext<VoiceFormController | null>(null);
