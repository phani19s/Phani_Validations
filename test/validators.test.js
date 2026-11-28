import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import validation, {
  isEmail,
  validateEmail,
  isPassword,
  isStrongPassword,
  validatePassword,
  getPasswordStrength,
  isNumber,
  isNumeric,
  hasNumbers,
  isDigits,
  hasDigits,
  isAlphabets,
  isAlpha,
  hasAlphabets,
  hasAlpha,
  isAlphanumeric,
  isSpecialChars,
  hasSpecialChars,
  hasNoSpecialChars,
  hasUppercase,
  hasLowercase,
  isUppercase,
  isLowercase,
  hasSpaces,
  isEmpty,
  isRequired,
  isLength,
  isRange,
  isPhone,
  isURL,
  isUsername,
  isUUID,
  matches,
  validate,
} from '../dist/esm/index.js';

describe('Email validation', () => {
  it('accepts valid emails', () => {
    assert.equal(isEmail('user@example.com'), true);
    assert.equal(isEmail('first.last+tag@sub.domain.co.uk'), true);
    assert.equal(isEmail('  user@example.com  ', { trim: true }), true);
    assert.equal(isEmail('alice@company.com', { allowedDomains: ['company.com'] }), true);
  });

  it('rejects invalid emails and reports detailed errors', () => {
    assert.equal(isEmail(''), false);
    assert.equal(isEmail(null), false);
    assert.equal(isEmail(12345), false);
    assert.equal(isEmail('plainaddress'), false);
    assert.equal(isEmail('user@.com'), false);
    assert.equal(isEmail('.user@example.com'), false);
    assert.equal(isEmail('user..name@example.com'), false);
    assert.equal(isEmail('user@example'), false);
    assert.equal(isEmail('user@example.c'), false);
    assert.equal(isEmail(' user@example.com '), false);

    const blocked = validateEmail('spam@temp.io', { blockedDomains: ['temp.io'] });
    assert.equal(blocked.valid, false);
    assert.ok(blocked.errors.length > 0);
  });
});

describe('Password validation', () => {
  it('validates strong passwords with default rules', () => {
    assert.equal(isPassword('Strong@123'), true);
    assert.equal(isStrongPassword('MyP@ssw0rd!'), true);
    assert.equal(getPasswordStrength('MyVeryStr0ng!Pass'), 'strong');
  });

  it('rejects weak passwords and returns detailed checks', () => {
    const res = validatePassword('weak');
    assert.equal(res.valid, false);
    assert.equal(res.strength, 'weak');
    assert.equal(res.checks.minLength, false);
    assert.equal(res.checks.uppercase, false);
    assert.equal(res.checks.digits, false);
    assert.equal(res.checks.specialChars, false);
    assert.ok(res.errors.length >= 4);

    assert.equal(isPassword('NoSpecial123'), false);
    assert.equal(isPassword('Has Space1!'), false);
    assert.equal(isPassword(null), false);
  });

  it('supports customizable password options', () => {
    assert.equal(
      isPassword('simple123', {
        minLength: 6,
        requireUppercase: false,
        requireSpecialChars: false,
      }),
      true
    );
    assert.equal(
      isPassword('Pass 123!', { allowSpaces: true }),
      true
    );
  });
});

