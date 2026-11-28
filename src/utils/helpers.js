/**
 * Checks whether a value is a non-empty string.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isNonEmptyString(value) {
  return typeof value === 'string' && value.length > 0;
}

/**
 * Escapes special regular expression characters in a string.
 * @param {string} str
 * @returns {string}
 */
export function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Normalizes a string or finite number into a string representation.
 * Returns null for all other types (booleans, objects, null, undefined, NaN, Infinity).
 * @param {unknown} value
 * @returns {string | null}
 */
export function toNumericString(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : null;
  }
  if (typeof value === 'string') {
    return value;
  }
  return null;
}

/**
 * Default printable ASCII special characters (non-alphanumeric, non-whitespace).
 */
export const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/;
export const ONLY_SPECIAL_CHARS_REGEX = /^[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]+$/;
