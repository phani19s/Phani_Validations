import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as esmExports from '../dist/esm/index.js';
import { v, ValidationError, ERROR_CODES } from '../dist/esm/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('Coercion consistency (v.coerce & .coerce())', () => {
  it('supports v.coerce.string(), number(), boolean(), and date() consistently', () => {
    assert.deepEqual(v.coerce.string().safeParse(123), { success: true, data: '123' });
    assert.deepEqual(v.coerce.string().safeParse(true), { success: true, data: 'true' });
    assert.deepEqual(v.coerce.string().trim().safeParse('  hi  '), { success: true, data: 'hi' });
    // Never coerces null/undefined or plain objects into "[object Object]"
    assert.equal(v.coerce.string().safeParse(null).success, false);
    assert.equal(v.coerce.string().safeParse(undefined).success, false);
    assert.equal(v.coerce.string().safeParse({}).success, false);
    assert.equal(v.coerce.string().safeParse([]).success, false);
    assert.deepEqual(v.coerce.string().optional().safeParse(undefined), {
      success: true,
      data: undefined,
    });
    assert.deepEqual(v.coerce.string().nullable().safeParse(null), { success: true, data: null });

    assert.deepEqual(v.coerce.number().positive().safeParse('42.5'), {
      success: true,
      data: 42.5,
    });
    assert.deepEqual(v.coerce.number().even().safeParse('10'), { success: true, data: 10 });
    assert.deepEqual(v.number().coerce().coerce().safeParse('7'), { success: true, data: 7 });

    assert.deepEqual(v.coerce.boolean().isTrue().safeParse('TRUE'), { success: true, data: true });
    assert.deepEqual(v.coerce.boolean().isFalse().safeParse(0), { success: true, data: false });

    const d = v.coerce.date().safeParse('2026-06-15T00:00:00.000Z');
    assert.equal(d.success, true);
    assert.ok(d.data instanceof Date);
  });

  it('reports required error (not invalid_type) for blank HTML input strings on coerced required fields', () => {
    const numReq = v.number().coerce().required('Age is required');
    const blankNum = numReq.safeParse('   ');
    assert.equal(blankNum.success, false);
    assert.equal(blankNum.errors[0].code, ERROR_CODES.REQUIRED);
    assert.equal(blankNum.errors[0].message, 'Age is required');

    const badNum = numReq.safeParse('abc');
    assert.equal(badNum.success, false);
    assert.equal(badNum.errors[0].code, ERROR_CODES.INVALID_TYPE);

    const dateReq = v.date().coerce().required('DOB is required');
    const blankDate = dateReq.safeParse('');
    assert.equal(blankDate.success, false);
    assert.equal(blankDate.errors[0].code, ERROR_CODES.REQUIRED);
    assert.equal(blankDate.errors[0].message, 'DOB is required');

    const boolReq = v.boolean().coerce().required('Choice is required');
    const blankBool = boolReq.safeParse('');
    assert.equal(blankBool.success, false);
    assert.equal(blankBool.errors[0].code, ERROR_CODES.REQUIRED);
    assert.equal(blankBool.errors[0].message, 'Choice is required');
  });

  it('validates the authSchema and numberSchema API examples cleanly', () => {
    const authSchema = v.object({
      email: v.string().required().email(),
      password: v
        .string()
        .required()
        .min(8)
        .uppercase()
        .lowercase()
        .number()
        .specialChar(),
    });

    const numberSchema = v.object({
      positive: v.number().coerce().positive(),
      even: v.number().coerce().even(),
    });

    assert.equal(
      authSchema.safeParse({ email: 'phani@gmail.com', password: 'Password@1' }).success,
      true
    );
    assert.deepEqual(numberSchema.parse({ positive: '12.5', even: '8' }), {
      positive: 12.5,
      even: 8,
    });
  });
});