describe('Numbers & Digits validation', () => {
  it('validates numbers (integers, decimals, signs)', () => {
    assert.equal(isNumber('123'), true);
    assert.equal(isNumber('-45.67'), true);
    assert.equal(isNumber('+99.5'), true);
    assert.equal(isNumber(42), true);
    assert.equal(isNumber(-3.14), true);
    assert.equal(isNumeric('0.5'), true);
    assert.equal(isNumber('.5'), true);

    assert.equal(isNumber(''), false);
    assert.equal(isNumber('abc'), false);
    assert.equal(isNumber('12a'), false);
    assert.equal(isNumber('1.2.3'), false);
    assert.equal(isNumber('.'), false);
    assert.equal(isNumber('5.'), false);
    assert.equal(isNumber(NaN), false);
    assert.equal(isNumber(Infinity), false);
    assert.equal(isNumber(true), false);

    assert.equal(isNumber('-10', { allowNegative: false }), false);
    assert.equal(isNumber('10.5', { allowDecimal: false }), false);
    assert.equal(isNumber('+10', { allowPlus: false }), false);
  });

  it('validates digits strictly (0-9 only)', () => {
    assert.equal(isDigits('123456'), true);
    assert.equal(isDigits('007'), true);
    assert.equal(isDigits(12345), true);

    assert.equal(isDigits('-123'), false);
    assert.equal(isDigits('12.34'), false);
    assert.equal(isDigits('123 456'), false);
    assert.equal(isDigits(''), false);
    assert.equal(isDigits('12a'), false);
    assert.equal(isDigits(true), false);
  });

  it('checks presence of digits / numbers', () => {
    assert.equal(hasDigits('abc123'), true);
    assert.equal(hasNumbers('order #42'), true);
    assert.equal(hasDigits('abcdef'), false);
    assert.equal(hasNumbers(null), false);
  });
});

describe('Alphabets & Alphanumeric validation', () => {
  it('validates alphabets', () => {
    assert.equal(isAlphabets('HelloWorld'), true);
    assert.equal(isAlpha('abcXYZ'), true);
    assert.equal(isAlphabets('Hello World'), false);
    assert.equal(isAlphabets('Hello World', { allowSpaces: true }), true);
    assert.equal(isAlphabets('   ', { allowSpaces: true }), false);
    assert.equal(isAlphabets('Hello123'), false);
    assert.equal(isAlphabets(''), false);
    assert.equal(isAlphabets(true), false);

    assert.equal(hasAlphabets('123a456'), true);
    assert.equal(hasAlpha('123456'), false);
  });

  it('validates alphanumeric strings', () => {
    assert.equal(isAlphanumeric('User123'), true);
    assert.equal(isAlphanumeric('12345'), true);
    assert.equal(isAlphanumeric('abc'), true);
    assert.equal(isAlphanumeric('User_123', { allowUnderscore: true }), true);
    assert.equal(isAlphanumeric('User-123', { allowHyphen: true }), true);
    assert.equal(isAlphanumeric('User 123', { allowSpaces: true }), true);

    assert.equal(isAlphanumeric('User_123'), false);
    assert.equal(isAlphanumeric('User@123'), false);
    assert.equal(isAlphanumeric('   ', { allowSpaces: true }), false);
    assert.equal(isAlphanumeric('___', { allowUnderscore: true }), false);
    assert.equal(isAlphanumeric(''), false);
  });
});

describe('Special characters & Case validation', () => {
  it('validates special characters', () => {
    assert.equal(hasSpecialChars('Hello!'), true);
    assert.equal(hasSpecialChars('a@b'), true);
    assert.equal(hasSpecialChars('Hello123'), false);
    assert.equal(hasSpecialChars('Hello$', '@#'), false);
    assert.equal(hasSpecialChars('Hello#', '@#'), true);

    assert.equal(isSpecialChars('!@#$%'), true);
    assert.equal(isSpecialChars('!@#a'), false);
    assert.equal(isSpecialChars(''), false);

    assert.equal(hasNoSpecialChars('Hello123'), true);
    assert.equal(hasNoSpecialChars('Hello!'), false);
    assert.equal(hasNoSpecialChars(123), false);
  });

  it('validates uppercase, lowercase, and spaces', () => {
    assert.equal(hasUppercase('abcD'), true);
    assert.equal(hasUppercase('abcd'), false);
    assert.equal(hasLowercase('ABCd'), true);
    assert.equal(hasLowercase('ABCD'), false);
    assert.equal(isUppercase('HELLO123'), true);
    assert.equal(isUppercase('Hello'), false);
    assert.equal(isUppercase('12345'), false);
    assert.equal(isLowercase('hello123'), true);
    assert.equal(isLowercase('Hello'), false);
    assert.equal(hasSpaces('hello world'), true);
    assert.equal(hasSpaces('helloworld'), false);
  });
});

