'use strict';

/**
 * Formats an array of path segments (or string) into dot-separated path notation.
 *
 * @param {Array<string | number> | string} path
 * @returns {string}
 */
function formatPath(path) {
  if (typeof path === 'string') {
    return path;
  }
  if (!Array.isArray(path) || path.length === 0) {
    return '';
  }
  return path.join('.');
}

/**
 * Creates a standardized validation issue object.
 *
 * @param {object} params
 * @param {Array<string | number> | string} [params.path=[]]
 * @param {string} [params.code='custom']
 * @param {string} params.message
 * @returns {{ path: string, code: string, message: string }}
 */
function createIssue({ path = [], code = 'custom', message }) {
  return {
    path: formatPath(path),
    code,
    message,
  };
}

/**
 * Structured error thrown by `schema.parse()` and `schema.parseAsync()`.
 */
class ValidationError extends Error {
  /**
   * @param {Array<{ path: string, code: string, message: string }>} errors
   */
  constructor(errors = []) {
    const summary =
      errors.length > 0
        ? errors
            .map((err) => (err.path ? `${err.path}: ${err.message}` : err.message))
            .join('; ')
        : 'Validation failed';

    super(summary);
    this.name = 'ValidationError';
    this.errors = errors;
    this.issues = errors;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ValidationError);
    }
  }

  /**
   * Flattens structured errors into `{ formErrors, fieldErrors }` for UI forms.
   *
   * @returns {{ formErrors: string[], fieldErrors: Record<string, string[]> }}
   */
  flatten() {
    const formErrors = [];
    const fieldErrors = {};

    for (const issue of this.errors) {
      if (!issue.path) {
        formErrors.push(issue.message);
      } else {
        if (!fieldErrors[issue.path]) {
          fieldErrors[issue.path] = [];
        }
        fieldErrors[issue.path].push(issue.message);
      }
    }

    return { formErrors, fieldErrors };
  }
}

exports.ValidationError = ValidationError;
exports.formatPath = formatPath;
exports.createIssue = createIssue;
