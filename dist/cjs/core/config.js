'use strict';

const { BaseSchema } = require('./schema.js');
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

/**
 * Error thrown when a declarative schema configuration contains an unknown type,
 * malformed structure, or an unknown/incompatible validation rule.
 */
class SchemaConfigError extends TypeError {
  /**
   * @param {string} message
   * @param {{ path?: string, type?: string, rule?: string }} [details]
   */
  constructor(message, details = {}) {
    super(message);
    this.name = 'SchemaConfigError';
    this.path = details.path || '';
    this.schemaType = details.type;
    this.rule = details.rule;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, SchemaConfigError);
    }
  }
}

const COMMON_METHODS = [
  'required',
  'optional',
  'nullable',
  'default',
  'custom',
  'refine',
  'superRefine',
  'when',
  'transform',
];

const TYPE_METHODS = {
  string: [
    ...COMMON_METHODS,
    'coerce',
    'min',
    'minLength',
    'max',
    'maxLength',
    'length',
    'nonempty',
    'email',
    'url',
    'regex',
    'pattern',
    'notRegex',
    'phone',
    'username',
    'password',
    'uppercase',
    'lowercase',
    'onlyUppercase',
    'isUppercase',
    'onlyLowercase',
    'isLowercase',
    'number',
    'noNumbers',
    'noDigits',
    'noSpaces',
    'noAlphabets',
    'specialChar',
    'onlySpecialChars',
    'noSpecialChars',
    'alphanumeric',
    'alphabets',
    'alpha',
    'digits',
    'numeric',
    'ascii',
    'hex',
    'hexColor',
    'slug',
    'json',
    'base64',
    'ip',
    'creditCard',
    'uuid',
    'startsWith',
    'endsWith',
    'includes',
    'excludes',
    'oneOf',
    'notOneOf',
    'wordCount',
    'trim',
    'toLowerCase',
    'toUpperCase',
  ],
  number: [
    ...COMMON_METHODS,
    'coerce',
    'min',
    'minValue',
    'gte',
    'max',
    'maxValue',
    'lte',
    'gt',
    'lt',
    'between',
    'range',
    'positive',
    'negative',
    'nonnegative',
    'nonpositive',
    'zero',
    'nonZero',
    'integer',
    'int',
    'float',
    'decimal',
    'safeInteger',
    'even',
    'odd',
    'finite',
    'multipleOf',
    'step',
    'isDecimal',
    'isNegative',
    'minDecimals',
    'minDecimalValue',
    'maxDecimals',
    'maxDecimalValue',
    'decimals',
    'port',
    'percentage',
    'oneOf',
    'notOneOf',
  ],
  boolean: [...COMMON_METHODS, 'coerce', 'isTrue', 'truthy', 'isFalse'],
  date: [
    ...COMMON_METHODS,
    'coerce',
    'min',
    'minDate',
    'max',
    'maxDate',
    'between',
    'past',
    'future',
    'minAge',
    'maxAge',
  ],
  array: [
    ...COMMON_METHODS,
    'min',
    'minItems',
    'max',
    'maxItems',
    'length',
    'nonempty',
    'unique',
    'includes',
    'excludes',
    'every',
    'some',
  ],
  object: [
    ...COMMON_METHODS,
    'strict',
    'passthrough',
    'partial',
    'requiredKeys',
    'pick',
    'omit',
    'minKeys',
    'maxKeys',
    'nonempty',
  ],
  enum: [...COMMON_METHODS],
  literal: [...COMMON_METHODS],
  any: [...COMMON_METHODS],
  union: [...COMMON_METHODS],
  tuple: [...COMMON_METHODS],
  record: [...COMMON_METHODS],
};

const TYPE_METHOD_SETS = Object.fromEntries(
  Object.entries(TYPE_METHODS).map(([type, methods]) => [type, new Set(methods)])
);

/**
 * Methods that take a boolean value directly as their first argument (e.g. `isNegative(false)`).
 */
const BOOLEAN_ARG_METHODS = new Set([
  'isDecimal',
  'isNegative',
  'coerce',
  'required',
  'optional',
  'nullable',
]);

/**
 * Methods whose single argument may itself be an array and must not be spread.
 */
