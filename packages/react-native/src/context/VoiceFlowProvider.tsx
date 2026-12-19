import type { ReactNode } from 'react';
import { VoiceFlowContext } from './VoiceFlowContext.js';
import type { VoiceFormController } from '../types/sdk.types.js';

export interface VoiceFlowProviderProps {
  readonly value: VoiceFormController;
  readonly children: ReactNode;
}

export function VoiceFlowProvider({ value, children }: VoiceFlowProviderProps) {
  return <VoiceFlowContext.Provider value={value}>{children}</VoiceFlowContext.Provider>;
}
