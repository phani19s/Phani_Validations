'use strict';

const { isNonEmptyString, escapeRegExp, toNumericString, SPECIAL_CHAR_REGEX, ONLY_SPECIAL_CHARS_REGEX } = require('../utils/helpers.js');

/**
 * Checks whether a value is a valid number (string or finite JS number).
 *
 * @param {unknown} value
 * @param {object} [options]
 * @param {boolean} [options.allowNegative=true] - Allow leading "-" sign.
 * @param {boolean} [options.allowDecimal=true] - Allow decimal point.
 * @param {boolean} [options.allowPlus=true] - Allow leading "+" sign.
 * @returns {boolean}
 */
function isNumber(value, options = {}) {
  const { allowNegative = true, allowDecimal = true, allowPlus = true } = options;
  const str = toNumericString(value);
  if (str === null || str.length === 0) {
    return false;
  }

  let signPattern = '';
  if (allowNegative && allowPlus) {
    signPattern = '[+-]?';
  } else if (allowNegative) {
    signPattern = '-?';
  } else if (allowPlus) {
    signPattern = '\\+?';
  }

  const bodyPattern = allowDecimal ? '(?:\\d+(?:\\.\\d+)?|\\.\\d+)' : '\\d+';
  const regex = new RegExp(`^${signPattern}${bodyPattern}$`);
  return regex.test(str);
}

/**
 * Alias for {@link isNumber}.
 */
function isNumeric(value, options) {
  return isNumber(value, options);
}

/**
 * Checks whether a value contains at least one digit (0-9).
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function hasDigits(value) {
  const str = toNumericString(value);
  return str !== null && /\d/.test(str);
}

/**
 * Alias for {@link hasDigits}. Checks whether a value contains at least one numeric digit.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function hasNumbers(value) {
  return hasDigits(value);
}

/**
 * Checks whether a value consists strictly of ASCII digits (0-9).
 * Rejects signs ("+", "-"), decimals ("."), and whitespace.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isDigits(value) {
  const str = toNumericString(value);
  return str !== null && /^\d+$/.test(str);
}

/**
 * Checks whether a string consists only of English alphabetic characters (A-Z, a-z).
 *
 * @param {unknown} value
 * @param {object} [options]
 * @param {boolean} [options.allowSpaces=false] - Allow spaces between letters.
 * @returns {boolean}
 */
function isAlphabets(value, options = {}) {
  if (!isNonEmptyString(value)) {
    return false;
  }
  const { allowSpaces = false } = options;
  if (allowSpaces) {
    return /^[A-Za-z ]+$/.test(value) && /[A-Za-z]/.test(value);
  }
  return /^[A-Za-z]+$/.test(value);
}

/**
 * Alias for {@link isAlphabets}.
 */
function isAlpha(value, options) {
  return isAlphabets(value, options);
}

/**
 * Checks whether a string contains at least one alphabetic character (A-Z, a-z).
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function hasAlphabets(value) {
  return isNonEmptyString(value) && /[A-Za-z]/.test(value);
}

/**
 * Alias for {@link hasAlphabets}.
 */
function hasAlpha(value) {
  return hasAlphabets(value);
}

/**
 * Checks whether a string consists only of alphanumeric characters (A-Z, a-z, 0-9).
 *
 * @param {unknown} value
 * @param {object} [options]
 * @param {boolean} [options.allowSpaces=false] - Allow spaces.
 * @param {boolean} [options.allowUnderscore=false] - Allow underscores ("_").
 * @param {boolean} [options.allowHyphen=false] - Allow hyphens ("-").
 * @returns {boolean}
 */
function isAlphanumeric(value, options = {}) {
  if (!isNonEmptyString(value)) {
    return false;
  }
  const { allowSpaces = false, allowUnderscore = false, allowHyphen = false } = options;
  let allowed = 'A-Za-z0-9';
  if (allowSpaces) allowed += ' ';
  if (allowUnderscore) allowed += '_';
  if (allowHyphen) allowed += '\\-';

  const regex = new RegExp(`^[${allowed}]+$`);
  return regex.test(value) && /[A-Za-z0-9]/.test(value);
}

/**
 * Checks whether a string contains at least one special character.
 *
 * @param {unknown} value
 * @param {string} [customChars] - Optional string of characters to treat as special characters.
 * @returns {boolean}
 */
function hasSpecialChars(value, customChars) {
  if (!isNonEmptyString(value)) {
    return false;
  }
  if (typeof customChars === 'string' && customChars.length > 0) {
    const escaped = escapeRegExp(customChars);
    return new RegExp(`[${escaped}]`).test(value);
  }
  return SPECIAL_CHAR_REGEX.test(value);
}

/**
 * Checks whether a string consists exclusively of special characters.
 *
 * @param {unknown} value
 * @param {string} [customChars] - Optional string of characters to treat as special characters.
 * @returns {boolean}
 */
function isSpecialChars(value, customChars) {
  if (!isNonEmptyString(value)) {
    return false;
  }
  if (typeof customChars === 'string' && customChars.length > 0) {
    const escaped = escapeRegExp(customChars);
    return new RegExp(`^[${escaped}]+$`).test(value);
  }
  return ONLY_SPECIAL_CHARS_REGEX.test(value);
}

/**
 * Checks whether a string contains no special characters.
 *
 * @param {unknown} value
 * @param {string} [customChars] - Optional string of special characters to disallow.
 * @returns {boolean}
 */
function hasNoSpecialChars(value, customChars) {
  if (typeof value !== 'string') {
    return false;
  }
  return !hasSpecialChars(value, customChars);
}

/**
 * Checks whether a string contains at least one uppercase letter (A-Z).
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function hasUppercase(value) {
  return isNonEmptyString(value) && /[A-Z]/.test(value);
}

/**
 * Checks whether a string contains at least one lowercase letter (a-z).
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function hasLowercase(value) {
  return isNonEmptyString(value) && /[a-z]/.test(value);
}

/**
 * Checks whether all alphabetic characters in a non-empty string are uppercase.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isUppercase(value) {
  return isNonEmptyString(value) && /[A-Z]/.test(value) && value === value.toUpperCase();
}

/**
 * Checks whether all alphabetic characters in a non-empty string are lowercase.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isLowercase(value) {
  return isNonEmptyString(value) && /[a-z]/.test(value) && value === value.toLowerCase();
}

/**
 * Checks whether a string contains any whitespace character.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function hasSpaces(value) {
  return typeof value === 'string' && /\s/.test(value);
}

exports.isNumber = isNumber;
exports.isNumeric = isNumeric;
exports.hasDigits = hasDigits;
exports.hasNumbers = hasNumbers;
exports.isDigits = isDigits;
exports.isAlphabets = isAlphabets;
exports.isAlpha = isAlpha;
exports.hasAlphabets = hasAlphabets;
exports.hasAlpha = hasAlpha;
exports.isAlphanumeric = isAlphanumeric;
exports.hasSpecialChars = hasSpecialChars;
exports.isSpecialChars = isSpecialChars;
exports.hasNoSpecialChars = hasNoSpecialChars;
exports.hasUppercase = hasUppercase;
exports.hasLowercase = hasLowercase;
exports.isUppercase = isUppercase;
exports.isLowercase = isLowercase;
exports.hasSpaces = hasSpaces;