const SINGLE_ARG_METHODS = new Set(['default']);

/**
 * Methods whose first argument is an array (supports both `oneOf: ['a', 'b']` and `oneOf: [['a', 'b'], 'msg']`).
 */
const ARRAY_FIRST_ARG_METHODS = new Set([
  'oneOf',
  'notOneOf',
  'pick',
  'omit',
  'partial',
  'requiredKeys',
]);

/**
 * Methods that accept an options object where a `message` property may be merged from `messages`.
 */
const OPTIONS_OBJECT_METHODS = new Set([
  'email',
  'url',
  'phone',
  'username',
  'password',
  'alphanumeric',
  'alphabets',
  'alpha',
  'numeric',
  'specialChar',
  'onlySpecialChars',
  'noSpecialChars',
]);

/**
 * Structural keys allowed at the top level of a config object (not treated as validation rules).
 */
const STRUCTURAL_KEYS = new Set([
  'type',
  'validation',
  'rules',
  'messages',
  'properties',
  'fields',
  'shape',
  'items',
  'of',
  'values',
  'value',
  'schemas',
  'options',
  'keySchema',
  'valueSchema',
]);

function isPlainObject(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof BaseSchema) &&
    !(value instanceof Date) &&
    !(value instanceof RegExp)
  );
}

function formatLocation(path) {
  return path ? ` at "${path}"` : '';
}

function findCompatibleTypes(ruleName) {
  const types = [];
  for (const [type, methodSet] of Object.entries(TYPE_METHOD_SETS)) {
    if (methodSet.has(ruleName)) {
      types.push(type);
    }
  }
  return types;
}

/**
 * Dynamically applies a single rule entry `(ruleName, ruleValue)` onto `schema`,
 * verifying method existence and type compatibility.
 */
function applyRule(schema, type, ruleName, ruleValue, customMessage, path) {
  const allowed = TYPE_METHOD_SETS[type];

  if (!allowed || !allowed.has(ruleName) || typeof schema[ruleName] !== 'function') {
    const compatibleTypes = findCompatibleTypes(ruleName);
    if (compatibleTypes.length > 0) {
      throw new SchemaConfigError(
        `Incompatible validation rule "${ruleName}" for schema type "${type}"${formatLocation(path)}. Supported on: ${compatibleTypes.join(', ')}.`,
        { path, type, rule: ruleName }
      );
    }
    throw new SchemaConfigError(
      `Unknown validation rule "${ruleName}" for schema type "${type}"${formatLocation(path)}.`,
      { path, type, rule: ruleName }
    );
  }

  if (ruleValue === undefined) {
    return schema;
  }

  // `default` always takes its value as a single argument (even if it is an array or boolean)
  if (SINGLE_ARG_METHODS.has(ruleName)) {
    return schema[ruleName](ruleValue);
  }

  // Boolean-toggle methods: pass boolean directly (e.g. `isNegative(false)`, `isDecimal(true)`, `required(true)`)
  if (BOOLEAN_ARG_METHODS.has(ruleName)) {
    if (Array.isArray(ruleValue)) {
      return schema[ruleName](...ruleValue);
    }
    if (typeof ruleValue === 'boolean') {
      return customMessage !== undefined
        ? schema[ruleName](ruleValue, customMessage)
        : schema[ruleName](ruleValue);
    }
    return schema[ruleName](ruleValue);
  }

  // Array-argument methods: support both `oneOf: ['a', 'b']` and `oneOf: [['a', 'b'], 'msg']`
  if (ARRAY_FIRST_ARG_METHODS.has(ruleName)) {
    if (Array.isArray(ruleValue)) {
      if (Array.isArray(ruleValue[0])) {
        return schema[ruleName](...ruleValue);
      }
      return customMessage !== undefined
        ? schema[ruleName](ruleValue, customMessage)
        : schema[ruleName](ruleValue);
    }
    if (ruleValue === false) {
      return schema;
    }
    if (ruleValue === true) {
      return schema[ruleName]();
    }
    return customMessage !== undefined
      ? schema[ruleName](ruleValue, customMessage)
      : schema[ruleName](ruleValue);
  }

  // Multi-argument tuple syntax: e.g. `minLength: [3, "Too short"]` or `between: [1, 10, "Out of range"]`
  if (Array.isArray(ruleValue)) {
    return schema[ruleName](...ruleValue);
  }

  // Flag-style rules: `email: true`, `trim: true`, `positive: true`, `email: false` (skip)
  if (typeof ruleValue === 'boolean') {
    if (!ruleValue) {
      return schema;
    }
    return customMessage !== undefined ? schema[ruleName](customMessage) : schema[ruleName]();
  }

  // Options object rules (e.g. `email: { allowedDomains: [...] }` or `wordCount: { min: 2, max: 10 }`)
  if (isPlainObject(ruleValue)) {
    if (ruleName === 'wordCount') {
      return schema.wordCount(
        ruleValue.min ?? 0,
        ruleValue.max,
        customMessage || ruleValue.message
      );
    }
    if (OPTIONS_OBJECT_METHODS.has(ruleName)) {
      const merged =
        customMessage !== undefined && ruleValue.message === undefined
          ? { ...ruleValue, message: customMessage }
          : ruleValue;
      return schema[ruleName](merged);
    }
  }

  // Standard single-value rules: e.g. `minValue: 3`, `regex: /^[A-Z]+$/`, `startsWith: "IND_"`
  return customMessage !== undefined
    ? schema[ruleName](ruleValue, customMessage)
    : schema[ruleName](ruleValue);
}

