'use strict';

const { ERROR_CODES, DEFAULT_MESSAGES } = require('../utils/messages.js');

/**
 * Counts the number of digits after the decimal point for a finite number,
 * including scientific notation (e.g. 1e-5 -> 5, 1.25e-2 -> 4).
 *
 * @param {number} value
 * @returns {number}
 */
function countDecimals(value) {
  if (!Number.isFinite(value) || Number.isInteger(value)) {
    return 0;
  }
  const str = String(value).toLowerCase();
  if (str.includes('e')) {
    const [mantissa, expStr] = str.split('e');
    const exp = parseInt(expStr, 10);
    const fracLen = (mantissa.split('.')[1] || '').length;
    return Math.max(0, fracLen - exp);
  }
  return (str.split('.')[1] || '').length;
}

/**
 * Counts decimal places using the raw string input when coerced (preserving trailing zeros like "5.10"),
 * falling back to numeric decimal counting for JS numbers.
 *
 * @param {number} value
 * @param {import('../core/context.js').ValidationContext} [ctx]
 * @returns {number}
 */
function countDecimalsWithContext(value, ctx) {
  if (ctx && typeof ctx.rawValue === 'string') {
    const trimmed = ctx.rawValue.trim().toLowerCase();
    if (!trimmed.includes('e')) {
      const dotIdx = trimmed.indexOf('.');
      return dotIdx === -1 ? 0 : trimmed.slice(dotIdx + 1).length;
    }
  }
  return countDecimals(value);
}

/**
 * Floating-point-safe multipleOf check (handles decimal factors like 0.01 or 0.1 accurately).
 *
 * @param {number} value
 * @param {number} factor
 * @returns {boolean}
 */
function isMultipleOf(value, factor) {
  if (!Number.isFinite(value) || !Number.isFinite(factor) || factor === 0) {
    return false;
  }
  const maxDecimals = Math.max(countDecimals(value), countDecimals(factor));

  if (maxDecimals === 0) {
    return value % factor === 0;
  }

  const scale = Math.pow(10, maxDecimals);
  const scaledValue = Math.round(value * scale);
  const scaledFactor = Math.round(factor * scale);
  if (scaledFactor === 0) {
    return false;
  }
  return scaledValue % scaledFactor === 0;
}

function createNumberMinRule(min, message) {
  return {
    name: 'min',
    code: ERROR_CODES.TOO_SMALL,
    message: message || DEFAULT_MESSAGES.numberMin(min),
    validate: (value) => value >= min,
  };
}

function createNumberMaxRule(max, message) {
  return {
    name: 'max',
    code: ERROR_CODES.TOO_BIG,
    message: message || DEFAULT_MESSAGES.numberMax(max),
    validate: (value) => value <= max,
  };
}

function createNumberGtRule(limit, message) {
  return {
    name: 'gt',
    code: ERROR_CODES.TOO_SMALL,
    message: message || DEFAULT_MESSAGES.numberGt(limit),
    validate: (value) => value > limit,
  };
}

function createNumberLtRule(limit, message) {
  return {
    name: 'lt',
    code: ERROR_CODES.TOO_BIG,
    message: message || DEFAULT_MESSAGES.numberLt(limit),
    validate: (value) => value < limit,
  };
}

function createNumberBetweenRule(min, max, message) {
  return {
    name: 'between',
    code: ERROR_CODES.TOO_SMALL,
    message: message || DEFAULT_MESSAGES.numberBetween(min, max),
    validate: (value) => value >= min && value <= max,
  };
}

function createPositiveRule(message) {
  return {
    name: 'positive',
    code: ERROR_CODES.NOT_POSITIVE,
    message: message || DEFAULT_MESSAGES.positive(),
    validate: (value) => value > 0,
  };
}

function createNegativeRule(message) {
  return {
    name: 'negative',
    code: ERROR_CODES.NOT_NEGATIVE,
    message: message || DEFAULT_MESSAGES.negative(),
    validate: (value) => value < 0,
  };
}

function createNonnegativeRule(message) {
  return {
    name: 'nonnegative',
    code: ERROR_CODES.NOT_NONNEGATIVE,
    message: message || DEFAULT_MESSAGES.nonnegative(),
    validate: (value) => value >= 0,
  };
}

function createNonpositiveRule(message) {
  return {
    name: 'nonpositive',
    code: ERROR_CODES.NOT_NONPOSITIVE,
    message: message || DEFAULT_MESSAGES.nonpositive(),
    validate: (value) => value <= 0,
  };
}

function createZeroRule(message) {
  return {
    name: 'zero',
    code: ERROR_CODES.NOT_ZERO,
    message: message || DEFAULT_MESSAGES.zero(),
    validate: (value) => value === 0,
  };
}

function createNonZeroRule(message) {
  return {
    name: 'nonZero',
    code: ERROR_CODES.NOT_NONZERO,
    message: message || DEFAULT_MESSAGES.nonZero(),
    validate: (value) => value !== 0,
  };
}

