import type { SessionState } from '../contracts.js';
import type { CoreErrorCode } from '../errors/error.codes.js';
import type { CoreReviewState } from '../review/review.types.js';

export type CoreEvent =
  | {
      readonly type: 'form.initialized';
      readonly schemaId: string;
      readonly schemaVersion: number;
      readonly sessionId: string;
      readonly generation: number;
    }
  | {
      readonly type: 'field.updated';
      readonly fieldId: string;
      readonly source: 'manual' | 'provider' | 'default';
      readonly revision: number;
    }
  | {
      readonly type: 'field.cleared';
      readonly fieldId: string;
      readonly revision: number;
    }
  | {
      readonly type: 'field.validated';
      readonly fieldId: string;
      readonly valid: boolean;
      readonly errorCodes: readonly CoreErrorCode[];
    }
  | {
      readonly type: 'proposal.accepted';
      readonly eventId: string;
      readonly fieldIds: readonly string[];
      readonly revision: number;
    }
  | {
      readonly type: 'proposal.rejected';
      readonly fieldId: string;
      readonly revision: number;
    }
  | {
      readonly type: 'review.requested';
      readonly revision: number;
      readonly reviewState: CoreReviewState;
    }
  | {
      readonly type: 'review.confirmed';
      readonly revision: number;
    }
  | {
      readonly type: 'review.invalidated';
      readonly previousRevision: number;
      readonly revision: number;
    }
  | {
      readonly type: 'submission.prepared';
      readonly revision: number;
      readonly idempotencyKey: string;
    }
  | {
      readonly type: 'session.changed';
      readonly from: SessionState;
      readonly to: SessionState;
      readonly generation: number;
    }
  | {
      readonly type: 'session.reset';
      readonly sessionId: string;
      readonly generation: number;
    }
  | {
      readonly type: 'session.ended';
      readonly sessionId: string;
      readonly generation: number;
    }
  | {
      readonly type: 'error';
      readonly code: CoreErrorCode;
      readonly fieldId?: string;
      readonly recoverable: boolean;
    };

export type CoreEventType = CoreEvent['type'];

export type CoreEventListener<TEvent extends CoreEvent = CoreEvent> = (event: TEvent) => void;
