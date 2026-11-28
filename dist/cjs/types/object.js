'use strict';

const { BaseSchema } = require('../core/schema.js');
const { ERROR_CODES, DEFAULT_MESSAGES, getValueType } = require('../utils/messages.js');

/**
 * Checks whether a value is a plain object suitable for ObjectSchema validation.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isPlainObject(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date) &&
    !(value instanceof RegExp)
  );
}

/**
 * Normalizes a keys argument that can be either an array of strings or a `{ key: true }` mask object.
 *
 * @param {string[] | Record<string, boolean>} keys
 * @returns {Set<string>}
 */
function normalizeKeys(keys) {
  if (Array.isArray(keys)) {
    return new Set(keys);
  }
  if (keys && typeof keys === 'object') {
    const selected = new Set();
    for (const [key, enabled] of Object.entries(keys)) {
      if (enabled) {
        selected.add(key);
      }
    }
    return selected;
  }
  throw new TypeError('Expected an array of keys or a boolean key map');
}

class ObjectSchema extends BaseSchema {
  /**
   * @param {Record<string, BaseSchema>} [shape={}]
   * @param {string} [message]
   */
  constructor(shape = {}, message = undefined) {
    super();
    if (!isPlainObject(shape)) {
      throw new TypeError('v.object() requires a plain shape object');
    }
    this.shape = { ...shape };
    this._typeMessage = message;
    this._unknownKeys = 'strip';
    this._strictMessage = undefined;
  }

  _clone() {
    const copy = new ObjectSchema(this.shape, this._typeMessage);
    this._copyBaseState(copy);
    copy._unknownKeys = this._unknownKeys;
    copy._strictMessage = this._strictMessage;
    return copy;
  }

  /**
   * Returns a new ObjectSchema with additional or overridden fields merged into the shape.
   *
   * @param {Record<string, BaseSchema> | ObjectSchema} additionalShape
   * @returns {ObjectSchema}
   */
  extend(additionalShape) {
    const extra = additionalShape instanceof ObjectSchema ? additionalShape.shape : additionalShape;
    if (!isPlainObject(extra)) {
      throw new TypeError('object.extend() requires a shape object or ObjectSchema');
    }
    const next = this._clone();
    next.shape = { ...this.shape, ...extra };
    return next;
  }

  /**
   * Returns a new ObjectSchema containing only the selected keys.
   *
   * @param {string[] | Record<string, boolean>} keys
   * @returns {ObjectSchema}
   */
  pick(keys) {
    const keySet = normalizeKeys(keys);
    const nextShape = {};
    for (const key of Object.keys(this.shape)) {
      if (keySet.has(key)) {
        nextShape[key] = this.shape[key];
      }
    }
    const next = this._clone();
    next.shape = nextShape;
    return next;
  }

  /**
   * Returns a new ObjectSchema excluding the specified keys.
   *
   * @param {string[] | Record<string, boolean>} keys
   * @returns {ObjectSchema}
   */
  omit(keys) {
    const keySet = normalizeKeys(keys);
    const nextShape = {};
    for (const key of Object.keys(this.shape)) {
      if (!keySet.has(key)) {
        nextShape[key] = this.shape[key];
      }
    }
    const next = this._clone();
    next.shape = nextShape;
    return next;
  }

  /**
   * Returns a new ObjectSchema where all properties (or specified properties) are marked `.optional()`.
   *
   * @param {string[] | Record<string, boolean>} [keys]
   * @returns {ObjectSchema}
   */
  partial(keys) {
    const keySet = keys !== undefined ? normalizeKeys(keys) : null;
    const nextShape = {};
    for (const [key, fieldSchema] of Object.entries(this.shape)) {
      if (!keySet || keySet.has(key)) {
        nextShape[key] = fieldSchema.optional();
      } else {
        nextShape[key] = fieldSchema;
      }
    }
    const next = this._clone();
    next.shape = nextShape;
    return next;
  }

  /**
   * Disallows any unknown keys not defined in the object shape.
   *
   * @param {string} [message]
   * @returns {ObjectSchema}
   */
  strict(message) {
    const next = this._clone();
    next._unknownKeys = 'strict';
    if (message !== undefined) {
      next._strictMessage = message;
    }
    return next;
  }