describe('Required, optional, nullable, default, and schema reuse consistency', () => {
  it('handles optional + nullable + default combinations predictably', () => {
    const nullableDefault = v.string().nullable().default(null);
    assert.deepEqual(nullableDefault.safeParse(undefined), { success: true, data: null });
    assert.deepEqual(nullableDefault.safeParse(null), { success: true, data: null });
    assert.deepEqual(nullableDefault.safeParse('hello'), { success: true, data: 'hello' });

    const optDefault = v.string().optional().default('guest');
    assert.deepEqual(optDefault.safeParse(undefined), { success: true, data: 'guest' });

    const bothOptNull = v.number().optional().nullable();
    assert.deepEqual(bothOptNull.safeParse(undefined), { success: true, data: undefined });
    assert.deepEqual(bothOptNull.safeParse(null), { success: true, data: null });
    assert.deepEqual(bothOptNull.safeParse(5), { success: true, data: 5 });
  });

  it('never mutates reused base schemas across object, array, number, and string derivations', () => {
    const baseObj = v.object({
      a: v.string().required(),
      b: v.number().required(),
    });
    const partialObj = baseObj.partial();
    const extendedObj = baseObj.extend({ c: v.boolean() });
    const strictObj = baseObj.strict();
    const pickedObj = baseObj.pick(['a']);

    // Base object must still require a & b, strip unknown keys, and not require c
    assert.equal(baseObj.safeParse({}).success, false);
    assert.deepEqual(baseObj.parse({ a: 'ok', b: 1, extra: true }), { a: 'ok', b: 1 });
    assert.equal(partialObj.safeParse({}).success, true);
    assert.equal(extendedObj.safeParse({ a: 'ok', b: 1 }).success, false);
    assert.equal(strictObj.safeParse({ a: 'ok', b: 1, extra: true }).success, false);
    assert.deepEqual(pickedObj.parse({ a: 'ok' }), { a: 'ok' });

    const baseArr = v.array(v.number());
    const nonemptyArr = baseArr.nonempty();
    assert.equal(baseArr.safeParse([]).success, true);
    assert.equal(nonemptyArr.safeParse([]).success, false);
  });

  it('preserves transformed keys in RecordSchema', () => {
    const rec = v.record(v.string().trim().toLowerCase(), v.number().coerce().positive());
    assert.deepEqual(rec.parse({ '  Math ': '95' }), { math: 95 });
  });
});

describe('safeParse error object & flatten() ergonomics', () => {
  it('exposes lazy non-enumerable ValidationError on safeParse failure while keeping serialization clean', () => {
    const schema = v.object({
      user: v.object({
        email: v.string().email('Bad email'),
        age: v.number().min(18, 'Must be 18+'),
      }),
    });

    const result = schema.safeParse({ user: { email: 'nope', age: 12 } });
    assert.equal(result.success, false);
    assert.deepEqual(Object.keys(result), ['success', 'errors']);
    assert.ok(result.error instanceof ValidationError);
    assert.deepEqual(result.error.flatten().fieldErrors, {
      'user.email': ['Bad email'],
      'user.age': ['Must be 18+'],
    });
    assert.equal(result.error, result.error); // cached instance
  });
});

describe('Package exports & TypeScript declaration verification', () => {
  it('exports valid dual ESM/CJS entry points and matching TypeScript declarations', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));

    const expectedFiles = [
      pkg.main,
      pkg.module,
      pkg.types,
      pkg.exports['.'].import.default,
      pkg.exports['.'].import.types,
      pkg.exports['.'].require.default,
      pkg.exports['.'].require.types,
    ];

    for (const rel of expectedFiles) {
      const fullPath = path.join(rootDir, rel);
      assert.ok(fs.existsSync(fullPath), `Expected built export file to exist: ${rel}`);
    }

    const dts = fs.readFileSync(path.join(rootDir, 'dist', 'index.d.ts'), 'utf8');

    // Verify key TypeScript helpers and schema declarations exist
    for (const snippet of [
      'export type Infer<S>',
      'export type InferOutput<S>',
      'export type InferInput<S>',
      'readonly error: ValidationError;',
      'readonly coerce: {',
      'export declare const v:',
    ]) {
      assert.ok(dts.includes(snippet), `Missing TypeScript declaration: ${snippet}`);
    }

    // Verify every runtime export name (excluding default) is declared in dist/index.d.ts
    for (const exportName of Object.keys(esmExports)) {
      if (exportName === 'default') continue;
      const pattern = new RegExp(`export\\s+declare\\s+(?:function|const|class)\\s+${exportName}\\b`);
      assert.ok(
        pattern.test(dts),
        `Runtime export "${exportName}" is missing a matching declaration in dist/index.d.ts`
      );
    }
  });
});
