import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import validation, {
  v,
  ValidationError,
  ERROR_CODES,
  isEmail,
  validatePassword,
} from '../dist/esm/index.js';

describe('Schema Engine — StringSchema', () => {
  it('validates type, required, optional, nullable, default, and trim', () => {
    const req = v.string().required('Name is mandatory');
    assert.equal(req.safeParse('Phani').success, true);
    assert.equal(req.safeParse('').success, false);
    assert.equal(req.safeParse('').errors[0].message, 'Name is mandatory');
    assert.equal(req.safeParse(undefined).success, false);
    assert.equal(req.safeParse(null).success, false);
    assert.equal(req.safeParse(123).errors[0].code, ERROR_CODES.INVALID_TYPE);

    const opt = v.string().optional();
    assert.deepEqual(opt.safeParse(undefined), { success: true, data: undefined });
    assert.equal(opt.safeParse(null).success, false);

    const nul = v.string().nullable();
    assert.deepEqual(nul.safeParse(null), { success: true, data: null });

    const withDefault = v.string().trim().default('  guest  ');
    assert.deepEqual(withDefault.safeParse(undefined), { success: true, data: 'guest' });

    const trimmedReq = v.string().trim().required('Cannot be blank');
    assert.equal(trimmedReq.safeParse('   ').success, false);
    assert.equal(trimmedReq.safeParse('   ').errors[0].message, 'Cannot be blank');
    assert.deepEqual(trimmedReq.safeParse('  hello  '), { success: true, data: 'hello' });
  });

  it('validates all built-in string rules', () => {
    assert.equal(v.string().min(3).safeParse('abc').success, true);
    assert.equal(v.string().min(3).safeParse('ab').success, false);

    assert.equal(v.string().max(5).safeParse('12345').success, true);
    assert.equal(v.string().max(5).safeParse('123456').success, false);

    assert.equal(v.string().length(4).safeParse('abcd').success, true);
    assert.equal(v.string().length(4).safeParse('abc').success, false);

    assert.equal(v.string().email().safeParse('phani@gmail.com').success, true);
    const badEmail = v.string().email('Please enter a valid email address').safeParse('not-email');
    assert.equal(badEmail.success, false);
    assert.equal(badEmail.errors[0].code, ERROR_CODES.INVALID_EMAIL);
    assert.equal(badEmail.errors[0].message, 'Please enter a valid email address');

    assert.equal(v.string().url().safeParse('https://example.com/docs').success, true);
    assert.equal(v.string().url().safeParse('not-a-url').success, false);

    assert.equal(v.string().regex(/^[A-Z]{3}-\d{3}$/).safeParse('ABC-123').success, true);
    assert.equal(v.string().regex(/^[A-Z]{3}-\d{3}$/).safeParse('abc-123').success, false);

    assert.equal(v.string().phone().safeParse('+1 (555) 123-4567').success, true);
    assert.equal(v.string().phone().safeParse('123').success, false);

    assert.equal(v.string().uppercase().safeParse('abcD').success, true);
    assert.equal(v.string().uppercase().safeParse('abcd').success, false);

    assert.equal(v.string().lowercase().safeParse('ABCd').success, true);
    assert.equal(v.string().lowercase().safeParse('ABCD').success, false);

    assert.equal(v.string().number().safeParse('pass1').success, true);
    assert.equal(v.string().number().safeParse('password').success, false);

    assert.equal(v.string().specialChar().safeParse('Pass@1').success, true);
    assert.equal(v.string().specialChar().safeParse('Pass123').success, false);

    assert.equal(v.string().alphanumeric().safeParse('User123').success, true);
    assert.equal(v.string().alphanumeric().safeParse('User_123').success, false);
    assert.equal(
      v.string().alphanumeric({ allowUnderscore: true }).safeParse('User_123').success,
      true
    );

    assert.equal(v.string().startsWith('IND_').safeParse('IND_001').success, true);
    assert.equal(v.string().startsWith('IND_').safeParse('USA_001').success, false);

    assert.equal(v.string().endsWith('.pdf').safeParse('resume.pdf').success, true);
    assert.equal(v.string().endsWith('.pdf').safeParse('resume.docx').success, false);

    assert.equal(v.string().includes('@company').safeParse('me@company.com').success, true);
    assert.equal(v.string().includes('@company').safeParse('me@other.com').success, false);

    assert.equal(v.string().alphabets().safeParse('Phani').success, true);
    assert.equal(v.string().digits().safeParse('90210').success, true);
    assert.equal(
      v.string().uuid(4).safeParse('550e8400-e29b-41d4-a716-446655440000').success,
      true
    );
  });

  it('collects multiple errors on a single chained string schema', () => {
    const passwordSchema = v
      .string()
      .required()
      .min(8, 'Too short')
      .uppercase('Need uppercase')
      .lowercase('Need lowercase')
      .number('Need number')
      .specialChar('Need special char');

    const fail = passwordSchema.safeParse('abc');
    assert.equal(fail.success, false);
    assert.equal(fail.errors.length, 4);
    assert.deepEqual(
      fail.errors.map((e) => e.message),
      ['Too short', 'Need uppercase', 'Need number', 'Need special char']
    );

    assert.equal(passwordSchema.safeParse('Strong@123').success, true);
  });

  it('preserves immutability when branching from a base schema', () => {
    const base = v.string().trim();
    const shortCode = base.min(2).max(4);
    const emailField = base.email();

    assert.equal(shortCode.safeParse('ABC').success, true);
    assert.equal(emailField.safeParse('phani@gmail.com').success, true);
    assert.equal(base.safeParse('anything at all').success, true);
  });
});

