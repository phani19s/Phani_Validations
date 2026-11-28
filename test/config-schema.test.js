import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { v, fromConfig, SchemaConfigError, ERROR_CODES } from '../dist/esm/index.js';

describe('Reusable chainable methods & generic config-driven schemas (v.fromConfig)', () => {
  it('supports reusable chainable number methods directly', () => {
    const schema = v
      .number()
      .coerce()
      .minValue(3)
      .maxValue(100)
      .isDecimal(true)
      .minDecimalValue(2)
      .maxDecimalValue(5)
      .isNegative(false);

    assert.deepEqual(schema.safeParse(10.25), { success: true, data: 10.25 });
    assert.deepEqual(schema.safeParse('10.20'), { success: true, data: 10.2 });
    assert.equal(schema.safeParse(2.55).success, false);
    assert.equal(schema.safeParse(100.01).success, false);
    assert.equal(schema.safeParse(5).success, false);
    assert.equal(schema.safeParse(5.1).success, false);
    assert.equal(schema.safeParse(5.123456).success, false);
    assert.equal(schema.safeParse(-5.25).success, false);

    // isDecimal(false) enforces integers
    const intOnly = v.number().isDecimal(false, 'Integers only');
    assert.equal(intOnly.safeParse(10).success, true);
    const decFail = intOnly.safeParse(10.5);
    assert.equal(decFail.success, false);
    assert.equal(decFail.errors[0].message, 'Integers only');

    // minDecimals / decimals helpers
    assert.equal(v.number().coerce().decimals(2).safeParse('9.90').success, true);
    assert.equal(v.number().coerce().decimals(2).safeParse('9.9').success, false);
    assert.equal(v.number().decimals(2, 5).safeParse(1.234).success, true);
  });

  it('builds schemas generically from a declarative config with object properties', () => {
    const formConfig = {
      quantity: {
        type: 'number',
        validation: {
          minValue: 3,
          maxValue: 100,
          isDecimal: true,
          minDecimalValue: 2,
          maxDecimalValue: 5,
          isNegative: false,
        },
      },
      email: {
        type: 'string',
        validation: {
          required: true,
          trim: true,
          email: true,
        },
      },
    };

    const formSchema = v.fromConfig({
      type: 'object',
      properties: formConfig,
    });

    assert.deepEqual(
      formSchema.parse({ quantity: '10.20', email: '  user@example.com  ' }),
      { quantity: 10.2, email: 'user@example.com' }
    );

    const bad = formSchema.safeParse({ quantity: '5.1', email: 'bad-email' });
    assert.equal(bad.success, false);
    assert.equal(bad.errors.find((e) => e.path === 'quantity').code, ERROR_CODES.TOO_FEW_DECIMALS);
    assert.equal(bad.errors.find((e) => e.path === 'email').code, ERROR_CODES.INVALID_EMAIL);

    // Trailing zeros exceeding maxDecimalValue are caught
    const tooMany = formSchema.safeParse({ quantity: '5.000000', email: 'user@example.com' });
    assert.equal(tooMany.success, false);
    assert.equal(tooMany.errors[0].code, ERROR_CODES.TOO_MANY_DECIMALS);
  });

  it('supports multi-argument array tuples, common modifiers, and array-first methods in config', () => {
    const schema = v.fromConfig({
      type: 'object',
      properties: {
        username: {
          type: 'string',
          validation: {
            required: [true, 'Username is required'],
            trim: true,
            minLength: [3, 'Too short'],
            maxLength: [15, 'Too long'],
            startsWith: ['u_', 'Must start with u_'],
          },
        },
        currency: {
          type: 'string',
          validation: {
            oneOf: [['INR', 'USD'], 'Unsupported currency'],
            default: 'INR',
          },
        },
        score: {
          type: 'number',
          validation: {
            coerce: false,
            between: [0, 100, 'Score must be 0-100'],
          },
        },
        note: {
          type: 'string',
          validation: {
            optional: true,
            nullable: true,
          },
        },
      },
    });

    assert.deepEqual(schema.parse({ username: '  u_alice  ', score: 85, note: null }), {
      username: 'u_alice',
      currency: 'INR',
      score: 85,
      note: null,
    });

    const fail = schema.safeParse({ username: 'ab', currency: 'EUR', score: '85' });
    assert.equal(fail.success, false);
    const byPath = fail.error.flatten().fieldErrors;
    assert.deepEqual(byPath.username, ['Too short', 'Must start with u_']);
    assert.deepEqual(byPath.currency, ['Unsupported currency']);
    assert.equal(fail.errors.find((e) => e.path === 'score').code, ERROR_CODES.INVALID_TYPE);
  });

  it('supports deeply nested objects, arrays of objects, union, tuple, record, and async custom rules', async () => {
    const taken = new Set(['admin', 'root']);

    const schema = v.fromConfig({
      type: 'object',
      properties: {
        account: {
          type: 'object',
          properties: {
            handle: {
              type: 'string',
              validation: {
                required: true,
                minLength: [3, 'Min 3 chars'],
                custom: [
                  async (val) => {
                    await new Promise((r) => setTimeout(r, 5));
                    return !taken.has(val.toLowerCase());
                  },
                  'Handle is already taken',
                ],
              },
            },
            contact: {
              type: 'union',
              schemas: [
                { type: 'string', validation: { email: true } },
                { type: 'string', validation: { phone: true } },
              ],
            },
          },
        },
        lines: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              sku: { type: 'string', validation: { required: true } },
              qty: { type: 'number', validation: { isDecimal: false, minValue: 1 } },
            },
          },
          validation: { nonempty: true },
        },
        coords: {
          type: 'tuple',
          items: [
            { type: 'number', validation: { between: [-90, 90] } },
            { type: 'number', validation: { between: [-180, 180] } },
          ],
        },
      },
    });

    const ok = await schema.safeParseAsync({
      account: { handle: 'phani', contact: '+91 9876543210' },
      lines: [{ sku: 'ITEM-1', qty: '3' }],
      coords: ['17.385', '78.4867'],
    });
    assert.equal(ok.success, true);
    assert.equal(ok.data.lines[0].qty, 3);
    assert.deepEqual(ok.data.coords, [17.385, 78.4867]);

    const bad = await schema.safeParseAsync({
      account: { handle: 'admin', contact: 'not-valid' },
      lines: [{ sku: '', qty: '2.5' }],
      coords: [200, 10],
    });
    assert.equal(bad.success, false);
    const paths = bad.errors.map((e) => e.path);
    assert.ok(paths.includes('account.handle'));
    assert.ok(paths.includes('account.contact'));
    assert.ok(paths.includes('lines.0.sku'));
    assert.ok(paths.includes('lines.0.qty'));
    assert.ok(paths.includes('coords.0'));
  });

  it('throws clear SchemaConfigError for unknown, incompatible, or unsafe rules and bad types', () => {
    // Incompatible rule (string rule on number schema)
    assert.throws(
      () =>
        fromConfig({
          type: 'number',
          validation: { email: true },
        }),
      (err) =>
        err instanceof SchemaConfigError &&
        err.rule === 'email' &&
        err.schemaType === 'number' &&
        /Incompatible validation rule "email"/.test(err.message) &&
        /string/.test(err.message)
    );

    // Incompatible rule (number rule on string schema)
    assert.throws(
      () =>
        v.fromConfig({
          type: 'string',
          validation: { minValue: 5 },
        }),
      (err) =>
        err instanceof SchemaConfigError &&
        err.rule === 'minValue' &&
        err.schemaType === 'string' &&
        /number/.test(err.message)
    );

    // Completely unknown rule
    assert.throws(
      () =>
        v.fromConfig({
          type: 'number',
          validation: { doesNotExist: 123 },
        }),
      (err) =>
        err instanceof SchemaConfigError &&
        err.rule === 'doesNotExist' &&
        /Unknown validation rule "doesNotExist"/.test(err.message)
    );

    // Nested error includes field path
    assert.throws(
      () =>
        v.fromConfig({
          type: 'object',
          properties: {
            profile: {
              type: 'object',
              properties: {
                age: { type: 'number', validation: { slug: true } },
              },
            },
          },
        }),
      (err) =>
        err instanceof SchemaConfigError &&
        err.path === 'profile.age' &&
        err.message.includes('profile.age')
    );

    // Internal/prototype methods are rejected cleanly
    assert.throws(
      () => v.fromConfig({ type: 'string', validation: { parse: 'x' } }),
      SchemaConfigError
    );
    assert.throws(
      () => v.fromConfig({ type: 'string', validation: { _clone: true } }),
      SchemaConfigError
    );

    // Unsupported schema type
    assert.throws(() => v.fromConfig({ type: 'unsupported_type' }), SchemaConfigError);
  });

  it('allows chaining additional rules onto generated schemas without mutating reused configs', () => {
    const base = v.fromConfig({
      type: 'number',
      validation: { minValue: 3, maxValue: 100, isDecimal: true, minDecimalValue: 2, maxDecimalValue: 5, isNegative: false },
    });
    const stepped = base.multipleOf(0.05, 'Must be in 0.05 increments');

    assert.equal(base.safeParse('10.23').success, true);
    assert.equal(stepped.safeParse('10.23').success, false);
    assert.equal(stepped.safeParse('10.25').success, true);
  });
});