/**
 * Instantiates the base schema matching `config.type`, recursively building nested children.
 */
function createBaseSchema(type, config, messages, options, path) {
  switch (type) {
    case 'string': {
      let schema = new StringSchema(messages.type);
      if (options.coerce === true) {
        schema = schema.coerce(true);
      }
      return schema;
    }
    case 'number': {
      let schema = new NumberSchema(messages.type);
      const shouldCoerce = options.coerce !== undefined ? Boolean(options.coerce) : true;
      if (shouldCoerce) {
        schema = schema.coerce(true);
      }
      return schema;
    }
    case 'boolean': {
      let schema = new BooleanSchema(messages.type);
      if (options.coerce === true) {
        schema = schema.coerce(true);
      }
      return schema;
    }
    case 'date': {
      let schema = new DateSchema(messages.type);
      const shouldCoerce = options.coerce !== undefined ? Boolean(options.coerce) : true;
      if (shouldCoerce) {
        schema = schema.coerce(true);
      }
      return schema;
    }
    case 'array': {
      const itemDef = config.items !== undefined ? config.items : config.of;
      const itemSchema = itemDef
        ? compileConfig(itemDef, options, path ? `${path}[]` : '[]')
        : null;
      return new ArraySchema(itemSchema, messages.type);
    }
    case 'object': {
      const rawProps = config.properties || config.fields || config.shape || {};
      if (!isPlainObject(rawProps)) {
        throw new SchemaConfigError(
          `Object schema "properties" must be a plain object${formatLocation(path)}.`,
          { path, type }
        );
      }
      const shape = {};
      for (const [key, fieldCfg] of Object.entries(rawProps)) {
        const childPath = path ? `${path}.${key}` : key;
        shape[key] = compileConfig(fieldCfg, options, childPath);
      }
      return new ObjectSchema(shape, messages.type);
    }
    case 'enum': {
      if (!Array.isArray(config.values) || config.values.length === 0) {
        throw new SchemaConfigError(
          `Enum schema requires a non-empty "values" array${formatLocation(path)}.`,
          { path, type }
        );
      }
      return new EnumSchema(config.values, messages.type);
    }
    case 'literal': {
      if (!Object.prototype.hasOwnProperty.call(config, 'value')) {
        throw new SchemaConfigError(
          `Literal schema requires a "value" property${formatLocation(path)}.`,
          { path, type }
        );
      }
      return new LiteralSchema(config.value, messages.type);
    }
    case 'union': {
      const candidates = config.schemas || config.options;
      if (!Array.isArray(candidates) || candidates.length < 2) {
        throw new SchemaConfigError(
          `Union schema requires a "schemas" array of at least 2 configs${formatLocation(path)}.`,
          { path, type }
        );
      }
      return new UnionSchema(
        candidates.map((c, idx) => compileConfig(c, options, `${path || 'union'}[${idx}]`)),
        messages.type
      );
    }
    case 'tuple': {
      const itemDefs = config.items;
      if (!Array.isArray(itemDefs)) {
        throw new SchemaConfigError(
          `Tuple schema requires an "items" array of configs${formatLocation(path)}.`,
          { path, type }
        );
      }
      return new TupleSchema(
        itemDefs.map((c, idx) => compileConfig(c, options, path ? `${path}.${idx}` : String(idx))),
        messages.type
      );
    }
    case 'record': {
      const valueDef = config.valueSchema || config.values;
      if (!valueDef) {
        throw new SchemaConfigError(
          `Record schema requires a "valueSchema" config${formatLocation(path)}.`,
          { path, type }
        );
      }
      const valueSchema = compileConfig(valueDef, options, path ? `${path}.*` : '*');
      if (config.keySchema) {
        const keySchema = compileConfig(config.keySchema, options, path ? `${path}.<key>` : '<key>');
        return new RecordSchema(keySchema, valueSchema, messages.type);
      }
      return new RecordSchema(valueSchema, messages.type);
    }
    case 'any':
      return new AnySchema();
    default:
      throw new SchemaConfigError(
        `Unsupported schema type "${config.type}"${formatLocation(path)}.`,
        { path, type: String(config.type) }
      );
  }
}

