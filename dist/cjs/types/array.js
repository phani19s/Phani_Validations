'use strict';

const { BaseSchema } = require('../core/schema.js');
const { ERROR_CODES, DEFAULT_MESSAGES, getValueType } = require('../utils/messages.js');
const { createArrayMinRule, createArrayMaxRule, createArrayLengthRule, createArrayNonemptyRule, createArrayUniqueRule, createArrayIncludesRule, createArrayExcludesRule, createArrayEveryRule, createArraySomeRule } = require('../rules/array.js');

class ArraySchema extends BaseSchema {
  /**
   * @param {BaseSchema} [itemSchema] - Optional schema for validating each array element.
   * @param {string} [message] - Optional custom type error message.
   */
  constructor(itemSchema = null, message = undefined) {
    super();
    if (itemSchema !== null && !(itemSchema instanceof BaseSchema)) {
      throw new TypeError('Array item schema must be a valid schema instance');
    }
    this._itemSchema = itemSchema;
    this._typeMessage = message;
  }

  _clone() {
    const copy = new ArraySchema(this._itemSchema, this._typeMessage);
    return this._copyBaseState(copy);
  }

  /**
   * Sets or replaces the schema used to validate every item in the array.
   *
   * @param {BaseSchema} itemSchema
   * @returns {ArraySchema}
   */
  of(itemSchema) {
    if (!(itemSchema instanceof BaseSchema)) {
      throw new TypeError('array.of() requires a valid schema instance');
    }
    const next = this._clone();
    next._itemSchema = itemSchema;
    return next;
  }

  min(length, message) {
    return this._addRule(createArrayMinRule(length, message));
  }

  minItems(length, message) {
    return this.min(length, message);
  }

  max(length, message) {
    return this._addRule(createArrayMaxRule(length, message));
  }

  maxItems(length, message) {
    return this.max(length, message);
  }

  length(exactLength, message) {
    return this._addRule(createArrayLengthRule(exactLength, message));
  }

  nonempty(message) {
    return this._addRule(createArrayNonemptyRule(message));
  }

  unique(messageOrSelector, maybeMessage) {
    return this._addRule(createArrayUniqueRule(messageOrSelector, maybeMessage));
  }

  includes(expectedItem, message) {
    return this._addRule(createArrayIncludesRule(expectedItem, message));
  }

  excludes(forbiddenItem, message) {
    return this._addRule(createArrayExcludesRule(forbiddenItem, message));
  }

  every(predicate, message) {
    return this._addRule(createArrayEveryRule(predicate, message));
  }

  some(predicate, message) {
    return this._addRule(createArraySomeRule(predicate, message));
  }

  _validateTypeSync(value, ctx) {
    if (!Array.isArray(value)) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TYPE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidType('array', getValueType(value)),
      });
      return { valid: false, value };
    }

    if (!this._itemSchema) {
      return { valid: true, value: [...value] };
    }

    const parsed = [];
    for (let i = 0; i < value.length; i += 1) {
      const childCtx = ctx.child(i, value);
      parsed.push(this._itemSchema._runSync(value[i], childCtx));
    }

    return { valid: true, value: parsed };
  }

  async _validateTypeAsync(value, ctx) {
    if (!Array.isArray(value)) {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TYPE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidType('array', getValueType(value)),
      });
      return { valid: false, value };
    }

    if (!this._itemSchema) {
      return { valid: true, value: [...value] };
    }

    const parsed = [];
    for (let i = 0; i < value.length; i += 1) {
      const childCtx = ctx.child(i, value);
      parsed.push(await this._itemSchema._runAsync(value[i], childCtx));
    }

    return { valid: true, value: parsed };
  }
}

exports.ArraySchema = ArraySchema;