function createIntegerRule(message) {
  return {
    name: 'integer',
    code: ERROR_CODES.NOT_INTEGER,
    message: message || DEFAULT_MESSAGES.integer(),
    validate: (value) => Number.isInteger(value),
  };
}

function createFloatRule(message) {
  return {
    name: 'float',
    code: ERROR_CODES.NOT_FLOAT,
    message: message || DEFAULT_MESSAGES.float(),
    validate: (value) => Number.isFinite(value) && !Number.isInteger(value),
  };
}

function createSafeIntegerRule(message) {
  return {
    name: 'safeInteger',
    code: ERROR_CODES.NOT_SAFE_INTEGER,
    message: message || DEFAULT_MESSAGES.safeInteger(),
    validate: (value) => Number.isSafeInteger(value),
  };
}

function createEvenRule(message) {
  return {
    name: 'even',
    code: ERROR_CODES.NOT_EVEN,
    message: message || DEFAULT_MESSAGES.even(),
    validate: (value) => Number.isInteger(value) && value % 2 === 0,
  };
}

function createOddRule(message) {
  return {
    name: 'odd',
    code: ERROR_CODES.NOT_ODD,
    message: message || DEFAULT_MESSAGES.odd(),
    validate: (value) => Number.isInteger(value) && Math.abs(value % 2) === 1,
  };
}

function createFiniteRule(message) {
  return {
    name: 'finite',
    code: ERROR_CODES.NOT_FINITE,
    message: message || DEFAULT_MESSAGES.finite(),
    validate: (value) => Number.isFinite(value),
  };
}

function createMultipleOfRule(factor, message) {
  return {
    name: 'multipleOf',
    code: ERROR_CODES.NOT_MULTIPLE_OF,
    message: message || DEFAULT_MESSAGES.multipleOf(factor),
    validate: (value) => isMultipleOf(value, factor),
  };
}

function createMinDecimalsRule(places, message) {
  return {
    name: 'minDecimals',
    code: ERROR_CODES.TOO_FEW_DECIMALS,
    message: message || DEFAULT_MESSAGES.minDecimals(places),
    validate: (value, ctx) => Number.isFinite(value) && countDecimalsWithContext(value, ctx) >= places,
  };
}

function createMaxDecimalsRule(places, message) {
  return {
    name: 'maxDecimals',
    code: ERROR_CODES.TOO_MANY_DECIMALS,
    message: message || DEFAULT_MESSAGES.maxDecimals(places),
    validate: (value, ctx) => Number.isFinite(value) && countDecimalsWithContext(value, ctx) <= places,
  };
}

function createDecimalsRangeRule(minPlaces, maxPlaces, message) {
  return {
    name: 'decimals',
    code: ERROR_CODES.TOO_MANY_DECIMALS,
    message: message || DEFAULT_MESSAGES.decimalsRange(minPlaces, maxPlaces),
    validate: (value, ctx) => {
      if (!Number.isFinite(value)) return false;
      const decimals = countDecimalsWithContext(value, ctx);
      return decimals >= minPlaces && decimals <= maxPlaces;
    },
  };
}

function createPortRule(message) {
  return {
    name: 'port',
    code: ERROR_CODES.INVALID_PORT,
    message: message || DEFAULT_MESSAGES.invalidPort(),
    validate: (value) => Number.isInteger(value) && value >= 1 && value <= 65535,
  };
}

function createPercentageRule(message) {
  return {
    name: 'percentage',
    code: ERROR_CODES.INVALID_PERCENTAGE,
    message: message || DEFAULT_MESSAGES.invalidPercentage(),
    validate: (value) => Number.isFinite(value) && value >= 0 && value <= 100,
  };
}

function createNumberOneOfRule(allowedValues, message) {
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

function createNumberNotOneOfRule(disallowedValues, message) {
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

exports.createNumberMinRule = createNumberMinRule;
exports.createNumberMaxRule = createNumberMaxRule;
exports.createNumberGtRule = createNumberGtRule;
exports.createNumberLtRule = createNumberLtRule;
exports.createNumberBetweenRule = createNumberBetweenRule;
exports.createPositiveRule = createPositiveRule;
exports.createNegativeRule = createNegativeRule;
exports.createNonnegativeRule = createNonnegativeRule;
exports.createNonpositiveRule = createNonpositiveRule;
exports.createZeroRule = createZeroRule;
exports.createNonZeroRule = createNonZeroRule;
exports.createIntegerRule = createIntegerRule;
exports.createFloatRule = createFloatRule;
exports.createSafeIntegerRule = createSafeIntegerRule;
exports.createEvenRule = createEvenRule;
exports.createOddRule = createOddRule;
exports.createFiniteRule = createFiniteRule;
exports.createMultipleOfRule = createMultipleOfRule;
exports.createMinDecimalsRule = createMinDecimalsRule;
exports.createMaxDecimalsRule = createMaxDecimalsRule;
exports.createDecimalsRangeRule = createDecimalsRangeRule;
exports.createPortRule = createPortRule;
exports.createPercentageRule = createPercentageRule;
exports.createNumberOneOfRule = createNumberOneOfRule;
exports.createNumberNotOneOfRule = createNumberNotOneOfRule;
