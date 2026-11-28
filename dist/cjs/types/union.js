'use strict';

const { BaseSchema } = require('../core/schema.js');
const { ValidationContext } = require('../core/context.js');
const { ERROR_CODES, DEFAULT_MESSAGES } = require('../utils/messages.js');

class UnionSchema extends BaseSchema {
  /**
   * @param {BaseSchema[]} schemas - Candidate schemas (value is valid if any matches).
   * @param {string} [message] - Optional custom error message when none match.
   */
  constructor(schemas, message) {
    super();
    if (!Array.isArray(schemas) || schemas.length < 2) {
      throw new TypeError('v.union() requires an array of at least 2 schemas');
    }
    for (const schema of schemas) {
      if (!(schema instanceof BaseSchema)) {
        throw new TypeError('All entries in v.union() must be valid schema instances');
      }
    }
    this.options = [...schemas];
    this._typeMessage = message;
  }

  _clone() {
    const copy = new UnionSchema(this.options, this._typeMessage);
    return this._copyBaseState(copy);
  }

  _validateTypeSync(value, ctx) {
    for (const candidate of this.options) {
      const trialErrors = [];
      const trialCtx = new ValidationContext({
        rootData: ctx.rootData,
        parent: ctx.parent,
        path: [...ctx.pathArray],
        errors: trialErrors,
        isAsync: false,
      });
      const parsed = candidate._runSync(value, trialCtx);
      if (trialErrors.length === 0) {
        return { valid: true, value: parsed };
      }
    }

    ctx.addIssue({
      code: ERROR_CODES.INVALID_UNION,
      message: this._typeMessage || DEFAULT_MESSAGES.invalidUnion(),
    });
    return { valid: false, value };
  }

  async _validateTypeAsync(value, ctx) {
    for (const candidate of this.options) {
      const trialErrors = [];
      const trialCtx = new ValidationContext({
        rootData: ctx.rootData,
        parent: ctx.parent,
        path: [...ctx.pathArray],
        errors: trialErrors,
        isAsync: true,
      });
      const parsed = await candidate._runAsync(value, trialCtx);
      if (trialErrors.length === 0) {
        return { valid: true, value: parsed };
      }
    }

    ctx.addIssue({
      code: ERROR_CODES.INVALID_UNION,
      message: this._typeMessage || DEFAULT_MESSAGES.invalidUnion(),
    });
    return { valid: false, value };
  }
}

exports.UnionSchema = UnionSchema;
