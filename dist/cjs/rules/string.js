'use strict';

const { isEmail } = require('../validators/email.js');
const { isPassword } = require('../validators/password.js');
const { isNumber, isAlphanumeric, isAlphabets, isDigits, isSpecialChars, hasUppercase, hasLowercase, isUppercase, isLowercase, hasDigits, hasAlphabets, hasSpecialChars, hasNoSpecialChars, hasSpaces } = require('../validators/characters.js');
const { isURL, isPhone, isUsername, isUUID, matches } = require('../validators/common.js');
const { ERROR_CODES, DEFAULT_MESSAGES } = require('../utils/messages.js');

const IPV4_REGEX =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

/**
 * Validates IPv6 addresses (full, compressed with `::`, and IPv4-mapped).
 *
 * @param {string} value
 * @returns {boolean}
 */
function isValidIPv6(value) {
  if (typeof value !== 'string' || value.length < 2 || value.length > 45) {
    return false;
  }
  const doubleColonParts = value.split('::');
  if (doubleColonParts.length > 2) {
    return false;
  }

  const hasCompression = doubleColonParts.length === 2;
  const left = doubleColonParts[0] ? doubleColonParts[0].split(':') : [];
  const right = hasCompression && doubleColonParts[1] ? doubleColonParts[1].split(':') : [];

  const isValidGroup = (g) => /^[0-9a-fA-F]{1,4}$/.test(g);

  if (right.length > 0 && right[right.length - 1].includes('.')) {
    const ipv4Part = right.pop();
    if (!IPV4_REGEX.test(ipv4Part)) return false;
    const totalGroups = left.length + right.length + 2;
    if (hasCompression ? totalGroups > 7 : totalGroups !== 8) return false;
    return left.every(isValidGroup) && right.every(isValidGroup);
  }

  if (!hasCompression && left.length > 0 && left[left.length - 1].includes('.')) {
    const ipv4Part = left.pop();
    if (!IPV4_REGEX.test(ipv4Part)) return false;
    return left.length === 6 && left.every(isValidGroup);
  }

  const totalGroups = left.length + right.length;
  if (hasCompression ? totalGroups > 7 : totalGroups !== 8) {
    return false;
  }
  return left.every(isValidGroup) && right.every(isValidGroup);
}

/**
 * Validates credit card numbers using the Luhn checksum algorithm.
 *
 * @param {string} value
 * @returns {boolean}
 */
