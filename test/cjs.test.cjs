const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const validator = require('../dist/cjs/index.js');

describe('CommonJS (require) compatibility', () => {
  it('supports destructured and namespace imports', () => {
    const {
      isEmail,
      validateEmail,
      isPassword,
      validatePassword,
      isNumber,
      isDigits,
      isAlphabets,
      isAlphanumeric,
      hasSpecialChars,
      isSpecialChars,
      validate,
    } = validator;

    assert.equal(isEmail('hello@world.com'), true);
    assert.equal(validateEmail('bad').valid, false);
    assert.equal(isPassword('Strong@123'), true);
    assert.equal(validatePassword('weak').valid, false);
    assert.equal(isNumber('-42.5'), true);
    assert.equal(isDigits('90210'), true);
    assert.equal(isAlphabets('Hello'), true);
    assert.equal(isAlphanumeric('Hello123'), true);
    assert.equal(hasSpecialChars('Pass!'), true);
    assert.equal(isSpecialChars('!@#'), true);

    const form = validate(
      { email: 'a@b.com' },
      { email: [{ validator: isEmail, message: 'Bad email' }] }
    );
    assert.equal(form.valid, true);
  });

  it('supports the dynamic v schema engine via CommonJS require()', async () => {
    const { v, ValidationError } = validator;

    const schema = v.object({
      username: v.string().required().min(3),
      email: v.string().required().email('Invalid email'),
      country: v.string().required(),
      pan: v
        .string()
        .optional()
        .when(
          (data) => data.country === 'India',
          (s) => s.required().custom((val) => /^[A-Z]{5}\d{4}[A-Z]$/.test(val), 'Invalid PAN')
        ),
    });

    const ok = schema.safeParse({
      username: 'Phani',
      email: 'phani@gmail.com',
      country: 'India',
      pan: 'ABCDE1234F',
    });
    assert.equal(ok.success, true);

    assert.throws(
      () => schema.parse({ username: 'a', email: 'bad', country: 'India', pan: 'bad' }),
      (err) => err instanceof ValidationError && err.errors.length === 3
    );

    const asyncSchema = v.string().custom(async (val) => val === 'ok', 'Must be ok');
    const asyncOk = await asyncSchema.safeParseAsync('ok');
    assert.equal(asyncOk.success, true);
  });

  it('matches ESM exports cleanly', async () => {
    const esm = await import('../dist/esm/index.js');
    const esmKeys = Object.keys(esm).sort();
    const cjsKeys = Object.keys(validator).sort();
    assert.deepEqual(cjsKeys, esmKeys);
  });
});
