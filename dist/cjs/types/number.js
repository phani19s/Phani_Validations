'use strict';

const { BaseSchema } = require('../core/schema.js');
const { isNumber } = require('../validators/characters.js');
const { ERROR_CODES, DEFAULT_MESSAGES, getValueType } = require('../utils/messages.js');
const { createNumberMinRule, createNumberMaxRule, createNumberGtRule, createNumberLtRule, createNumberBetweenRule, createPositiveRule, createNegativeRule, createNonnegativeRule, createNonpositiveRule, createZeroRule, createNonZeroRule, createIntegerRule, createFloatRule, createSafeIntegerRule, createEvenRule, createOddRule, createFiniteRule, createMultipleOfRule, createMinDecimalsRule, createMaxDecimalsRule, createDecimalsRangeRule, createPortRule, createPercentageRule, createNumberOneOfRule, createNumberNotOneOfRule } = require('../rules/number.js');

/**
 * Safely coerces numeric strings (e.g. "-42.5") into finite numbers, leaving invalid values untouched.
 *
 * @param {unknown} val
 * @returns {unknown}
 */
function coerceToNumber(val) {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed.length > 0 && isNumber(trimmed)) {
      return Number(trimmed);
    }
  }
  return val;
}

class NumberSchema extends BaseSchema {
  /**
   * @param {string | { message?: string, coerce?: boolean }} [messageOrOptions]
   */
  constructor(messageOrOptions) {
    super();
    if (typeof messageOrOptions === 'string') {
      this._typeMessage = messageOrOptions;
    } else if (messageOrOptions && typeof messageOrOptions === 'object') {
      this._typeMessage = messageOrOptions.message;
      if (messageOrOptions.coerce) {
        this._coercing = true;
        this._preTransforms.push(coerceToNumber);
      }
    }
  }

  _clone() {
    const copy = new NumberSchema(this._typeMessage);
    return this._copyBaseState(copy);
  }

  _validateTypeSync(value, ctx) {
    if (this._coercing && this._explicitRequired && typeof value === 'string' && value.trim() === '') {
      ctx.addIssue({
        code: ERROR_CODES.REQUIRED,
        message: this._requiredMessage || DEFAULT_MESSAGES.required(),
      });
      return { valid: false, value };
    }

    if (typeof value !== 'number' || Number.isNaN(value)) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TYPE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidType('number', getValueType(value)),
      });
      return { valid: false, value };
    }
    return { valid: true, value };
  }

  /**
   * Converts numeric strings (like `"25"` or `"-10.5"`) into JS numbers before validation.
   * Pass `false` to disable coercion on a cloned schema.
   *
   * @param {boolean} [enabled=true]
   */
  coerce(enabled = true) {
    const next = this._clone();
    if (!enabled) {
      next._coercing = false;
      next._preTransforms = next._preTransforms.filter((fn) => fn !== coerceToNumber);
      return next;
    }
    if (!next._coercing) {
      next._coercing = true;
      next._preTransforms.unshift(coerceToNumber);
    }
    return next;
  }

  min(limit, message) {
    return this._addRule(createNumberMinRule(limit, message));
  }

  minValue(limit, message) {
    return this.min(limit, message);
  }

  gte(limit, message) {
    return this.min(limit, message);
  }

  max(limit, message) {
    return this._addRule(createNumberMaxRule(limit, message));
  }

  maxValue(limit, message) {
    return this.max(limit, message);
  }

  lte(limit, message) {
    return this.max(limit, message);
  }

  gt(limit, message) {
    return this._addRule(createNumberGtRule(limit, message));
  }

  lt(limit, message) {
    return this._addRule(createNumberLtRule(limit, message));
  }

  between(min, max, message) {
    return this._addRule(createNumberBetweenRule(min, max, message));
  }

  range(min, max, message) {
    return this.between(min, max, message);
  }

  positive(message) {
    return this._addRule(createPositiveRule(message));
  }

  negative(message) {
    return this._addRule(createNegativeRule(message));
  }

  nonnegative(message) {
    return this._addRule(createNonnegativeRule(message));
  }

  nonpositive(message) {
    return this._addRule(createNonpositiveRule(message));
  }

  zero(message) {
    return this._addRule(createZeroRule(message));
  }

  nonZero(message) {
    return this._addRule(createNonZeroRule(message));
  }

  integer(message) {
    return this._addRule(createIntegerRule(message));
  }

  int(message) {
    return this.integer(message);
  }

  float(message) {
    return this._addRule(createFloatRule(message));
  }

  decimal(message) {
    return this.float(message);
  }

  safeInteger(message) {
    return this._addRule(createSafeIntegerRule(message));
  }

  even(message) {
    return this._addRule(createEvenRule(message));
  }

  odd(message) {
    return this._addRule(createOddRule(message));
  }

  finite(message) {
    return this._addRule(createFiniteRule(message));
  }

  multipleOf(factor, message) {
    return this._addRule(createMultipleOfRule(factor, message));
  }

  step(factor, message) {
    return this.multipleOf(factor, message);
  }

  /**
   * Controls whether decimal (non-integer) numbers are allowed.
   * - `isDecimal(false)` enforces integer-only values.
   * - `isDecimal(true)` allows decimal values (returns an immutable clone).
   *
   * @param {boolean} [allowed=true]
   * @param {string} [message]
   */
  isDecimal(allowed = true, message) {
    if (allowed === false) {
      return this.integer(message || 'Decimal values are not allowed');
    }
    return this._clone();
  }

  /**
   * Controls whether negative numbers are allowed.
   * - `isNegative(false)` rejects negative numbers (`>= 0`).
   * - `isNegative(true)` allows negative numbers (returns an immutable clone).
   *
   * @param {boolean} [allowed=true]
   * @param {string} [message]
   */
  isNegative(allowed = true, message) {
    if (allowed === false) {
      return this.nonnegative(message || 'Negative numbers are not allowed');
    }
    return this._clone();
  }

  minDecimals(places, message) {
    return this._addRule(createMinDecimalsRule(places, message));
  }

  minDecimalValue(places, message) {
    return this.minDecimals(places, message);
  }

  maxDecimals(places, message) {
    return this._addRule(createMaxDecimalsRule(places, message));
  }

  maxDecimalValue(places, message) {
    return this.maxDecimals(places, message);
  }

  decimals(minPlaces, maxPlaces, message) {
    if (typeof maxPlaces === 'string' || maxPlaces === undefined) {
      return this._addRule(createDecimalsRangeRule(minPlaces, minPlaces, maxPlaces));
    }
    return this._addRule(createDecimalsRangeRule(minPlaces, maxPlaces, message));
  }

  port(message) {
    return this._addRule(createPortRule(message));
  }

  percentage(message) {
    return this._addRule(createPercentageRule(message));
  }

  oneOf(allowedValues, message) {
    return this._addRule(createNumberOneOfRule(allowedValues, message));
  }

  notOneOf(disallowedValues, message) {
    return this._addRule(createNumberNotOneOfRule(disallowedValues, message));
  }
}

exports.NumberSchema = NumberSchema;
