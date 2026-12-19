import type { ProviderCapabilities } from '../contracts.js';
import { err, ok, type Result } from '../errors/sdk-error.js';
import { PROVIDER_ERROR_CODES, ProviderSdkError } from './provider.errors.js';

export interface ExtendedProviderCapabilities extends ProviderCapabilities {
  readonly finalTranscript: boolean;
  readonly structuredProposals: boolean;
  readonly contextUpdates: boolean;
}

export type ProviderCapabilityKey = keyof ExtendedProviderCapabilities;

export function normalizeCapabilities(
  capabilities: Partial<ExtendedProviderCapabilities> & ProviderCapabilities,
): ExtendedProviderCapabilities {
  return Object.freeze({
    text: capabilities.text,
    audio: capabilities.audio,
    partialTranscript: capabilities.partialTranscript,
    finalTranscript: capabilities.finalTranscript ?? false,
    structuredProposals: capabilities.structuredProposals ?? true,
    contextUpdates: capabilities.contextUpdates ?? false,
  });
}

export function assertCapability(
  providerId: string,
  capabilities: ExtendedProviderCapabilities,
  capability: ProviderCapabilityKey,
  operation: string,
): Result<true, ProviderSdkError> {
  if (!capabilities[capability]) {
    return err(
      new ProviderSdkError(
        PROVIDER_ERROR_CODES.UNSUPPORTED_CAPABILITY,
        `Provider '${providerId}' does not support capability '${capability}'.`,
        {
          recoverable: false,
          operation,
          meta: { providerId, capability },
        },
      ),
    );
  }
  return ok(true);
}