describe('Schema Engine — NumberSchema', () => {
  it('validates type and all built-in number rules', () => {
    assert.equal(v.number().safeParse(42).success, true);
    assert.equal(v.number().safeParse('42').success, false);
    assert.equal(v.number().safeParse(NaN).success, false);

    assert.equal(v.number().min(18).max(100).safeParse(25).success, true);
    assert.equal(v.number().min(18).safeParse(17).success, false);
    assert.equal(v.number().max(100).safeParse(101).success, false);

    assert.equal(v.number().positive().safeParse(1).success, true);
    assert.equal(v.number().positive().safeParse(0).success, false);
    assert.equal(v.number().positive().safeParse(-5).success, false);

    assert.equal(v.number().negative().safeParse(-1).success, true);
    assert.equal(v.number().negative().safeParse(0).success, false);

    assert.equal(v.number().integer().safeParse(10).success, true);
    assert.equal(v.number().integer().safeParse(10.5).success, false);

    assert.equal(v.number().finite().safeParse(999).success, true);
    assert.equal(v.number().finite().safeParse(Infinity).success, false);

    assert.equal(v.number().multipleOf(5).safeParse(15).success, true);
    assert.equal(v.number().multipleOf(5).safeParse(14).success, false);
    assert.equal(v.number().multipleOf(0.01).safeParse(0.03).success, true);
    assert.equal(v.number().multipleOf(0.1).safeParse(0.3).success, true);
    assert.equal(v.number().multipleOf(0.1).safeParse(0.35).success, false);
  });
});

describe('Schema Engine — Boolean, Date, Any, Enum, Literal', () => {
  it('validates boolean schemas', () => {
    assert.deepEqual(v.boolean().safeParse(true), { success: true, data: true });
    assert.deepEqual(v.boolean().safeParse(false), { success: true, data: false });
    assert.equal(v.boolean().safeParse('true').success, false);
  });

  it('validates date schemas including min, max, and coerce', () => {
    const now = new Date('2026-06-01T00:00:00.000Z');
    const min = new Date('2026-01-01T00:00:00.000Z');
    const max = new Date('2026-12-31T00:00:00.000Z');

    assert.equal(v.date().safeParse(now).success, true);
    assert.equal(v.date().safeParse(new Date('invalid')).success, false);
    assert.equal(v.date().safeParse('2026-06-01').success, false);
    assert.equal(v.date().min(min).max(max).safeParse(now).success, true);
    assert.equal(v.date().min(min).safeParse(new Date('2025-01-01')).success, false);
    assert.equal(v.date().max(max).safeParse(new Date('2027-01-01')).success, false);

    const coerced = v.date().coerce().safeParse('2026-06-01T00:00:00.000Z');
    assert.equal(coerced.success, true);
    assert.ok(coerced.data instanceof Date);
  });

  it('validates any schemas', () => {
    assert.equal(v.any().safeParse(undefined).success, true);
    assert.equal(v.any().safeParse(null).success, true);
    assert.equal(v.any().safeParse({ x: 1 }).success, true);
    assert.equal(v.any().required().safeParse(undefined).success, false);
    assert.equal(v.any().required().safeParse(null).success, false);
    assert.equal(v.any().required().safeParse(0).success, true);
  });

  it('validates enum and literal schemas', () => {
    const roleSchema = v.enum(['admin', 'user', 'guest']);
    assert.deepEqual(roleSchema.safeParse('admin'), { success: true, data: 'admin' });
    const badRole = roleSchema.safeParse('superadmin');
    assert.equal(badRole.success, false);
    assert.equal(badRole.errors[0].code, ERROR_CODES.INVALID_ENUM_VALUE);

    const countryLiteral = v.literal('India');
    assert.deepEqual(countryLiteral.safeParse('India'), { success: true, data: 'India' });
    const badLiteral = countryLiteral.safeParse('USA');
    assert.equal(badLiteral.success, false);
    assert.equal(badLiteral.errors[0].code, ERROR_CODES.INVALID_LITERAL);
  });
});

