import type { FieldKind } from '../contracts.js';
import type { CustomValidator, ValidatorRegistryLike } from './validation.types.js';

/**
 * Per-instance registry for trusted, host-defined synchronous validators.
 * Contains no global state and rejects provider-originated executables by design.
 */
export class ValidatorRegistry implements ValidatorRegistryLike {
  private readonly byField = new Map<string, CustomValidator[]>();
  private readonly byKind = new Map<FieldKind, CustomValidator[]>();

  public registerFieldValidator(fieldId: string, validator: CustomValidator): this {
    const existing = this.byField.get(fieldId);
    if (existing) {
      existing.push(validator);
    } else {
      this.byField.set(fieldId, [validator]);
    }
    return this;
  }

  public registerKindValidator(kind: FieldKind, validator: CustomValidator): this {
    const existing = this.byKind.get(kind);
    if (existing) {
      existing.push(validator);
    } else {
      this.byKind.set(kind, [validator]);
    }
    return this;
  }

  public getFieldValidators(fieldId: string): readonly CustomValidator[] {
    return this.byField.get(fieldId) ?? [];
  }

  public getKindValidators(kind: FieldKind): readonly CustomValidator[] {
    return this.byKind.get(kind) ?? [];
  }
}

export function createValidatorRegistry(): ValidatorRegistry {
  return new ValidatorRegistry();
}
