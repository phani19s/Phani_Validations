'use strict';

const { BaseSchema } = require('../core/schema.js');
const { ERROR_CODES, DEFAULT_MESSAGES, getValueType } = require('../utils/messages.js');

class TupleSchema extends BaseSchema {
  /**
   * @param {BaseSchema[]} itemSchemas - Ordered schemas for each tuple position.
   * @param {string} [message] - Optional custom error message.
   */
  constructor(itemSchemas, message) {
    super();
    if (!Array.isArray(itemSchemas)) {
      throw new TypeError('v.tuple() requires an array of schemas');
    }
    for (const schema of itemSchemas) {
      if (!(schema instanceof BaseSchema)) {
        throw new TypeError('All entries in v.tuple() must be valid schema instances');
      }
    }
    this.items = [...itemSchemas];
    this._typeMessage = message;
  }

  _clone() {
    const copy = new TupleSchema(this.items, this._typeMessage);
    return this._copyBaseState(copy);
  }

  _validateTypeSync(value, ctx) {
    if (!Array.isArray(value)) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TYPE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidType('tuple', getValueType(value)),
      });
      return { valid: false, value };
    }

    if (value.length !== this.items.length) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TUPLE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidTupleLength(this.items.length),
      });
    }

    const parsed = [];
    const count = Math.min(value.length, this.items.length);
    for (let i = 0; i < count; i += 1) {
      parsed.push(this.items[i]._runSync(value[i], ctx.child(i, value)));
    }

    return { valid: true, value: parsed };
  }

  async _validateTypeAsync(value, ctx) {
    if (!Array.isArray(value)) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TYPE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidType('tuple', getValueType(value)),
      });
      return { valid: false, value };
    }

    if (value.length !== this.items.length) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TUPLE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidTupleLength(this.items.length),
      });
    }

    const parsed = [];
    const count = Math.min(value.length, this.items.length);
    for (let i = 0; i < count; i += 1) {
      parsed.push(await this.items[i]._runAsync(value[i], ctx.child(i, value)));
    }

    return { valid: true, value: parsed };
  }
}

exports.TupleSchema = TupleSchema;
