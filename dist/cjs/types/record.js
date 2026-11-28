'use strict';

const { BaseSchema } = require('../core/schema.js');
const { ERROR_CODES, DEFAULT_MESSAGES, getValueType } = require('../utils/messages.js');

function isPlainObject(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date) &&
    !(value instanceof RegExp)
  );
}

class RecordSchema extends BaseSchema {
  /**
   * Supports both `v.record(valueSchema)` and `v.record(keySchema, valueSchema)`.
   *
   * @param {BaseSchema} keyOrValueSchema
   * @param {BaseSchema} [maybeValueSchema]
   * @param {string} [message]
   */
  constructor(keyOrValueSchema, maybeValueSchema, message) {
    super();
    if (maybeValueSchema instanceof BaseSchema) {
      if (!(keyOrValueSchema instanceof BaseSchema)) {
        throw new TypeError('v.record() keySchema must be a valid schema instance');
      }
      this.keySchema = keyOrValueSchema;
      this.valueSchema = maybeValueSchema;
      this._typeMessage = message;
    } else {
      if (!(keyOrValueSchema instanceof BaseSchema)) {
        throw new TypeError('v.record() requires a valid valueSchema instance');
      }
      this.keySchema = null;
      this.valueSchema = keyOrValueSchema;
      this._typeMessage = typeof maybeValueSchema === 'string' ? maybeValueSchema : message;
    }
  }

  _clone() {
    const copy = this.keySchema
      ? new RecordSchema(this.keySchema, this.valueSchema, this._typeMessage)
      : new RecordSchema(this.valueSchema, this._typeMessage);
    return this._copyBaseState(copy);
  }

  _validateTypeSync(value, ctx) {
    if (!isPlainObject(value)) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TYPE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidType('object', getValueType(value)),
      });
      return { valid: false, value };
    }

    const parsed = {};
    for (const [key, val] of Object.entries(value)) {
      const childCtx = ctx.child(key, value);
      const parsedKey = this.keySchema ? this.keySchema._runSync(key, childCtx) : key;
      parsed[String(parsedKey)] = this.valueSchema._runSync(val, childCtx);
    }

    return { valid: true, value: parsed };
  }

  async _validateTypeAsync(value, ctx) {
    if (!isPlainObject(value)) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TYPE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidType('object', getValueType(value)),
      });
      return { valid: false, value };
    }

    const parsed = {};
    for (const [key, val] of Object.entries(value)) {
      const childCtx = ctx.child(key, value);
      const parsedKey = this.keySchema ? await this.keySchema._runAsync(key, childCtx) : key;
      parsed[String(parsedKey)] = await this.valueSchema._runAsync(val, childCtx);
    }

    return { valid: true, value: parsed };
  }
}

exports.RecordSchema = RecordSchema;
