'use strict';

const { createIssue, formatPath } = require('./errors.js');
const { ERROR_CODES, DEFAULT_MESSAGES } = require('../utils/messages.js');

/**
 * Execution context passed through schema validation, custom validators,
 * refinements, and conditional rules.
 */
class ValidationContext {
  /**
   * @param {object} options
   * @param {unknown} options.rootData - The top-level input passed to parse/safeParse.
   * @param {unknown} [options.parent] - Immediate parent object/array containing the current field.
   * @param {Array<string | number>} [options.path=[]] - Path segments to the current value.
   * @param {Array<{ path: string, code: string, message: string }>} [options.errors=[]] - Shared issue list.
   * @param {boolean} [options.isAsync=false] - Whether async execution is enabled.
   */
  constructor({ rootData, parent, path = [], errors = [], isAsync = false }) {
    this.rootData = rootData;
    this.data = rootData;
    this.parent = parent !== undefined ? parent : rootData;
    this.pathArray = path;
    this.errors = errors;
    this.isAsync = isAsync;
  }

  /**
   * Current dot-separated field path (e.g., "user.address.city" or "items.0.name").
   * @returns {string}
   */
  get path() {
    return formatPath(this.pathArray);
  }

  /**
   * Creates a child context for a nested object property or array index.
   *
   * @param {string | number} segment
   * @param {unknown} parentValue
   * @returns {ValidationContext}
   */
  child(segment, parentValue) {
    return new ValidationContext({
      rootData: this.rootData,
      parent: parentValue,
      path: [...this.pathArray, segment],
      errors: this.errors,
      isAsync: this.isAsync,
    });
  }

  /**
   * Adds a structured validation issue to the shared error list.
   *
   * @param {object} issue
   * @param {Array<string | number> | string} [issue.path] - Optional relative sub-path.
   * @param {string} [issue.code='custom']
   * @param {string} [issue.message]
   */
  addIssue({ path, code = ERROR_CODES.CUSTOM, message = DEFAULT_MESSAGES.custom() } = {}) {
    let fullPath = this.pathArray;

    if (Array.isArray(path) && path.length > 0) {
      fullPath = [...this.pathArray, ...path];
    } else if (typeof path === 'string' && path.length > 0) {
      fullPath = [...this.pathArray, path];
    }

    this.errors.push(
      createIssue({
        path: fullPath,
        code,
        message,
      })
    );
  }
}

/**
 * Checks whether a value is a Promise / thenable.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isPromiseLike(value) {
  return (
    value !== null &&
    (typeof value === 'object' || typeof value === 'function') &&
    typeof value.then === 'function'
  );
}

exports.ValidationContext = ValidationContext;
exports.isPromiseLike = isPromiseLike;