describe('Schema Engine — ArraySchema', () => {
  it('validates array rules (min, max, length, nonempty, unique, of) and item errors', () => {
    const skillsSchema = v.array(v.string().min(2)).nonempty().min(2).max(4).unique();

    assert.deepEqual(skillsSchema.safeParse(['JS', 'React']), {
      success: true,
      data: ['JS', 'React'],
    });

    const dupAndShort = skillsSchema.safeParse(['A', 'A']);
    assert.equal(dupAndShort.success, false);
    assert.ok(dupAndShort.errors.some((e) => e.path === '0' && e.code === ERROR_CODES.TOO_SMALL));
    assert.ok(dupAndShort.errors.some((e) => e.path === '1' && e.code === ERROR_CODES.TOO_SMALL));
    assert.ok(dupAndShort.errors.some((e) => e.path === '' && e.code === ERROR_CODES.NOT_UNIQUE));

    assert.equal(v.array().of(v.number()).length(3).safeParse([1, 2, 3]).success, true);
    assert.equal(v.array().of(v.number()).length(3).safeParse([1, 2]).success, false);
    assert.equal(v.array().nonempty().safeParse([]).success, false);

    // Unique with object key selector
    const usersArr = v
      .array(v.object({ id: v.number(), name: v.string() }))
      .unique((item) => item.id, 'Duplicate user IDs are not allowed');
    assert.equal(
      usersArr.safeParse([
        { id: 1, name: 'A' },
        { id: 2, name: 'B' },
      ]).success,
      true
    );
    const dupUsers = usersArr.safeParse([
      { id: 1, name: 'A' },
      { id: 1, name: 'C' },
    ]);
    assert.equal(dupUsers.success, false);
    assert.equal(dupUsers.errors[0].message, 'Duplicate user IDs are not allowed');
  });
});

