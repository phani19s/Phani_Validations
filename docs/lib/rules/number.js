import { ERROR_CODES, DEFAULT_MESSAGES } from '../utils/messages.js';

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

export function createNumberMinRule(min, message) {
  return {
    name: 'min',
    code: ERROR_CODES.TOO_SMALL,
    message: message || DEFAULT_MESSAGES.numberMin(min),
    validate: (value) => value >= min,
  };
}

export function createNumberMaxRule(max, message) {
  return {
    name: 'max',
    code: ERROR_CODES.TOO_BIG,
    message: message || DEFAULT_MESSAGES.numberMax(max),
    validate: (value) => value <= max,
  };
}

export function createNumberGtRule(limit, message) {
  return {
    name: 'gt',
    code: ERROR_CODES.TOO_SMALL,
    message: message || DEFAULT_MESSAGES.numberGt(limit),
    validate: (value) => value > limit,
  };
}

export function createNumberLtRule(limit, message) {
  return {
    name: 'lt',
    code: ERROR_CODES.TOO_BIG,
    message: message || DEFAULT_MESSAGES.numberLt(limit),
    validate: (value) => value < limit,
  };
}

export function createNumberBetweenRule(min, max, message) {
  return {
    name: 'between',
    code: ERROR_CODES.TOO_SMALL,
    message: message || DEFAULT_MESSAGES.numberBetween(min, max),
    validate: (value) => value >= min && value <= max,
  };
}

export function createPositiveRule(message) {
  return {
    name: 'positive',
    code: ERROR_CODES.NOT_POSITIVE,
    message: message || DEFAULT_MESSAGES.positive(),
    validate: (value) => value > 0,
  };
}

export function createNegativeRule(message) {
  return {
    name: 'negative',
    code: ERROR_CODES.NOT_NEGATIVE,
    message: message || DEFAULT_MESSAGES.negative(),
    validate: (value) => value < 0,
  };
}

export function createNonnegativeRule(message) {
  return {
    name: 'nonnegative',
    code: ERROR_CODES.NOT_NONNEGATIVE,
    message: message || DEFAULT_MESSAGES.nonnegative(),
    validate: (value) => value >= 0,
  };
}

export function createNonpositiveRule(message) {
  return {
    name: 'nonpositive',
    code: ERROR_CODES.NOT_NONPOSITIVE,
    message: message || DEFAULT_MESSAGES.nonpositive(),
    validate: (value) => value <= 0,
  };
}

export function createZeroRule(message) {
  return {
    name: 'zero',
    code: ERROR_CODES.NOT_ZERO,
    message: message || DEFAULT_MESSAGES.zero(),
    validate: (value) => value === 0,
  };
}

export function createNonZeroRule(message) {
  return {
    name: 'nonZero',
    code: ERROR_CODES.NOT_NONZERO,
    message: message || DEFAULT_MESSAGES.nonZero(),
    validate: (value) => value !== 0,
  };
}

export function createIntegerRule(message) {
  return {
    name: 'integer',
    code: ERROR_CODES.NOT_INTEGER,
    message: message || DEFAULT_MESSAGES.integer(),
    validate: (value) => Number.isInteger(value),
  };
}

export function createFloatRule(message) {
  return {
    name: 'float',
    code: ERROR_CODES.NOT_FLOAT,
    message: message || DEFAULT_MESSAGES.float(),
    validate: (value) => Number.isFinite(value) && !Number.isInteger(value),
  };
}

export function createSafeIntegerRule(message) {
  return {
    name: 'safeInteger',
    code: ERROR_CODES.NOT_SAFE_INTEGER,
    message: message || DEFAULT_MESSAGES.safeInteger(),
    validate: (value) => Number.isSafeInteger(value),
  };
}

export function createEvenRule(message) {
  return {
    name: 'even',
    code: ERROR_CODES.NOT_EVEN,
    message: message || DEFAULT_MESSAGES.even(),
    validate: (value) => Number.isInteger(value) && value % 2 === 0,
  };
}

export function createOddRule(message) {
  return {
    name: 'odd',
    code: ERROR_CODES.NOT_ODD,
    message: message || DEFAULT_MESSAGES.odd(),
    validate: (value) => Number.isInteger(value) && Math.abs(value % 2) === 1,
  };
}

export function createFiniteRule(message) {
  return {
    name: 'finite',
    code: ERROR_CODES.NOT_FINITE,
    message: message || DEFAULT_MESSAGES.finite(),
    validate: (value) => Number.isFinite(value),
  };
}

export function createMultipleOfRule(factor, message) {
  return {
    name: 'multipleOf',
    code: ERROR_CODES.NOT_MULTIPLE_OF,
    message: message || DEFAULT_MESSAGES.multipleOf(factor),
    validate: (value) => isMultipleOf(value, factor),
  };
}

export function createMinDecimalsRule(places, message) {
  return {
    name: 'minDecimals',
    code: ERROR_CODES.TOO_FEW_DECIMALS,
    message: message || DEFAULT_MESSAGES.minDecimals(places),
    validate: (value, ctx) => Number.isFinite(value) && countDecimalsWithContext(value, ctx) >= places,
  };
}

export function createMaxDecimalsRule(places, message) {
  return {
    name: 'maxDecimals',
    code: ERROR_CODES.TOO_MANY_DECIMALS,
    message: message || DEFAULT_MESSAGES.maxDecimals(places),
    validate: (value, ctx) => Number.isFinite(value) && countDecimalsWithContext(value, ctx) <= places,
  };
}

export function createDecimalsRangeRule(minPlaces, maxPlaces, message) {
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

export function createPortRule(message) {
  return {
    name: 'port',
    code: ERROR_CODES.INVALID_PORT,
    message: message || DEFAULT_MESSAGES.invalidPort(),
    validate: (value) => Number.isInteger(value) && value >= 1 && value <= 65535,
  };
}

export function createPercentageRule(message) {
  return {
    name: 'percentage',
    code: ERROR_CODES.INVALID_PERCENTAGE,
    message: message || DEFAULT_MESSAGES.invalidPercentage(),
    validate: (value) => Number.isFinite(value) && value >= 0 && value <= 100,
  };
}

export function createNumberOneOfRule(allowedValues, message) {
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

export function createNumberNotOneOfRule(disallowedValues, message) {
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
