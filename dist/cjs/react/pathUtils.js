'use strict';

/**
 * Splits a dot-separated field path (e.g. "items.0.price") into segments.
 *
 * @param {string | Array<string | number>} path
 * @returns {string[]}
 */
function splitPath(path) {
  if (Array.isArray(path)) {
    return path.map(String);
  }
  if (typeof path !== 'string' || path.length === 0) {
    return [];
  }
  return path.split('.');
}

/**
 * Safely reads a nested value from an object/array using dot notation.
 *
 * @param {any} obj
 * @param {string} path
 * @returns {any}
 */
function getIn(obj, path) {
  if (obj === null || obj === undefined || !path) {
    return undefined;
  }
  const segments = splitPath(path);
  let current = obj;
  for (const seg of segments) {
    if (current === null || current === undefined) {
      return undefined;
    }
    current = current[seg];
  }
  return current;
}

/**
 * Immutably sets a nested value along a dot-separated path without mutating the source object/array.
 *
 * @param {any} obj
 * @param {string} path
 * @param {any} value
 * @returns {any}
 */
function setIn(obj, path, value) {
  const segments = splitPath(path);
  if (segments.length === 0) {
    return value;
  }

  function assignAt(current, idx) {
    const key = segments[idx];
    const isLast = idx === segments.length - 1;
    const isIndex = /^\d+$/.test(key);

    if (Array.isArray(current) || (current === undefined && isIndex)) {
      const nextArr = Array.isArray(current) ? [...current] : [];
      const numIdx = Number(key);
      nextArr[numIdx] = isLast ? value : assignAt(nextArr[numIdx], idx + 1);
      return nextArr;
    }

    const base = current && typeof current === 'object' ? { ...current } : {};
    base[key] = isLast ? value : assignAt(base[key], idx + 1);
    return base;
  }

  return assignAt(obj, 0);
}

/**
 * Structural deep equality for primitives, Dates, arrays, and plain objects.
 *
 * @param {unknown} a
 * @param {unknown} b
 * @returns {boolean}
 */
function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) {
    return false;
  }
  if (Array.isArray(a) !== Array.isArray(b)) {
    return false;
  }
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key) || !deepEqual(a[key], b[key])) {
      return false;
    }
  }
  return true;
}

/**
 * Collects all dot-notation field paths present in an object (and nested plain objects).
 *
 * @param {any} obj
 * @param {string} [prefix='']
 * @returns {string[]}
 */
function collectFieldPaths(obj, prefix = '') {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj instanceof Date) {
    return [];
  }
  const paths = [];
  for (const [key, val] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
      const nested = collectFieldPaths(val, full);
      if (nested.length > 0) {
        paths.push(...nested);
      } else {
        paths.push(full);
      }
    } else {
      paths.push(full);
    }
  }
  return paths;
}

/**
 * Computes per-field dirty flags by comparing current values with initial values.
 *
 * @param {Record<string, any>} initialValues
 * @param {Record<string, any>} currentValues
 * @returns {{ isDirty: boolean, dirtyFields: Record<string, boolean> }}
 */
function computeDirtyState(initialValues, currentValues) {
  const allPaths = new Set([
    ...collectFieldPaths(initialValues),
    ...collectFieldPaths(currentValues),
  ]);
  const dirtyFields = {};
  let isDirty = false;

  for (const fieldPath of allPaths) {
    const changed = !deepEqual(getIn(initialValues, fieldPath), getIn(currentValues, fieldPath));
    if (changed) {
      dirtyFields[fieldPath] = true;
      isDirty = true;
    }
  }

  return { isDirty, dirtyFields };
}

/**
 * Converts a list of structured validation issues into render-ready error maps.
 *
 * @param {Array<{ path: string, code: string, message: string }>} issues
 * @returns {{
 *   errors: Record<string, string>,
 *   fieldErrors: Record<string, string[]>,
 *   formErrors: string[],
 *   issues: Array<{ path: string, code: string, message: string }>
 * }}
 */
function buildErrorState(issues = []) {
  const errors = {};
  const fieldErrors = {};
  const formErrors = [];

  for (const issue of issues) {
    if (!issue.path) {
      formErrors.push(issue.message);
    } else {
      if (!fieldErrors[issue.path]) {
        fieldErrors[issue.path] = [];
      }
      fieldErrors[issue.path].push(issue.message);
      if (errors[issue.path] === undefined) {
        errors[issue.path] = issue.message;
      }
    }
  }

  return { errors, fieldErrors, formErrors, issues: [...issues] };
}

exports.splitPath = splitPath;
exports.getIn = getIn;
exports.setIn = setIn;
exports.deepEqual = deepEqual;
exports.collectFieldPaths = collectFieldPaths;
exports.computeDirtyState = computeDirtyState;
exports.buildErrorState = buildErrorState;
