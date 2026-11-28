'use strict';

const { StringSchema } = require('../types/string.js');
const { NumberSchema } = require('../types/number.js');
const { BooleanSchema } = require('../types/boolean.js');
const { ArraySchema } = require('../types/array.js');
const { ObjectSchema } = require('../types/object.js');
const { DateSchema } = require('../types/date.js');
const { AnySchema } = require('../types/any.js');
const { EnumSchema } = require('../types/enum.js');
const { LiteralSchema } = require('../types/literal.js');
const { UnionSchema } = require('../types/union.js');
const { TupleSchema } = require('../types/tuple.js');
const { RecordSchema } = require('../types/record.js');
const { fromConfig } = require('./config.js');

/**
 * Dynamic, chainable schema builder (`v`).
 */
const v = {
  /**
   * Creates a string validation schema.
   * @param {string | { message?: string, coerce?: boolean }} [messageOrOptions]
   */
  string(messageOrOptions) {
    return new StringSchema(messageOrOptions);
  },

  /**
   * Creates a number validation schema.
   * @param {string | { message?: string, coerce?: boolean }} [messageOrOptions]
   */
  number(messageOrOptions) {
    return new NumberSchema(messageOrOptions);
  },

  /**
   * Creates a boolean validation schema.
   * @param {string | { message?: string, coerce?: boolean }} [messageOrOptions]
   */
  boolean(messageOrOptions) {
    return new BooleanSchema(messageOrOptions);
  },

  /**
   * Creates an array validation schema.
   * @param {import('./schema.js').BaseSchema} [itemSchema]
   * @param {string} [message]
   */
  array(itemSchema, message) {
    return new ArraySchema(itemSchema, message);
  },

  /**
   * Creates an object validation schema.
   * @param {Record<string, import('./schema.js').BaseSchema>} [shape]
   * @param {string} [message]
   */
  object(shape, message) {
    return new ObjectSchema(shape, message);
  },

  /**
   * Creates a Date validation schema.
   * @param {string | { message?: string, coerce?: boolean }} [messageOrOptions]
   */
  date(messageOrOptions) {
    return new DateSchema(messageOrOptions);
  },

  /**
   * Creates an unrestricted schema that accepts any value.
   */
  any() {
    return new AnySchema();
  },

  /**
   * Creates an enum schema restricted to a fixed list of allowed values.
   * @param {readonly unknown[]} values
   * @param {string} [message]
   */
  enum(values, message) {
    return new EnumSchema(values, message);
  },

  /**
   * Creates a literal schema that matches a single exact value.
   * @param {string | number | boolean | null | undefined} value
   * @param {string} [message]
   */
  literal(value, message) {
    return new LiteralSchema(value, message);
  },

  /**
   * Creates a union schema that succeeds if any candidate schema succeeds.
   * @param {import('./schema.js').BaseSchema[]} schemas
   * @param {string} [message]
   */
  union(schemas, message) {
    return new UnionSchema(schemas, message);
  },

  /**
   * Creates a fixed-length tuple schema with per-index validation.
   * @param {import('./schema.js').BaseSchema[]} schemas
   * @param {string} [message]
   */
  tuple(schemas, message) {
    return new TupleSchema(schemas, message);
  },

  /**
   * Creates a dynamic key-value dictionary schema.
   * Supports both `v.record(valueSchema)` and `v.record(keySchema, valueSchema)`.
   *
   * @param {import('./schema.js').BaseSchema} keyOrValueSchema
   * @param {import('./schema.js').BaseSchema | string} [maybeValueSchema]
   * @param {string} [message]
   */
  record(keyOrValueSchema, maybeValueSchema, message) {
    return new RecordSchema(keyOrValueSchema, maybeValueSchema, message);
  },

  /**
   * Builds a chainable schema dynamically from a declarative config object
   * (e.g. `{ type: "number", validation: { minValue: 3, maxValue: 100, isDecimal: true, minDecimalValue: 2, maxDecimalValue: 5, isNegative: false } }`).
   *
   * @param {object | import('./schema.js').BaseSchema} config
   * @param {{ coerce?: boolean }} [options]
   */
  fromConfig(config, options) {
    return fromConfig(config, options);
  },

  /**
   * Shorthand namespace for coerced schemas (e.g. `v.coerce.number()`, `v.coerce.date()`).
   */
  coerce: {
    /**
     * Creates a coerced string schema (converts numbers, booleans, bigints to strings).
     * @param {string} [message]
     */
    string(message) {
      return new StringSchema({ coerce: true, message });
    },

    /**
     * Creates a coerced number schema (converts numeric strings like `"-42.5"` to numbers).
     * @param {string} [message]
     */
    number(message) {
      return new NumberSchema({ coerce: true, message });
    },

    /**
     * Creates a coerced boolean schema (converts `"true"`, `"false"`, `"1"`, `"0"`, `1`, `0` to booleans).
     * @param {string} [message]
     */
    boolean(message) {
      return new BooleanSchema({ coerce: true, message });
    },

    /**
     * Creates a coerced Date schema (converts date strings and timestamps to Date instances).
     * @param {string} [message]
     */
    date(message) {
      return new DateSchema({ coerce: true, message });
    },
  },
};

exports.v = v;
