'use strict';

const { isNonEmptyString } = require('../utils/helpers.js');
const { isNumber } = require('./characters.js');

/**
 * Checks whether a value is empty (null, undefined, empty string, empty array, or empty object).
 *
 * @param {unknown} value
 * @param {object} [options]
 * @param {boolean} [options.ignoreWhitespace=true] - Treat whitespace-only strings as empty.
 * @returns {boolean}
 */
function isEmpty(value, options = {}) {
  const { ignoreWhitespace = true } = options;

  if (value === null || value === undefined) {
    return true;
  }
  if (typeof value === 'string') {
    return (ignoreWhitespace ? value.trim() : value).length === 0;
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  if (typeof value === 'object') {
    return Object.keys(value).length === 0;
  }
  return false;
}

/**
 * Checks whether a value is present (not empty).
 *
 * @param {unknown} value
 * @param {object} [options]
 * @returns {boolean}
 */
function isRequired(value, options) {
  return !isEmpty(value, options);
}

/**
 * Checks whether a string's length falls within [min, max].
 *
 * @param {unknown} value
 * @param {object} [options]
 * @param {number} [options.min=0]
 * @param {number} [options.max=Infinity]
 * @returns {boolean}
 */
function isLength(value, options = {}) {
  if (typeof value !== 'string') {
    return false;
  }
  const { min = 0, max = Infinity } = options;
  return value.length >= min && value.length <= max;
}

/**
 * Checks whether a numeric value falls within [min, max].
 *
 * @param {unknown} value
 * @param {object} [options]
 * @param {number} [options.min=-Infinity]
 * @param {number} [options.max=Infinity]
 * @returns {boolean}
 */
function isRange(value, options = {}) {
  if (!isNumber(value)) {
    return false;
  }
  const { min = -Infinity, max = Infinity } = options;
  const num = Number(value);
  return num >= min && num <= max;
}

/**
 * Checks whether a value is a valid phone number.
 *
 * @param {unknown} value
 * @param {object} [options]
 * @param {number} [options.minDigits=7]
 * @param {number} [options.maxDigits=15]
 * @param {boolean} [options.allowFormatting=true] - Allow spaces, hyphens, parentheses, and dots.
 * @returns {boolean}
 */
function isPhone(value, options = {}) {
  if (!isNonEmptyString(value)) {
    return false;
  }
  const { minDigits = 7, maxDigits = 15, allowFormatting = true } = options;
  const trimmed = value.trim();

  if (!allowFormatting) {
    const digitsOnly = trimmed.startsWith('+') ? trimmed.slice(1) : trimmed;
    return /^\d+$/.test(digitsOnly) && digitsOnly.length >= minDigits && digitsOnly.length <= maxDigits;
  }

  if (!/^\+?[\d\s().-]+$/.test(trimmed)) {
    return false;
  }

  // Reject unbalanced parentheses
  let openCount = 0;
  for (const ch of trimmed) {
    if (ch === '(') openCount += 1;
    else if (ch === ')') openCount -= 1;
    if (openCount < 0) return false;
  }
  if (openCount !== 0) {
    return false;
  }

  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= minDigits && digits.length <= maxDigits;
}

/**
 * Checks whether a value is a valid URL.
 *
 * @param {unknown} value
 * @param {object} [options]
 * @param {boolean} [options.requireProtocol=true] - Require protocol prefix (e.g. https://).
 * @param {string[]} [options.protocols=['http:', 'https:']] - Allowed URL protocols.
 * @param {boolean} [options.allowLocalhost=false] - Allow "localhost" hostnames.
 * @returns {boolean}
 */
function isURL(value, options = {}) {
  if (!isNonEmptyString(value) || /\s/.test(value)) {
    return false;
  }
  const {
    requireProtocol = true,
    protocols = ['http:', 'https:'],
    allowLocalhost = false,
  } = options;

  let candidate = value;
  const hasProtocol = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(value);

  if (!hasProtocol) {
    if (requireProtocol) {
      return false;
    }
    candidate = `https://${value}`;
  }

  try {
    const parsed = new URL(candidate);
    if (!protocols.includes(parsed.protocol)) {
      return false;
    }
    if (!parsed.hostname) {
      return false;
    }
    if (parsed.hostname === 'localhost') {
      return allowLocalhost;
    }
    return parsed.hostname.includes('.') && !parsed.hostname.startsWith('.') && !parsed.hostname.endsWith('.');
  } catch {
    return false;
  }
}

/**
 * Checks whether a value is a valid username.
 *
 * @param {unknown} value
 * @param {object} [options]
 * @param {number} [options.minLength=3]
 * @param {number} [options.maxLength=20]
 * @param {boolean} [options.allowUnderscore=true]
 * @param {boolean} [options.allowHyphen=true]
 * @param {boolean} [options.allowDot=false]
 * @param {boolean} [options.mustStartWithLetter=true]
 * @returns {boolean}
 */
function isUsername(value, options = {}) {
  if (!isNonEmptyString(value)) {
    return false;
  }
  const {
    minLength = 3,
    maxLength = 20,
    allowUnderscore = true,
    allowHyphen = true,
    allowDot = false,
    mustStartWithLetter = true,
  } = options;

  if (value.length < minLength || value.length > maxLength) {
    return false;
  }

  if (mustStartWithLetter && !/^[A-Za-z]/.test(value)) {
    return false;
  }

  let allowed = 'A-Za-z0-9';
  if (allowUnderscore) allowed += '_';
  if (allowHyphen) allowed += '\\-';
  if (allowDot) allowed += '.';

  return new RegExp(`^[${allowed}]+$`).test(value);
}

const UUID_REGEX_BY_VERSION = {
  1: /^[0-9a-f]{8}-[0-9a-f]{4}-1[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  2: /^[0-9a-f]{8}-[0-9a-f]{4}-2[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  3: /^[0-9a-f]{8}-[0-9a-f]{4}-3[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  4: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  5: /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  all: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
};

/**
 * Checks whether a value is a valid UUID string.
 *
 * @param {unknown} value
 * @param {1 | 2 | 3 | 4 | 5 | 'all'} [version='all']
 * @returns {boolean}
 */
function isUUID(value, version = 'all') {
  if (!isNonEmptyString(value)) {
    return false;
  }
  const regex = UUID_REGEX_BY_VERSION[version] || UUID_REGEX_BY_VERSION.all;
  return regex.test(value);
}

/**
 * Checks whether a string matches a given regular expression or pattern string.
 *
 * @param {unknown} value
 * @param {RegExp | string} pattern
 * @param {string} [flags]
 * @returns {boolean}
 */
function matches(value, pattern, flags) {
  if (typeof value !== 'string') {
    return false;
  }
  if (pattern instanceof RegExp) {
    return pattern.test(value);
  }
  if (typeof pattern === 'string') {
    return new RegExp(pattern, flags).test(value);
  }
  return false;
}

exports.isEmpty = isEmpty;
exports.isRequired = isRequired;
exports.isLength = isLength;
exports.isRange = isRange;
exports.isPhone = isPhone;
exports.isURL = isURL;
exports.isUsername = isUsername;
exports.isUUID = isUUID;
exports.matches = matches;