describe('Common validators', () => {
  it('validates empty, required, length, and range', () => {
    assert.equal(isEmpty(''), true);
    assert.equal(isEmpty('   '), true);
    assert.equal(isEmpty('   ', { ignoreWhitespace: false }), false);
    assert.equal(isEmpty(null), true);
    assert.equal(isEmpty(undefined), true);
    assert.equal(isEmpty([]), true);
    assert.equal(isEmpty({}), true);
    assert.equal(isEmpty(0), false);
    assert.equal(isRequired('hello'), true);
    assert.equal(isRequired('  '), false);

    assert.equal(isLength('hello', { min: 3, max: 5 }), true);
    assert.equal(isLength('hi', { min: 3, max: 5 }), false);
    assert.equal(isRange('25', { min: 18, max: 60 }), true);
    assert.equal(isRange(10, { min: 18, max: 60 }), false);
  });

  it('validates phone numbers, URLs, usernames, UUIDs, and custom regexes', () => {
    assert.equal(isPhone('+1 (555) 123-4567'), true);
    assert.equal(isPhone('9876543210'), true);
    assert.equal(isPhone('12345'), false);
    assert.equal(isPhone('+1 (555 123-4567'), false);
    assert.equal(isPhone('9876543210', { allowFormatting: false }), true);
    assert.equal(isPhone('987-654-3210', { allowFormatting: false }), false);

    assert.equal(isURL('https://example.com/path?x=1'), true);
    assert.equal(isURL('example.com', { requireProtocol: false }), true);
    assert.equal(isURL('http://localhost:3000', { allowLocalhost: true }), true);
    assert.equal(isURL('http://localhost:3000'), false);
    assert.equal(isURL('not-a-url'), false);
    assert.equal(isURL('javascript:alert(1)'), false);

    assert.equal(isUsername('john_doe-1'), true);
    assert.equal(isUsername('1john'), false);
    assert.equal(isUsername('ab'), false);

    assert.equal(isUUID('550e8400-e29b-41d4-a716-446655440000', 4), true);
    assert.equal(isUUID('not-a-uuid'), false);

    assert.equal(matches('ABC-123', /^[A-Z]{3}-\d{3}$/), true);
    assert.equal(matches('abc-123', '^[A-Z]{3}-\\d{3}$', 'i'), true);
  });
});

describe('Schema validate() and default export', () => {
  it('validates a form payload against multiple rules', () => {
    const validResult = validate(
      {
        email: 'dev@example.com',
        password: 'Password@1',
        pin: '1234',
        name: 'Alice',
      },
      {
        email: [{ validator: isEmail, message: 'Invalid email' }],
        password: [{ validator: validatePassword }],
        pin: [
          { validator: isDigits, message: 'PIN must be digits only' },
          { validator: isLength, options: { min: 4, max: 4 }, message: 'PIN must be 4 digits' },
        ],
        name: [{ validator: isAlphabets, message: 'Name must be alphabets only' }],
      }
    );

    assert.equal(validResult.valid, true);
    assert.deepEqual(validResult.errors, {});

    const invalidResult = validate(
      {
        email: 'bad-email',
        password: 'weak',
        pin: '12a',
      },
      {
        email: [{ validator: isEmail, message: 'Invalid email' }],
        password: [{ validator: validatePassword }],
        pin: [{ validator: isDigits, message: 'PIN must be digits only' }],
      }
    );

    assert.equal(invalidResult.valid, false);
    assert.deepEqual(invalidResult.errors.email, ['Invalid email']);
    assert.ok(invalidResult.errors.password.length > 0);
    assert.deepEqual(invalidResult.errors.pin, ['PIN must be digits only']);
  });

  it('exposes all validators on the default export object', () => {
    assert.equal(typeof validation.isEmail, 'function');
    assert.equal(typeof validation.isPassword, 'function');
    assert.equal(typeof validation.isNumber, 'function');
    assert.equal(typeof validation.isAlphabets, 'function');
    assert.equal(typeof validation.isAlphanumeric, 'function');
    assert.equal(typeof validation.isDigits, 'function');
    assert.equal(typeof validation.hasSpecialChars, 'function');
    assert.equal(validation.isEmail('a@b.co'), true);
  });
});