function compileConfig(config, options, path) {
  if (config instanceof BaseSchema) {
    return config;
  }

  if (!isPlainObject(config)) {
    throw new SchemaConfigError(
      `Schema config must be a plain object or BaseSchema instance${formatLocation(path)}.`,
      { path }
    );
  }

  // Shorthand object map (no top-level `type` property): { fieldA: {...}, fieldB: {...} }
  if (!Object.prototype.hasOwnProperty.call(config, 'type')) {
    const shape = {};
    for (const [key, fieldCfg] of Object.entries(config)) {
      const childPath = path ? `${path}.${key}` : key;
      shape[key] = compileConfig(fieldCfg, options, childPath);
    }
    return new ObjectSchema(shape);
  }

  if (typeof config.type !== 'string' || config.type.trim().length === 0) {
    throw new SchemaConfigError(
      `Schema config "type" must be a non-empty string${formatLocation(path)}.`,
      { path }
    );
  }

  const type = config.type.trim().toLowerCase();

  const rawValidation =
    config.validation !== undefined ? config.validation : config.rules;

  if (rawValidation !== undefined && !isPlainObject(rawValidation)) {
    throw new SchemaConfigError(
      `"validation" must be a plain object${formatLocation(path)}.`,
      { path, type }
    );
  }

  const messages = {
    ...(isPlainObject(config.messages) ? config.messages : {}),
    ...(rawValidation && isPlainObject(rawValidation.messages) ? rawValidation.messages : {}),
  };

  let schema = createBaseSchema(type, config, messages, options, path);

  // Collect rule entries: top-level non-structural keys first, then `validation` entries
  const ruleEntries = [];

  for (const [key, val] of Object.entries(config)) {
    if (!STRUCTURAL_KEYS.has(key)) {
      ruleEntries.push([key, val]);
    }
  }

  if (rawValidation) {
    for (const [key, val] of Object.entries(rawValidation)) {
      if (key !== 'messages') {
        ruleEntries.push([key, val]);
      }
    }
  }

  // Dynamically invoke every rule method on the schema
  for (const [ruleName, ruleValue] of ruleEntries) {
    schema = applyRule(schema, type, ruleName, ruleValue, messages[ruleName], path);
  }

  return schema;
}

/**
 * Dynamically builds a chainable `phani-validations` schema from a generic config object.
 *
 * Iterates through configured `validation` entries and invokes the matching chainable
 * schema methods, validating rule existence and schema-type compatibility.
 *
 * @param {object | BaseSchema} config
 * @param {{ coerce?: boolean }} [options]
 * @returns {BaseSchema}
 */
function fromConfig(config, options = {}) {
  return compileConfig(config, options, '');
}

exports.SchemaConfigError = SchemaConfigError;
exports.fromConfig = fromConfig;
