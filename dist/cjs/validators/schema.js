'use strict';

/**
 * Validates an object of fields against a schema of validation rules.
 *
 * Each schema entry is an array of rules. A rule can be:
 * - A function `(value, data) => boolean | { valid: boolean, errors?: string[] }`
 * - An object `{ validator, message?, options? }` (or `{ rule, message?, options? }`)
 *
 * @param {Record<string, unknown>} data - Key-value object to validate.
 * @param {Record<string, Array<Function | { validator?: Function, rule?: Function, message?: string, options?: object }>>} schema
 * @returns {{ valid: boolean, errors: Record<string, string[]> }}
 */
function validate(data, schema) {
  if (!data || typeof data !== 'object') {
    return { valid: false, errors: { _root: ['Input data must be an object.'] } };
  }
  if (!schema || typeof schema !== 'object') {
    return { valid: true, errors: {} };
  }

  const errors = {};

  for (const [field, rules] of Object.entries(schema)) {
    if (!Array.isArray(rules)) {
      continue;
    }
    const value = data[field];
    const fieldErrors = [];

    for (const entry of rules) {
      let fn;
      let message;
      let options;

      if (typeof entry === 'function') {
        fn = entry;
      } else if (entry && typeof entry === 'object') {
        fn = entry.validator || entry.rule;
        message = entry.message;
        options = entry.options;
      }

      if (typeof fn !== 'function') {
        continue;
      }

      const result = options !== undefined ? fn(value, options) : fn(value, data);

      if (typeof result === 'boolean') {
        if (!result) {
          fieldErrors.push(message || `Field "${field}" is invalid.`);
        }
      } else if (result && typeof result === 'object' && 'valid' in result) {
        if (!result.valid) {
          if (message) {
            fieldErrors.push(message);
          } else if (Array.isArray(result.errors) && result.errors.length > 0) {
            fieldErrors.push(...result.errors);
          } else {
            fieldErrors.push(`Field "${field}" is invalid.`);
          }
        }
      }
    }

    if (fieldErrors.length > 0) {
      errors[field] = fieldErrors;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

exports.validate = validate;
