'use strict';

const { BaseSchema } = require('../core/schema.js');

class AnySchema extends BaseSchema {
  constructor() {
    super();
    this._isAny = true;
  }

  _clone() {
    const copy = new AnySchema();
    return this._copyBaseState(copy);
  }

  _validateTypeSync(value) {
    return { valid: true, value };
  }
}

exports.AnySchema = AnySchema;
