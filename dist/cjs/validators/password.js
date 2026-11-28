'use strict';

const { hasUppercase, hasLowercase, hasDigits, hasSpecialChars, hasSpaces } = require('./characters.js');

/**
 * Evaluates password strength independent of custom rule overrides.
 *
 * @param {unknown} value
 * @returns {'weak' | 'medium' | 'strong'}
 */
function getPasswordStrength(value) {
  if (typeof value !== 'string' || value.length < 6) {
    return 'weak';
  }

  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (hasUppercase(value)) score += 1;
  if (hasLowercase(value)) score += 1;
  if (hasDigits(value)) score += 1;
  if (hasSpecialChars(value)) score += 1;

  if (score >= 5 && value.length >= 8) {
    return 'strong';
  }
  if (score >= 3) {
    return 'medium';
  }
  return 'weak';
}

/**
 * Validates a password against configurable complexity rules and returns detailed results.
 *
 * @param {unknown} value - The password string to validate.
 * @param {object} [options]
 * @param {number} [options.minLength=8] - Minimum password length.
 * @param {number} [options.maxLength=128] - Maximum password length.
 * @param {boolean} [options.requireUppercase=true] - Require at least one uppercase letter.
 * @param {boolean} [options.requireLowercase=true] - Require at least one lowercase letter.
 * @param {boolean} [options.requireDigits=true] - Require at least one digit (0-9).
 * @param {boolean} [options.requireNumbers] - Alias for requireDigits.
 * @param {boolean} [options.requireSpecialChars=true] - Require at least one special character.
 * @param {string} [options.specialChars] - Optional custom set of allowed special characters.
 * @param {boolean} [options.allowSpaces=false] - Whether whitespace characters are allowed.
 * @returns {{
 *   valid: boolean,
 *   errors: string[],
 *   strength: 'weak' | 'medium' | 'strong',
 *   checks: {
 *     minLength: boolean,
 *     maxLength: boolean,
 *     uppercase: boolean,
 *     lowercase: boolean,
 *     digits: boolean,
 *     specialChars: boolean,
 *     noSpaces: boolean
 *   }
 * }}
 */
function validatePassword(value, options = {}) {
  const {
    minLength = 8,
    maxLength = 128,
    requireUppercase = true,
    requireLowercase = true,
    requireDigits,
    requireNumbers,
    requireSpecialChars = true,
    specialChars,
    allowSpaces = false,
  } = options;

  const mustHaveDigits = requireDigits ?? requireNumbers ?? true;

  if (typeof value !== 'string') {
    return {
      valid: false,
      errors: ['Password must be a string.'],
      strength: 'weak',
      checks: {
        minLength: false,
        maxLength: false,
        uppercase: false,
        lowercase: false,
        digits: false,
        specialChars: false,
        noSpaces: false,
      },
    };
  }

  const checks = {
    minLength: value.length >= minLength,
    maxLength: value.length <= maxLength,
    uppercase: hasUppercase(value),
    lowercase: hasLowercase(value),
    digits: hasDigits(value),
    specialChars: hasSpecialChars(value, specialChars),
    noSpaces: !hasSpaces(value),
  };

  const errors = [];

  if (!checks.minLength) {
    errors.push(`Password must be at least ${minLength} characters long.`);
  }
  if (!checks.maxLength) {
    errors.push(`Password must not exceed ${maxLength} characters.`);
  }
  if (requireUppercase && !checks.uppercase) {
    errors.push('Password must contain at least one uppercase letter.');
  }
  if (requireLowercase && !checks.lowercase) {
    errors.push('Password must contain at least one lowercase letter.');
  }
  if (mustHaveDigits && !checks.digits) {
    errors.push('Password must contain at least one digit.');
  }
  if (requireSpecialChars && !checks.specialChars) {
    errors.push('Password must contain at least one special character.');
  }
  if (!allowSpaces && !checks.noSpaces) {
    errors.push('Password must not contain spaces.');
  }

  return {
    valid: errors.length === 0,
    errors,
    strength: getPasswordStrength(value),
    checks,
  };
}

/**
 * Checks whether a password satisfies the configured validation rules.
 *
 * @param {unknown} value
 * @param {object} [options]
 * @returns {boolean}
 */
function isPassword(value, options) {
  return validatePassword(value, options).valid;
}

/**
 * Alias for {@link isPassword}.
 *
 * @param {unknown} value
 * @param {object} [options]
 * @returns {boolean}
 */
function isStrongPassword(value, options) {
  return isPassword(value, options);
}

exports.getPasswordStrength = getPasswordStrength;
exports.validatePassword = validatePassword;
exports.isPassword = isPassword;
exports.isStrongPassword = isStrongPassword;
