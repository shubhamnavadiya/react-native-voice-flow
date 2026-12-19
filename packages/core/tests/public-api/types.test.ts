import { describe, expectTypeOf, it } from 'vitest';
import {
  defineSchema,
  type FormSnapshot,
  type InferFieldId,
  type InferFormValues,
  type PreparedSubmission,
} from '@shubhamnavadiya/voice-flow-core';

describe('public API TypeScript inference', () => {
  it('infers static field IDs, value types, and readonly boundaries from @shubhamnavadiya/voice-flow-core', () => {
    const _compiled = defineSchema({
      id: 'typed-demo',
      version: 1,
      fields: [
        { id: 'fullName', kind: 'string', label: 'Full name', required: true },
        { id: 'age', kind: 'integer', label: 'Age', required: true, min: 18 },
        { id: 'newsletter', kind: 'boolean', label: 'Newsletter' },
        { id: 'role', kind: 'enum', label: 'Role', required: true, options: ['dev', 'pm'] },
      ],
    });

    type SchemaType = typeof _compiled.schema;
    type Ids = InferFieldId<SchemaType>;
    type Values = InferFormValues<SchemaType>;

    expectTypeOf<Ids>().toEqualTypeOf<'fullName' | 'age' | 'newsletter' | 'role'>();
    expectTypeOf<Values['fullName']>().toEqualTypeOf<string>();
    expectTypeOf<Values['age']>().toEqualTypeOf<number>();
    expectTypeOf<Values['newsletter']>().toEqualTypeOf<boolean | null>();
    expectTypeOf<Values['role']>().toEqualTypeOf<'dev' | 'pm'>();

    expectTypeOf<FormSnapshot['fields']>().toEqualTypeOf<
      readonly FormSnapshot['fields'][number][]
    >();
    expectTypeOf<PreparedSubmission['values']>().toEqualTypeOf<
      Readonly<Record<string, string | number | boolean | null>>
    >();
  });
});