function isValidCreditCard(value) {
  const cleaned = value.replace(/[\s-]/g, '');
  if (!/^\d{13,19}$/.test(cleaned)) {
    return false;
  }
  let sum = 0;
  let shouldDouble = false;
  for (let i = cleaned.length - 1; i >= 0; i -= 1) {
    let digit = parseInt(cleaned[i], 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

/**
 * Extracts `{ message, options }` when a method accepts either a string message or an options object.
 *
 * @param {string | object | undefined} messageOrOptions
 * @param {string} defaultMessage
 */
function parseMsgOrOptions(messageOrOptions, defaultMessage) {
  if (typeof messageOrOptions === 'string') {
    return { message: messageOrOptions, options: undefined };
  }
  if (messageOrOptions && typeof messageOrOptions === 'object') {
    const { message, ...options } = messageOrOptions;
    return { message: message || defaultMessage, options };
  }
  return { message: defaultMessage, options: undefined };
}

function createStringMinRule(min, message) {
  return {
    name: 'min',
    code: ERROR_CODES.TOO_SMALL,
    message: message || DEFAULT_MESSAGES.stringMin(min),
    validate: (value) => value.length >= min,
  };
}

function createStringMaxRule(max, message) {
  return {
    name: 'max',
    code: ERROR_CODES.TOO_BIG,
    message: message || DEFAULT_MESSAGES.stringMax(max),
    validate: (value) => value.length <= max,
  };
}

function createStringLengthRule(exactLength, message) {
  return {
    name: 'length',
    code: ERROR_CODES.INVALID_LENGTH,
    message: message || DEFAULT_MESSAGES.stringLength(exactLength),
    validate: (value) => value.length === exactLength,
  };
}

function createStringNonemptyRule(message) {
  return {
    name: 'nonempty',
    code: ERROR_CODES.TOO_SMALL,
    message: message || DEFAULT_MESSAGES.stringNonempty(),
    validate: (value) => value.length > 0,
  };
}

function createEmailRule(messageOrOptions) {
  const { message, options } = parseMsgOrOptions(messageOrOptions, DEFAULT_MESSAGES.invalidEmail());
  return {
    name: 'email',
    code: ERROR_CODES.INVALID_EMAIL,
    message,
    validate: (value) => isEmail(value, options),
  };
}

function createUrlRule(messageOrOptions) {
  const { message, options } = parseMsgOrOptions(messageOrOptions, DEFAULT_MESSAGES.invalidUrl());
  return {
    name: 'url',
    code: ERROR_CODES.INVALID_URL,
    message,
    validate: (value) => isURL(value, options),
  };
}

function createRegexRule(pattern, message) {
  return {
    name: 'regex',
    code: ERROR_CODES.INVALID_REGEX,
    message: message || DEFAULT_MESSAGES.invalidRegex(),
    validate: (value) => matches(value, pattern),
  };
}

function createNotRegexRule(pattern, message) {
  return {
    name: 'notRegex',
    code: ERROR_CODES.INVALID_NOT_REGEX,
    message: message || DEFAULT_MESSAGES.invalidNotRegex(),
    validate: (value) => !matches(value, pattern),
  };
}

function createPhoneRule(messageOrOptions) {
  const { message, options } = parseMsgOrOptions(messageOrOptions, DEFAULT_MESSAGES.invalidPhone());
  return {
    name: 'phone',
    code: ERROR_CODES.INVALID_PHONE,
    message,
    validate: (value) => isPhone(value, options),
  };
}

function createUsernameRule(messageOrOptions) {
  const { message, options } = parseMsgOrOptions(
    messageOrOptions,
    DEFAULT_MESSAGES.invalidUsername()
  );
  return {
    name: 'username',
    code: ERROR_CODES.INVALID_USERNAME,
    message,
    validate: (value) => isUsername(value, options),
  };
}

function createPasswordRule(messageOrOptions) {
  const { message, options } = parseMsgOrOptions(messageOrOptions, DEFAULT_MESSAGES.weakPassword());
  return {
    name: 'password',
    code: ERROR_CODES.WEAK_PASSWORD,
    message,
    validate: (value) => isPassword(value, options),
  };
}

function createUppercaseRule(message) {
  return {
    name: 'uppercase',
    code: ERROR_CODES.MISSING_UPPERCASE,
    message: message || DEFAULT_MESSAGES.missingUppercase(),
    validate: (value) => hasUppercase(value),
  };
}

function createLowercaseRule(message) {
  return {
    name: 'lowercase',
    code: ERROR_CODES.MISSING_LOWERCASE,
    message: message || DEFAULT_MESSAGES.missingLowercase(),
    validate: (value) => hasLowercase(value),
  };
}

function createOnlyUppercaseRule(message) {
  return {
    name: 'onlyUppercase',
    code: ERROR_CODES.NOT_UPPERCASE,
    message: message || DEFAULT_MESSAGES.onlyUppercase(),
    validate: (value) => isUppercase(value),
  };
}

function createOnlyLowercaseRule(message) {
  return {
    name: 'onlyLowercase',
    code: ERROR_CODES.NOT_LOWERCASE,
    message: message || DEFAULT_MESSAGES.onlyLowercase(),
    validate: (value) => isLowercase(value),
  };
}

function createHasNumberRule(message) {
  return {
    name: 'number',
    code: ERROR_CODES.MISSING_NUMBER,
    message: message || DEFAULT_MESSAGES.missingNumber(),
    validate: (value) => hasDigits(value),
  };
}

function createNoNumbersRule(message) {
  return {
    name: 'noNumbers',
    code: ERROR_CODES.HAS_NUMBERS,
    message: message || DEFAULT_MESSAGES.noNumbers(),
    validate: (value) => !hasDigits(value),
  };
}

function createNoSpacesRule(message) {
  return {
    name: 'noSpaces',
    code: ERROR_CODES.HAS_SPACES,
    message: message || DEFAULT_MESSAGES.noSpaces(),
    validate: (value) => !hasSpaces(value),
  };
}

function createNoAlphabetsRule(message) {
  return {
    name: 'noAlphabets',
    code: ERROR_CODES.HAS_ALPHABETS,
    message: message || DEFAULT_MESSAGES.noAlphabets(),
    validate: (value) => !hasAlphabets(value),
  };
}

function createSpecialCharRule(messageOrOptions, maybeMessage) {
  let customChars;
  let message = DEFAULT_MESSAGES.missingSpecialChar();

  if (typeof messageOrOptions === 'string' && typeof maybeMessage === 'string') {
    customChars = messageOrOptions;
    message = maybeMessage;
  } else if (typeof messageOrOptions === 'string') {
    message = messageOrOptions;
  } else if (messageOrOptions && typeof messageOrOptions === 'object') {
    customChars = messageOrOptions.chars;
    message = messageOrOptions.message || message;
  }

  return {
    name: 'specialChar',
    code: ERROR_CODES.MISSING_SPECIAL_CHAR,
    message,
    validate: (value) => hasSpecialChars(value, customChars),
  };
}

function createOnlySpecialCharsRule(messageOrOptions, maybeMessage) {
  let customChars;
  let message = DEFAULT_MESSAGES.onlySpecialChars();

  if (typeof messageOrOptions === 'string' && typeof maybeMessage === 'string') {
    customChars = messageOrOptions;
    message = maybeMessage;
  } else if (typeof messageOrOptions === 'string') {
    message = messageOrOptions;
  } else if (messageOrOptions && typeof messageOrOptions === 'object') {
    customChars = messageOrOptions.chars;
    message = messageOrOptions.message || message;
  }

  return {
    name: 'onlySpecialChars',
    code: ERROR_CODES.NOT_ONLY_SPECIAL_CHARS,
    message,
    validate: (value) => isSpecialChars(value, customChars),
  };
}

function createNoSpecialCharsRule(messageOrOptions, maybeMessage) {
  let customChars;
  let message = DEFAULT_MESSAGES.noSpecialChars();

  if (typeof messageOrOptions === 'string' && typeof maybeMessage === 'string') {
    customChars = messageOrOptions;
    message = maybeMessage;
  } else if (typeof messageOrOptions === 'string') {
    message = messageOrOptions;
  } else if (messageOrOptions && typeof messageOrOptions === 'object') {
    customChars = messageOrOptions.chars;
    message = messageOrOptions.message || message;
  }

  return {
    name: 'noSpecialChars',
    code: ERROR_CODES.HAS_SPECIAL_CHARS,
    message,
    validate: (value) => hasNoSpecialChars(value, customChars),
  };
}

function createAlphanumericRule(messageOrOptions) {
  const { message, options } = parseMsgOrOptions(
    messageOrOptions,
    DEFAULT_MESSAGES.invalidAlphanumeric()
  );
  return {
    name: 'alphanumeric',
    code: ERROR_CODES.INVALID_ALPHANUMERIC,
    message,
    validate: (value) => isAlphanumeric(value, options),
  };
}

function createAlphabetsRule(messageOrOptions) {
  const { message, options } = parseMsgOrOptions(
    messageOrOptions,
    DEFAULT_MESSAGES.invalidAlphabets()
  );
  return {
    name: 'alphabets',
    code: ERROR_CODES.INVALID_ALPHABETS,
    message,
    validate: (value) => isAlphabets(value, options),
  };
}

function createDigitsRule(message) {
  return {
    name: 'digits',
    code: ERROR_CODES.INVALID_DIGITS,
    message: message || DEFAULT_MESSAGES.invalidDigits(),
    validate: (value) => isDigits(value),
  };
}

function createNumericRule(messageOrOptions) {
  const { message, options } = parseMsgOrOptions(
    messageOrOptions,
    DEFAULT_MESSAGES.invalidNumeric()
  );
  return {
    name: 'numeric',
    code: ERROR_CODES.INVALID_NUMERIC,
    message,
    validate: (value) => isNumber(value, options),
  };
}

function createAsciiRule(message) {
  return {
    name: 'ascii',
    code: ERROR_CODES.INVALID_ASCII,
    message: message || DEFAULT_MESSAGES.invalidAscii(),
    validate: (value) => /^[\x00-\x7F]+$/.test(value),
  };
}

function createHexRule(message) {
  return {
    name: 'hex',
    code: ERROR_CODES.INVALID_HEX,
    message: message || DEFAULT_MESSAGES.invalidHex(),
    validate: (value) => /^[0-9a-fA-F]+$/.test(value),
  };
}

function createHexColorRule(message) {
  return {
    name: 'hexColor',
    code: ERROR_CODES.INVALID_HEX_COLOR,
    message: message || DEFAULT_MESSAGES.invalidHexColor(),
    validate: (value) => /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value),
  };
}

function createSlugRule(message) {
  return {
    name: 'slug',
    code: ERROR_CODES.INVALID_SLUG,
    message: message || DEFAULT_MESSAGES.invalidSlug(),
    validate: (value) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
  };
}

function createJsonRule(message) {
  return {
    name: 'json',
    code: ERROR_CODES.INVALID_JSON,
    message: message || DEFAULT_MESSAGES.invalidJson(),
    validate: (value) => {
      try {
        JSON.parse(value);
        return true;
      } catch {
        return false;
      }
    },
  };
}

function createBase64Rule(message) {
  return {
    name: 'base64',
    code: ERROR_CODES.INVALID_BASE64,
    message: message || DEFAULT_MESSAGES.invalidBase64(),
    validate: (value) =>
      value.length > 0 &&
      value.length % 4 === 0 &&
      /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value),
  };
}

function createIpRule(versionOrMessage, maybeMessage) {
  let version = 'all';
  let message;

  if (versionOrMessage === 'v4' || versionOrMessage === 'v6' || versionOrMessage === 'all') {
    version = versionOrMessage;
    message = maybeMessage;
  } else if (typeof versionOrMessage === 'string') {
    message = versionOrMessage;
  }

  return {
    name: 'ip',
    code: ERROR_CODES.INVALID_IP,
    message: message || DEFAULT_MESSAGES.invalidIp(version),
    validate: (value) => {
      if (version === 'v4') return IPV4_REGEX.test(value);
      if (version === 'v6') return isValidIPv6(value);
      return IPV4_REGEX.test(value) || isValidIPv6(value);
    },
  };
}

function createCreditCardRule(message) {
  return {
    name: 'creditCard',
    code: ERROR_CODES.INVALID_CREDIT_CARD,
    message: message || DEFAULT_MESSAGES.invalidCreditCard(),
    validate: (value) => isValidCreditCard(value),
  };
}

function createUuidRule(versionOrMessage, maybeMessage) {
  let version = 'all';
  let message = DEFAULT_MESSAGES.invalidUuid();

  if (typeof versionOrMessage === 'number' || versionOrMessage === 'all') {
    version = versionOrMessage;
    if (typeof maybeMessage === 'string') {
      message = maybeMessage;
    }
  } else if (typeof versionOrMessage === 'string') {
    message = versionOrMessage;
  }

  return {
    name: 'uuid',
    code: ERROR_CODES.INVALID_UUID,
    message,
    validate: (value) => isUUID(value, version),
  };
}

function createStartsWithRule(prefix, message) {
  return {
    name: 'startsWith',
    code: ERROR_CODES.INVALID_STARTS_WITH,
    message: message || DEFAULT_MESSAGES.startsWith(prefix),
    validate: (value) => value.startsWith(prefix),
  };
}

function createEndsWithRule(suffix, message) {
  return {
    name: 'endsWith',
    code: ERROR_CODES.INVALID_ENDS_WITH,
    message: message || DEFAULT_MESSAGES.endsWith(suffix),
    validate: (value) => value.endsWith(suffix),
  };
}

function createIncludesRule(substring, message) {
  return {
    name: 'includes',
    code: ERROR_CODES.INVALID_INCLUDES,
    message: message || DEFAULT_MESSAGES.includes(substring),
    validate: (value) => value.includes(substring),
  };
}

function createExcludesRule(substring, message) {
  return {
    name: 'excludes',
    code: ERROR_CODES.INVALID_EXCLUDES,
    message: message || DEFAULT_MESSAGES.excludes(substring),
    validate: (value) => !value.includes(substring),
  };
}

function createStringOneOfRule(allowedValues, message) {
  if (!Array.isArray(allowedValues)) {
    throw new TypeError('oneOf() requires an array of allowed values');
  }
  return {
    name: 'oneOf',
    code: ERROR_CODES.NOT_IN_LIST,
    message: message || DEFAULT_MESSAGES.oneOf(allowedValues),
    validate: (value) => allowedValues.includes(value),
  };
}

function createStringNotOneOfRule(disallowedValues, message) {
  if (!Array.isArray(disallowedValues)) {
    throw new TypeError('notOneOf() requires an array of disallowed values');
  }
  return {
    name: 'notOneOf',
    code: ERROR_CODES.DISALLOWED_VALUE,
    message: message || DEFAULT_MESSAGES.notOneOf(disallowedValues),
    validate: (value) => !disallowedValues.includes(value),
  };
}

function createWordCountRule(min, maxOrMessage, maybeMessage) {
  let max;
  let message;

  if (typeof maxOrMessage === 'number') {
    max = maxOrMessage;
    message = maybeMessage;
  } else if (typeof maxOrMessage === 'string') {
    message = maxOrMessage;
  }

  return {
    name: 'wordCount',
    code: ERROR_CODES.INVALID_WORD_COUNT,
    message: message || DEFAULT_MESSAGES.wordCount(min, max),
    validate: (value) => {
      const trimmed = value.trim();
      const count = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
      if (count < min) return false;
      if (max !== undefined && count > max) return false;
      return true;
    },
  };
}

exports.createStringMinRule = createStringMinRule;
exports.createStringMaxRule = createStringMaxRule;
exports.createStringLengthRule = createStringLengthRule;
exports.createStringNonemptyRule = createStringNonemptyRule;
exports.createEmailRule = createEmailRule;
exports.createUrlRule = createUrlRule;
exports.createRegexRule = createRegexRule;
exports.createNotRegexRule = createNotRegexRule;
exports.createPhoneRule = createPhoneRule;
exports.createUsernameRule = createUsernameRule;
exports.createPasswordRule = createPasswordRule;
exports.createUppercaseRule = createUppercaseRule;
exports.createLowercaseRule = createLowercaseRule;
exports.createOnlyUppercaseRule = createOnlyUppercaseRule;
exports.createOnlyLowercaseRule = createOnlyLowercaseRule;
exports.createHasNumberRule = createHasNumberRule;
exports.createNoNumbersRule = createNoNumbersRule;
exports.createNoSpacesRule = createNoSpacesRule;
exports.createNoAlphabetsRule = createNoAlphabetsRule;
exports.createSpecialCharRule = createSpecialCharRule;
exports.createOnlySpecialCharsRule = createOnlySpecialCharsRule;
exports.createNoSpecialCharsRule = createNoSpecialCharsRule;
exports.createAlphanumericRule = createAlphanumericRule;
exports.createAlphabetsRule = createAlphabetsRule;
exports.createDigitsRule = createDigitsRule;
exports.createNumericRule = createNumericRule;
exports.createAsciiRule = createAsciiRule;
exports.createHexRule = createHexRule;
exports.createHexColorRule = createHexColorRule;
exports.createSlugRule = createSlugRule;
exports.createJsonRule = createJsonRule;
exports.createBase64Rule = createBase64Rule;
exports.createIpRule = createIpRule;
exports.createCreditCardRule = createCreditCardRule;
exports.createUuidRule = createUuidRule;
exports.createStartsWithRule = createStartsWithRule;
exports.createEndsWithRule = createEndsWithRule;
exports.createIncludesRule = createIncludesRule;
exports.createExcludesRule = createExcludesRule;
exports.createStringOneOfRule = createStringOneOfRule;
exports.createStringNotOneOfRule = createStringNotOneOfRule;
exports.createWordCountRule = createWordCountRule;
