'use strict';

const { BaseSchema } = require('../core/schema.js');
const { ERROR_CODES, DEFAULT_MESSAGES, getValueType } = require('../utils/messages.js');

/**
 * Safely coerces common boolean representations (`"true"`, `"false"`, `"1"`, `"0"`, `1`, `0`).
 *
 * @param {unknown} val
 * @returns {unknown}
 */
function coerceToBoolean(val) {
  if (typeof val === 'boolean') return val;
  if (val === 1 || val === '1') return true;
  if (val === 0 || val === '0') return false;
  if (typeof val === 'string') {
    const normalized = val.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  return val;
}

class BooleanSchema extends BaseSchema {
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
        this._preTransforms.push(coerceToBoolean);
      }
    }
  }

  _clone() {
    const copy = new BooleanSchema(this._typeMessage);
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

    if (typeof value !== 'boolean') {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TYPE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidType('boolean', getValueType(value)),
      });
      return { valid: false, value };
    }
    return { valid: true, value };
  }

  /**
   * Coerces `"true"`, `"false"`, `"1"`, `"0"`, `1`, `0` into booleans before validation.
   * Pass `false` to disable coercion on a cloned schema.
   *
   * @param {boolean} [enabled=true]
   */
  coerce(enabled = true) {
    const next = this._clone();
    if (!enabled) {
      next._coercing = false;
      next._preTransforms = next._preTransforms.filter((fn) => fn !== coerceToBoolean);
      return next;
    }
    if (!next._coercing) {
      next._coercing = true;
      next._preTransforms.unshift(coerceToBoolean);
    }
    return next;
  }

  isTrue(message) {
    return this._addRule({
      name: 'isTrue',
      code: ERROR_CODES.EXPECTED_TRUE,
      message: message || DEFAULT_MESSAGES.expectedTrue(),
      validate: (value) => value === true,
    });
  }

  truthy(message) {
    return this.isTrue(message);
  }

  isFalse(message) {
    return this._addRule({
      name: 'isFalse',
      code: ERROR_CODES.EXPECTED_FALSE,
      message: message || DEFAULT_MESSAGES.expectedFalse(),
      validate: (value) => value === false,
    });
  }
}

exports.BooleanSchema = BooleanSchema;
