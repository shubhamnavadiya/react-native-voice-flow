import type { FieldKind, FieldSpec, FormSchema, Scalar } from '../contracts.js';

export type { FieldKind, FieldSpec, FormSchema, Scalar };

/**
 * Maps a static FieldSpec to its inferred runtime value type.
 * Dynamic schemas typed as plain `FormSchema` fall back safely to `Scalar`.
 */
export type InferFieldValue<TSpec extends FieldSpec> = TSpec['kind'] extends 'boolean'
  ? boolean | null
  : TSpec['kind'] extends 'number' | 'integer'
    ? number | null
    : TSpec['kind'] extends 'enum'
      ? TSpec['options'] extends readonly (infer TOption extends string)[]
        ? TOption | null
        : string | null
      : string | null;

export type InferFieldId<TSchema extends FormSchema> = TSchema['fields'][number]['id'];

export type InferFormValues<TSchema extends FormSchema> = {
  readonly [TField in TSchema['fields'][number] as TField['id']]: TField['required'] extends true
    ? Exclude<InferFieldValue<TField>, null>
    : InferFieldValue<TField>;
};

export interface CompiledFieldSpec extends FieldSpec {
  readonly optionSet?: ReadonlySet<string>;
}

export interface CompiledSchema<TSchema extends FormSchema = FormSchema> {
  readonly id: TSchema['id'];
  readonly version: TSchema['version'];
  readonly schema: TSchema;
  readonly fieldOrder: readonly InferFieldId<TSchema>[];
  readonly fieldsById: ReadonlyMap<string, CompiledFieldSpec>;
  readonly requiredFieldIds: readonly string[];
  readonly sensitiveFieldIds: ReadonlySet<string>;
}