describe('Schema Engine — ObjectSchema, Nested Objects & Arrays of Objects', () => {
  it('validates the full userSchema chainable API and nested structures', () => {
    const userSchema = v.object({
      username: v.string().required().min(3).max(20),
      email: v.string().required().email(),
      password: v.string().required().min(8).uppercase().lowercase().number().specialChar(),
      age: v.number().required().min(18).max(100),
      active: v.boolean(),
      skills: v.array(v.string()),
    });

    const validUser = {
      username: 'Phani',
      email: 'phani@gmail.com',
      password: 'Password@123',
      age: 28,
      active: true,
      skills: ['JavaScript', 'React'],
    };

    const parsed = userSchema.parse(validUser);
    assert.deepEqual(parsed, validUser);

    const invalidResult = userSchema.safeParse({
      username: 'ab',
      email: 'bad-email',
      password: 'weak',
      age: 15,
      active: 'yes',
      skills: ['JS', 123],
    });

    assert.equal(invalidResult.success, false);
    const paths = invalidResult.errors.map((e) => e.path);
    assert.ok(paths.includes('username'));
    assert.ok(paths.includes('email'));
    assert.ok(paths.includes('password'));
    assert.ok(paths.includes('age'));
    assert.ok(paths.includes('active'));
    assert.ok(paths.includes('skills.1'));
  });

  it('supports extend(), pick(), omit(), partial(), strict(), and passthrough()', () => {
    const base = v.object({
      username: v.string().required(),
      email: v.string().required().email(),
      password: v.string().required().min(8),
    });

    // extend
    const extended = base.extend({
      role: v.enum(['admin', 'user']),
    });
    assert.equal(
      extended.safeParse({
        username: 'Phani',
        email: 'phani@gmail.com',
        password: 'Password@1',
        role: 'admin',
      }).success,
      true
    );

    // pick (array & mask)
    const loginPick = base.pick(['email', 'password']);
    assert.equal(
      loginPick.safeParse({ email: 'phani@gmail.com', password: 'Password@1' }).success,
      true
    );
    const pickMask = base.pick({ username: true });
    assert.equal(pickMask.safeParse({ username: 'Phani' }).success, true);

    // omit
    const publicProfile = base.omit(['password']);
    assert.deepEqual(
      publicProfile.parse({
        username: 'Phani',
        email: 'phani@gmail.com',
        password: 'secret-stripped',
      }),
      { username: 'Phani', email: 'phani@gmail.com' }
    );

    // partial
    const updateSchema = base.partial();
    assert.deepEqual(updateSchema.parse({ username: 'NewName' }), { username: 'NewName' });
    assert.equal(updateSchema.safeParse({ email: 'invalid' }).success, false);

    // strict
    const strictSchema = base.pick(['username']).strict();
    const strictFail = strictSchema.safeParse({ username: 'Phani', extra: 123 });
    assert.equal(strictFail.success, false);
    assert.equal(strictFail.errors[0].code, ERROR_CODES.UNRECOGNIZED_KEYS);

    // passthrough
    const passSchema = base.pick(['username']).passthrough();
    assert.deepEqual(passSchema.parse({ username: 'Phani', extra: 123 }), {
      username: 'Phani',
      extra: 123,
    });
  });

  it('validates deeply nested objects and arrays of objects with accurate dot paths', () => {
    const orderSchema = v.object({
      customer: v.object({
        name: v.string().required(),
        address: v.object({
          city: v.string().required(),
          zip: v.string().digits().length(6),
        }),
      }),
      items: v
        .array(
          v.object({
            sku: v.string().required(),
            price: v.number().positive(),
          })
        )
        .nonempty(),
    });

    const badOrder = orderSchema.safeParse({
      customer: {
        name: 'Phani',
        address: {
          city: '',
          zip: '12A',
        },
      },
      items: [
        { sku: 'A1', price: 10 },
        { sku: '', price: -5 },
      ],
    });

    assert.equal(badOrder.success, false);
    const errorPaths = badOrder.errors.map((e) => e.path);
    assert.ok(errorPaths.includes('customer.address.city'));
    assert.ok(errorPaths.includes('customer.address.zip'));
    assert.ok(errorPaths.includes('items.1.sku'));
    assert.ok(errorPaths.includes('items.1.price'));
  });
});

