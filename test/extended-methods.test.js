import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { v, ERROR_CODES } from '../dist/esm/index.js';

describe('Extended NumberSchema dynamic methods', () => {
  it('validates negative, nonnegative, nonpositive, zero, nonZero, gt, gte, lt, lte, between/range', () => {
    assert.equal(v.number().negative().safeParse(-5).success, true);
    assert.equal(v.number().negative().safeParse(0).success, false);

    assert.equal(v.number().nonnegative().safeParse(0).success, true);
    assert.equal(v.number().nonnegative().safeParse(5).success, true);
    assert.equal(v.number().nonnegative().safeParse(-0.1).success, false);

    assert.equal(v.number().nonpositive().safeParse(0).success, true);
    assert.equal(v.number().nonpositive().safeParse(-10).success, true);
    assert.equal(v.number().nonpositive().safeParse(0.1).success, false);

    assert.equal(v.number().zero().safeParse(0).success, true);
    assert.equal(v.number().zero().safeParse(1).success, false);

    assert.equal(v.number().nonZero().safeParse(-1).success, true);
    assert.equal(v.number().nonZero().safeParse(0).success, false);

    assert.equal(v.number().gt(10).safeParse(10.1).success, true);
    assert.equal(v.number().gt(10).safeParse(10).success, false);
    assert.equal(v.number().gte(10).safeParse(10).success, true);

    assert.equal(v.number().lt(10).safeParse(9.9).success, true);
    assert.equal(v.number().lt(10).safeParse(10).success, false);
    assert.equal(v.number().lte(10).safeParse(10).success, true);

    assert.equal(v.number().between(-10, 10).safeParse(-10).success, true);
    assert.equal(v.number().range(-10, 10).safeParse(10).success, true);
    assert.equal(v.number().between(-10, 10).safeParse(-11).success, false);
  });

  it('validates even, odd, float/decimal, safeInteger, maxDecimals, port, percentage, oneOf/notOneOf, coerce', () => {
    assert.equal(v.number().even().safeParse(4).success, true);
    assert.equal(v.number().even().safeParse(-2).success, true);
    assert.equal(v.number().even().safeParse(3).success, false);
    assert.equal(v.number().even().safeParse(2.5).success, false);

    assert.equal(v.number().odd().safeParse(3).success, true);
    assert.equal(v.number().odd().safeParse(-5).success, true);
    assert.equal(v.number().odd().safeParse(4).success, false);

    assert.equal(v.number().float().safeParse(3.14).success, true);
    assert.equal(v.number().decimal().safeParse(-0.5).success, true);
    assert.equal(v.number().float().safeParse(5).success, false);

    assert.equal(v.number().safeInteger().safeParse(9007199254740991).success, true);
    assert.equal(v.number().safeInteger().safeParse(9007199254740992).success, false);

    assert.equal(v.number().maxDecimals(2).safeParse(12.34).success, true);
    assert.equal(v.number().maxDecimals(2).safeParse(12).success, true);
    assert.equal(v.number().maxDecimals(2).safeParse(12.345).success, false);
    assert.equal(v.number().maxDecimals(5).safeParse(1e-5).success, true);
    assert.equal(v.number().maxDecimals(4).safeParse(1e-5).success, false);

    assert.equal(v.number().port().safeParse(8080).success, true);
    assert.equal(v.number().port().safeParse(0).success, false);
    assert.equal(v.number().port().safeParse(70000).success, false);

    assert.equal(v.number().percentage().safeParse(0).success, true);
    assert.equal(v.number().percentage().safeParse(99.5).success, true);
    assert.equal(v.number().percentage().safeParse(101).success, false);

    assert.equal(v.number().oneOf([1, 5, 10]).safeParse(5).success, true);
    assert.equal(v.number().oneOf([1, 5, 10]).safeParse(2).success, false);
    assert.equal(v.number().notOneOf([0, -1]).safeParse(2).success, true);
    assert.equal(v.number().notOneOf([0, -1]).safeParse(-1).success, false);

    // Coerce numeric strings cleanly (for HTML inputs)
    assert.deepEqual(v.number().coerce().negative().safeParse(' -42.5 '), {
      success: true,
      data: -42.5,
    });
    assert.equal(v.number({ coerce: true }).safeParse('').success, false);
    assert.equal(v.number().coerce().safeParse('abc').success, false);
    assert.equal(v.number().coerce().safeParse(true).success, false);
  });
});