  /**
   * Preserves unknown keys in the validated output object.
   *
   * @returns {ObjectSchema}
   */
  passthrough() {
    const next = this._clone();
    next._unknownKeys = 'passthrough';
    return next;
  }

  /**
   * Alias for `extend()` — merges another ObjectSchema or shape into a new ObjectSchema.
   *
   * @param {Record<string, BaseSchema> | ObjectSchema} other
   * @returns {ObjectSchema}
   */
  merge(other) {
    return this.extend(other);
  }

  /**
   * Marks all properties (or specified properties) as `.required()` (counterpart to `.partial()`).
   *
   * @param {string[] | Record<string, boolean>} [keys]
   * @returns {ObjectSchema}
   */
  requiredKeys(keys) {
    const keySet = keys !== undefined ? normalizeKeys(keys) : null;
    const nextShape = {};
    for (const [key, fieldSchema] of Object.entries(this.shape)) {
      if (!keySet || keySet.has(key)) {
        nextShape[key] = fieldSchema.required();
      } else {
        nextShape[key] = fieldSchema;
      }
    }
    const next = this._clone();
    next.shape = nextShape;
    return next;
  }

  /**
   * Requires the object to contain at least `min` keys.
   *
   * @param {number} min
   * @param {string} [message]
   * @returns {ObjectSchema}
   */
  minKeys(min, message) {
    return this._addRule({
      name: 'minKeys',
      code: ERROR_CODES.TOO_FEW_KEYS,
      message: message || DEFAULT_MESSAGES.minKeys(min),
      validate: (value) => Object.keys(value).length >= min,
    });
  }

  /**
   * Requires the object to contain at most `max` keys.
   *
   * @param {number} max
   * @param {string} [message]
   * @returns {ObjectSchema}
   */
  maxKeys(max, message) {
    return this._addRule({
      name: 'maxKeys',
      code: ERROR_CODES.TOO_MANY_KEYS,
      message: message || DEFAULT_MESSAGES.maxKeys(max),
      validate: (value) => Object.keys(value).length <= max,
    });
  }

  /**
   * Requires the object to contain at least one key.
   *
   * @param {string} [message]
   * @returns {ObjectSchema}
   */
  nonempty(message) {
    return this._addRule({
      name: 'nonempty',
      code: ERROR_CODES.TOO_FEW_KEYS,
      message: message || DEFAULT_MESSAGES.objectNonempty(),
      validate: (value) => Object.keys(value).length > 0,
    });
  }

  _handleUnknownKeys(value, parsed, ctx) {
    const unknownKeys = [];
    for (const key of Object.keys(value)) {
      if (!Object.prototype.hasOwnProperty.call(this.shape, key)) {
        unknownKeys.push(key);
        if (this._unknownKeys === 'passthrough') {
          parsed[key] = value[key];
        }
      }
    }

    if (this._unknownKeys === 'strict' && unknownKeys.length > 0) {
      ctx.addIssue({
        code: ERROR_CODES.UNRECOGNIZED_KEYS,
        message: this._strictMessage || DEFAULT_MESSAGES.unrecognizedKeys(unknownKeys),
      });
    }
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

    for (const [key, fieldSchema] of Object.entries(this.shape)) {
      if (!(fieldSchema instanceof BaseSchema)) {
        throw new TypeError(`Invalid schema definition for object key "${key}"`);
      }
      const childCtx = ctx.child(key, value);
      const hasOwn = Object.prototype.hasOwnProperty.call(value, key);
      const fieldResult = fieldSchema._runSync(value[key], childCtx);
      if (hasOwn || fieldResult !== undefined) {
        parsed[key] = fieldResult;
      }
    }

    this._handleUnknownKeys(value, parsed, ctx);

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

    for (const [key, fieldSchema] of Object.entries(this.shape)) {
      if (!(fieldSchema instanceof BaseSchema)) {
        throw new TypeError(`Invalid schema definition for object key "${key}"`);
      }
      const childCtx = ctx.child(key, value);
      const hasOwn = Object.prototype.hasOwnProperty.call(value, key);
      const fieldResult = await fieldSchema._runAsync(value[key], childCtx);
      if (hasOwn || fieldResult !== undefined) {
        parsed[key] = fieldResult;
      }
    }

    this._handleUnknownKeys(value, parsed, ctx);

    return { valid: true, value: parsed };
  }
}

exports.ObjectSchema = ObjectSchema;