describe('Schema Engine — Custom, Async & Conditional Validation', () => {
  it('supports synchronous custom() rules with multiple custom validators and context', () => {
    const panSchema = v
      .string()
      .custom((value) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value), 'Invalid PAN number');

    assert.equal(panSchema.safeParse('ABCDE1234F').success, true);
    const badPan = panSchema.safeParse('INVALID123');
    assert.equal(badPan.success, false);
    assert.equal(badPan.errors[0].message, 'Invalid PAN number');

    const lotSchema = v
      .number()
      .custom((value) => value >= 0.01 && value <= 100, 'Lot size must be between 0.01 and 100')
      .custom((value) => Math.round(value * 100) === value * 100, 'Max 2 decimal places');

    assert.equal(lotSchema.safeParse(1.25).success, true);
    const badLot = lotSchema.safeParse(150.123);
    assert.equal(badLot.success, false);
    assert.equal(badLot.errors.length, 2);

    // Custom validator accessing other fields via context
    const discountSchema = v.object({
      price: v.number().positive(),
      discount: v
        .number()
        .min(0)
        .custom((val, ctx) => val <= ctx.parent.price, 'Discount cannot exceed price'),
    });
    assert.equal(discountSchema.safeParse({ price: 100, discount: 20 }).success, true);
    const badDiscount = discountSchema.safeParse({ price: 100, discount: 120 });
    assert.equal(badDiscount.success, false);
    assert.equal(badDiscount.errors[0].path, 'discount');
    assert.equal(badDiscount.errors[0].message, 'Discount cannot exceed price');
  });

  it('supports asynchronous custom(), refine(), superRefine(), and when() via parseAsync / safeParseAsync', async () => {
    const takenUsernames = new Set(['admin', 'root']);

    const asyncSchema = v.object({
      username: v
        .string()
        .required()
        .min(3)
        .custom(async (value) => {
          await new Promise((r) => setTimeout(r, 5));
          return !takenUsernames.has(value.toLowerCase());
        }, 'Username is already taken'),
      email: v.string().required().email(),
    });

    // Calling sync safeParse on async schema throws helpful error
    assert.throws(
      () => asyncSchema.safeParse({ username: 'phani', email: 'phani@gmail.com' }),
      /parseAsync|safeParseAsync/
    );

    const ok = await asyncSchema.safeParseAsync({
      username: 'phani',
      email: 'phani@gmail.com',
    });
    assert.equal(ok.success, true);
    assert.deepEqual(ok.data, { username: 'phani', email: 'phani@gmail.com' });

    const taken = await asyncSchema.safeParseAsync({
      username: 'admin',
      email: 'admin@gmail.com',
    });
    assert.equal(taken.success, false);
    assert.equal(taken.errors[0].path, 'username');
    assert.equal(taken.errors[0].message, 'Username is already taken');

    await assert.rejects(
      () => asyncSchema.parseAsync({ username: 'root', email: 'root@gmail.com' }),
      (err) => err instanceof ValidationError && err.errors.length === 1
    );
  });

  it('supports conditional when(), refine(), and superRefine() cross-field rules', () => {
    const taxSchema = v.object({
      country: v.string().required(),
      pan: v
        .string()
        .optional()
        .when(
          (data) => data.country === 'India',
          (schema) => schema.required('PAN is required for India').regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN')
        ),
    });

    // Non-India -> pan optional
    assert.equal(taxSchema.safeParse({ country: 'USA' }).success, true);

    // India without pan -> fails required
    const indiaMissing = taxSchema.safeParse({ country: 'India' });
    assert.equal(indiaMissing.success, false);
    assert.equal(indiaMissing.errors[0].path, 'pan');
    assert.equal(indiaMissing.errors[0].message, 'PAN is required for India');

    // India with invalid pan -> fails regex
    const indiaBad = taxSchema.safeParse({ country: 'India', pan: '12345' });
    assert.equal(indiaBad.success, false);
    assert.equal(indiaBad.errors[0].message, 'Invalid PAN');

    // India with valid pan -> succeeds
    assert.equal(taxSchema.safeParse({ country: 'India', pan: 'ABCDE1234F' }).success, true);

    // when() with otherwise branch
    const shippingSchema = v.object({
      digitalOnly: v.boolean(),
      address: v.string().when(
        (data) => data.digitalOnly === true,
        (s) => s.optional(),
        (s) => s.required('Shipping address required')
      ),
    });
    assert.equal(shippingSchema.safeParse({ digitalOnly: true }).success, true);
    assert.equal(shippingSchema.safeParse({ digitalOnly: false }).success, false);

    // refine() cross-field password confirmation
    const signupSchema = v
      .object({
        password: v.string().required().min(8),
        confirmPassword: v.string().required(),
      })
      .refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords do not match',
        path: 'confirmPassword',
      });

    const mismatch = signupSchema.safeParse({
      password: 'Password123',
      confirmPassword: 'Password456',
    });
    assert.equal(mismatch.success, false);
    assert.equal(mismatch.errors[0].path, 'confirmPassword');
    assert.equal(mismatch.errors[0].message, 'Passwords do not match');

    // superRefine() emitting multiple custom issues
    const dateRangeSchema = v
      .object({
        start: v.number(),
        end: v.number(),
      })
      .superRefine((data, ctx) => {
        if (data.start > data.end) {
          ctx.addIssue({ path: 'start', code: 'custom', message: 'Start must be <= end' });
          ctx.addIssue({ path: 'end', code: 'custom', message: 'End must be >= start' });
        }
      });

    const badRange = dateRangeSchema.safeParse({ start: 10, end: 5 });
    assert.equal(badRange.success, false);
    assert.equal(badRange.errors.length, 2);
  });

  it('throws structured ValidationError with flatten() from parse()', () => {
    const schema = v.object({
      username: v.string().min(3, 'Username must contain at least 3 characters'),
      email: v.string().email('Please enter a valid email address'),
    });

    assert.throws(
      () => schema.parse({ username: 'a', email: 'bad' }),
      (err) => {
        assert.ok(err instanceof ValidationError);
        assert.equal(err.errors.length, 2);
        const flat = err.flatten();
        assert.deepEqual(flat.fieldErrors.username, ['Username must contain at least 3 characters']);
        assert.deepEqual(flat.fieldErrors.email, ['Please enter a valid email address']);
        return true;
      }
    );
  });

  it('coexists seamlessly with all existing predefined validators', () => {
    assert.equal(isEmail('phani@gmail.com'), true);
    assert.equal(validatePassword('Strong@123').valid, true);
    assert.equal(v.string().email().safeParse('phani@gmail.com').success, true);
    assert.equal(validation.v.number().positive().safeParse(5).success, true);
  });
});