describe('Extended StringSchema character & format methods', () => {
  it('validates character exclusion & strict character set methods', () => {
    assert.equal(v.string().onlyUppercase().safeParse('HELLO123').success, true);
    assert.equal(v.string().onlyUppercase().safeParse('Hello').success, false);

    assert.equal(v.string().onlyLowercase().safeParse('hello123').success, true);
    assert.equal(v.string().onlyLowercase().safeParse('Hello').success, false);

    assert.equal(v.string().onlySpecialChars().safeParse('!@#$').success, true);
    assert.equal(v.string().onlySpecialChars().safeParse('!@#a').success, false);

    assert.equal(v.string().noSpecialChars().safeParse('Phani123').success, true);
    assert.equal(v.string().noSpecialChars().safeParse('Phani@123').success, false);

    assert.equal(v.string().noNumbers().safeParse('Phani Kumar').success, true);
    assert.equal(v.string().noDigits().safeParse('Phani1').success, false);

    assert.equal(v.string().noSpaces().safeParse('phani_dev').success, true);
    assert.equal(v.string().noSpaces().safeParse('phani dev').success, false);

    assert.equal(v.string().noAlphabets().safeParse('12345-678').success, true);
    assert.equal(v.string().noAlphabets().safeParse('123a').success, false);

    assert.equal(v.string().numeric().safeParse('-123.45').success, true);
    assert.equal(v.string().numeric({ allowNegative: false }).safeParse('-123').success, false);

    assert.equal(v.string().nonempty().safeParse('a').success, true);
    assert.equal(v.string().nonempty().safeParse('').success, false);
  });

  it('validates format, pattern, list, wordCount, and case transform methods', () => {
    assert.equal(v.string().username().safeParse('phani_dev').success, true);
    assert.equal(v.string().username().safeParse('1invalid').success, false);

    assert.equal(v.string().password().safeParse('Strong@123').success, true);
    assert.equal(v.string().password().safeParse('weak').success, false);

    assert.equal(v.string().ascii().safeParse('Hello! 123').success, true);
    assert.equal(v.string().ascii().safeParse('Hello 😊').success, false);

    assert.equal(v.string().hex().safeParse('deadBEEF09').success, true);
    assert.equal(v.string().hex().safeParse('xyz').success, false);

    assert.equal(v.string().hexColor().safeParse('#fff').success, true);
    assert.equal(v.string().hexColor().safeParse('#1A2b3C').success, true);
    assert.equal(v.string().hexColor().safeParse('123456').success, false);

    assert.equal(v.string().slug().safeParse('my-blog-post-2026').success, true);
    assert.equal(v.string().slug().safeParse('My Blog Post!').success, false);

    assert.equal(v.string().json().safeParse('{"ok":true}').success, true);
    assert.equal(v.string().json().safeParse('{bad json').success, false);

    assert.equal(v.string().base64().safeParse('SGVsbG8=').success, true);
    assert.equal(v.string().base64().safeParse('not base64!').success, false);

    assert.equal(v.string().ip('v4').safeParse('192.168.1.1').success, true);
    assert.equal(v.string().ip('v4').safeParse('999.1.1.1').success, false);
    assert.equal(v.string().ip('v6').safeParse('2001:db8::1').success, true);
    assert.equal(v.string().ip('v6').safeParse('::1').success, true);
    assert.equal(v.string().ip().safeParse('127.0.0.1').success, true);

    assert.equal(v.string().creditCard().safeParse('4532 0151 1283 0366').success, true);
    assert.equal(v.string().creditCard().safeParse('4532 0151 1283 0367').success, false);

    assert.equal(v.string().excludes('spam').safeParse('hello world').success, true);
    assert.equal(v.string().excludes('spam').safeParse('this is spam').success, false);

    assert.equal(v.string().notRegex(/\d/).safeParse('abc').success, true);
    assert.equal(v.string().notRegex(/\d/).safeParse('abc1').success, false);

    assert.equal(v.string().oneOf(['INR', 'USD']).safeParse('INR').success, true);
    assert.equal(v.string().notOneOf(['admin', 'root']).safeParse('admin').success, false);

    assert.equal(v.string().wordCount(2, 4).safeParse('one two three').success, true);
    assert.equal(v.string().wordCount(2, 4).safeParse('one').success, false);
    assert.equal(v.string().wordCount(2, 4).safeParse('a b c d e').success, false);

    assert.deepEqual(v.string().trim().toLowerCase().email().safeParse('  PHANI@GMAIL.COM  '), {
      success: true,
      data: 'phani@gmail.com',
    });
    assert.deepEqual(v.string().trim().toUpperCase().safeParse('  abcde1234f  '), {
      success: true,
      data: 'ABCDE1234F',
    });
  });
});

