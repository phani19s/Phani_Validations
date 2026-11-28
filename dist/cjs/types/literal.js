'use strict';

const { BaseSchema } = require('../core/schema.js');
const { ERROR_CODES, DEFAULT_MESSAGES } = require('../utils/messages.js');

class LiteralSchema extends BaseSchema {
  /**
   * @param {string | number | boolean | null | undefined} expectedValue
   * @param {string} [message]
   */
  constructor(expectedValue, message) {
    super();
    this.value = expectedValue;
    this._typeMessage = message;
    if (expectedValue === null) {
      this._nullable = true;
    }
    if (expectedValue === undefined) {
      this._optional = true;
    }
  }

  _clone() {
    const copy = new LiteralSchema(this.value, this._typeMessage);
    return this._copyBaseState(copy);
  }

  _validateTypeSync(value, ctx) {
    if (!Object.is(value, this.value)) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_LITERAL,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidLiteral(this.value),
      });
      return { valid: false, value };
    }
    return { valid: true, value };
  }
}

exports.LiteralSchema = LiteralSchema;
