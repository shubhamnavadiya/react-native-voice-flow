import type { Scalar } from '../contracts.js';
import type { SessionEvent } from '../session/session.machine.js';

export type FormAction =
  | {
      readonly type: 'field/set';
      readonly fieldId: string;
      readonly value: Scalar | undefined;
      readonly timestamp?: number;
    }
  | {
      readonly type: 'field/clear';
      readonly fieldId: string;
      readonly timestamp?: number;
    }
  | {
      readonly type: 'field/confirm';
      readonly fieldId: string;
      readonly timestamp?: number;
    }
  | {
      readonly type: 'proposal/apply';
      readonly proposal: unknown;
      readonly timestamp?: number;
    }
  | {
      readonly type: 'proposal/reject';
      readonly fieldId: string;
      readonly timestamp?: number;
    }
  | {
      readonly type: 'review/request';
      readonly timestamp?: number;
    }
  | {
      readonly type: 'review/confirm';
      readonly timestamp?: number;
    }
  | {
      readonly type: 'submission/prepare';
      readonly idempotencyKey: string;
      readonly timestamp?: number;
    }
  | {
      readonly type: 'session/transition';
      readonly event: SessionEvent;
      readonly timestamp?: number;
    }
  | {
      readonly type: 'session/reset';
      readonly sessionId?: string;
      readonly timestamp?: number;
    }
  | {
      readonly type: 'session/dispose';
      readonly timestamp?: number;
    };
