export type Scalar = string | number | boolean | null;

export type FieldKind =
  'string' | 'email' | 'phone' | 'number' | 'integer' | 'boolean' | 'date' | 'enum';

export interface FieldSpec {
  readonly id: string;
  readonly kind: FieldKind;
  readonly label: string;
  readonly required?: boolean;
  readonly sensitive?: boolean;
  readonly defaultValue?: Scalar;
  readonly description?: string;
  readonly options?: readonly string[];
  readonly min?: number;
  readonly max?: number;
  readonly minLength?: number;
  readonly maxLength?: number;
}

export interface FormSchema {
  readonly id: string;
  readonly version: number;
  readonly fields: readonly FieldSpec[];
}

export type FieldStatus = 'empty' | 'proposed' | 'invalid' | 'confirmed';

export type FieldSource = 'manual' | 'provider' | 'default';

export interface FieldState {
  readonly value: Scalar;
  readonly status: FieldStatus;
  readonly source?: FieldSource;
  readonly version: number;
  readonly errors: readonly string[];
}

export type SessionState =
  'idle' | 'starting' | 'active' | 'paused' | 'reconnecting' | 'ending' | 'ended' | 'error';

export type ReviewState = 'editing' | 'review' | 'confirmed' | 'submitting' | 'success' | 'failed';

export interface FieldChange {
  readonly fieldId: string;
  readonly value: Scalar;
}

export interface ProposedPatch {
  readonly schemaId: string;
  readonly schemaVersion: number;
  readonly sessionId: string;
  readonly eventId: string;
  readonly baseRevision: number;
  readonly changes: readonly FieldChange[];
}

export type ProviderEvent =
  | { readonly type: 'proposal'; readonly patch: ProposedPatch }
  | { readonly type: 'partialTranscript'; readonly text: string; readonly sessionId: string }
  | { readonly type: 'finalTranscript'; readonly text: string; readonly sessionId: string }
  | {
      readonly type: 'status';
      readonly state: 'ready' | 'disconnected';
      readonly sessionId: string;
    }
  | {
      readonly type: 'error';
      readonly code: string;
      readonly recoverable: boolean;
      readonly sessionId: string;
    };

export interface ProviderCapabilities {
  readonly text: boolean;
  readonly audio: boolean;
  readonly partialTranscript: boolean;
}

export interface ProviderConnectContext {
  readonly sessionId: string;
  readonly schema: FormSchema;
  readonly locale: string;
}

export interface ProviderContextUpdate {
  readonly revision: number;
  readonly values: Readonly<Record<string, Scalar>>;
}

/**
 * Minimal portable AbortSignal contract so pure TypeScript core does not
 * depend on DOM or Node.js type libraries. Standard AbortController signals
 * in Node.js, React Native, Expo, and browsers satisfy this interface.
 */
export interface AbortSignalLike {
  readonly aborted: boolean;
  readonly reason?: unknown;
  addEventListener(
    type: 'abort',
    listener: () => void,
    options?: { readonly once?: boolean },
  ): void;
  removeEventListener(type: 'abort', listener: () => void): void;
}

export interface ProviderSession {
  subscribe(listener: (event: ProviderEvent) => void): () => void;
  connect(ctx: ProviderConnectContext, signal: AbortSignalLike): Promise<void>;
  sendText?(text: string, revision: number, signal: AbortSignalLike): Promise<void>;
  updateContext?(context: ProviderContextUpdate, signal: AbortSignalLike): Promise<void>;
  startAudio?(signal: AbortSignalLike): Promise<void>;
  stopAudio?(): Promise<void>;
  dispose(): Promise<void>;
}

export interface VoiceProvider {
  readonly id: string;
  readonly capabilities: ProviderCapabilities;
  createSession(): ProviderSession;
}

export interface Submission {
  readonly schemaId: string;
  readonly schemaVersion: number;
  readonly sessionId: string;
  readonly revision: number;
  readonly idempotencyKey: string;
  readonly values: Readonly<Record<string, Scalar>>;
}
