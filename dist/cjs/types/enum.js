'use strict';

const { BaseSchema } = require('../core/schema.js');
const { ERROR_CODES, DEFAULT_MESSAGES } = require('../utils/messages.js');

class EnumSchema extends BaseSchema {
  /**
   * @param {readonly unknown[]} values - Allowed enum values.
   * @param {string} [message] - Optional custom error message.
   */
  constructor(values, message) {
    super();
    if (!Array.isArray(values) || values.length === 0) {
      throw new TypeError('v.enum() requires a non-empty array of allowed values');
    }
    this.values = [...values];
    this._typeMessage = message;
  }

  _clone() {
    const copy = new EnumSchema(this.values, this._typeMessage);
    return this._copyBaseState(copy);
  }

  _validateTypeSync(value, ctx) {
    if (!this.values.includes(value)) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_ENUM_VALUE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidEnum(this.values),
      });
      return { valid: false, value };
    }
    return { valid: true, value };
  }
}

exports.EnumSchema = EnumSchema;