describe('Extended Boolean, Date, Array, Object & Combinator Schemas', () => {
  it('validates BooleanSchema isTrue, isFalse, and coerce', () => {
    assert.equal(v.boolean().isTrue('Must accept terms').safeParse(true).success, true);
    assert.equal(v.boolean().isTrue('Must accept terms').safeParse(false).success, false);
    assert.equal(v.boolean().isFalse().safeParse(false).success, true);
    assert.deepEqual(v.boolean().coerce().safeParse('true'), { success: true, data: true });
    assert.deepEqual(v.boolean().coerce().safeParse('0'), { success: true, data: false });
    assert.equal(v.boolean().coerce().safeParse('maybe').success, false);
  });

  it('validates DateSchema past, future, between, minAge, maxAge', () => {
    const pastDate = new Date('2000-01-01T00:00:00.000Z');
    const futureDate = new Date('2099-01-01T00:00:00.000Z');
    const recentBirth = new Date('2020-01-01T00:00:00.000Z');

    assert.equal(v.date().past().safeParse(pastDate).success, true);
    assert.equal(v.date().past().safeParse(futureDate).success, false);
    assert.equal(v.date().future().safeParse(futureDate).success, true);
    assert.equal(v.date().future().safeParse(pastDate).success, false);

    assert.equal(
      v.date().between('1999-01-01', '2001-01-01').safeParse(pastDate).success,
      true
    );
    assert.equal(v.date().minAge(18).safeParse(pastDate).success, true);
    assert.equal(v.date().minAge(18).safeParse(recentBirth).success, false);
    assert.equal(v.date().maxAge(10).safeParse(recentBirth).success, true);
    assert.equal(v.date().maxAge(10).safeParse(pastDate).success, false);
  });

  it('validates ArraySchema includes, excludes, every, some', () => {
    assert.equal(v.array(v.string()).includes('JS').safeParse(['JS', 'React']).success, true);
    assert.equal(v.array(v.string()).includes('Go').safeParse(['JS', 'React']).success, false);
    assert.equal(v.array(v.string()).excludes('PHP').safeParse(['JS', 'React']).success, true);
    assert.equal(v.array(v.string()).excludes('JS').safeParse(['JS', 'React']).success, false);
    assert.equal(v.array(v.number()).every((n) => n % 2 === 0).safeParse([2, 4, 6]).success, true);
    assert.equal(v.array(v.number()).every((n) => n % 2 === 0).safeParse([2, 3]).success, false);
    assert.equal(v.array(v.number()).some((n) => n > 10).safeParse([1, 2, 15]).success, true);
    assert.equal(v.array(v.number()).some((n) => n > 10).safeParse([1, 2, 3]).success, false);
  });

  it('validates ObjectSchema requiredKeys, merge, minKeys, maxKeys, nonempty', () => {
    const partialObj = v.object({
      a: v.string().optional(),
      b: v.number().optional(),
    });
    const allReq = partialObj.requiredKeys();
    assert.equal(allReq.safeParse({}).success, false);
    assert.equal(allReq.safeParse({ a: 'hi', b: 1 }).success, true);

    const merged = v.object({ a: v.string() }).merge(v.object({ b: v.number() }));
    assert.equal(merged.safeParse({ a: 'x', b: 2 }).success, true);

    const flexible = v.object({}).passthrough().nonempty().minKeys(2).maxKeys(3);
    assert.equal(flexible.safeParse({}).success, false);
    assert.equal(flexible.safeParse({ a: 1, b: 2 }).success, true);
    assert.equal(flexible.safeParse({ a: 1, b: 2, c: 3, d: 4 }).success, false);
  });

  it('validates UnionSchema, TupleSchema, and RecordSchema (sync & async)', async () => {
    // Union: Email or Phone
    const contactSchema = v.union([v.string().email(), v.string().phone()], 'Must be email or phone');
    assert.equal(contactSchema.safeParse('phani@gmail.com').success, true);
    assert.equal(contactSchema.safeParse('+91 9876543210').success, true);
    const badContact = contactSchema.safeParse('neither');
    assert.equal(badContact.success, false);
    assert.equal(badContact.errors[0].code, ERROR_CODES.INVALID_UNION);

    // Async union
    const asyncUnion = v.union([
      v.string().custom(async (val) => val === 'magic'),
      v.number().positive(),
    ]);
    assert.equal((await asyncUnion.safeParseAsync('magic')).success, true);
    assert.equal((await asyncUnion.safeParseAsync(42)).success, true);
    assert.equal((await asyncUnion.safeParseAsync(-5)).success, false);

    // Tuple: [latitude, longitude]
    const coords = v.tuple([v.number().between(-90, 90), v.number().between(-180, 180)]);
    assert.deepEqual(coords.safeParse([17.385, 78.4867]), {
      success: true,
      data: [17.385, 78.4867],
    });
    assert.equal(coords.safeParse([100, 78]).success, false);
    assert.equal(coords.safeParse([17]).success, false);

    // Record: dynamic map of scores
    const scoresSchema = v.record(v.string().alphabets(), v.number().percentage());
    assert.equal(scoresSchema.safeParse({ math: 95, science: 88 }).success, true);
    const badScores = scoresSchema.safeParse({ math123: 150 });
    assert.equal(badScores.success, false);
    assert.equal(badScores.errors.length, 2);
  });
});
