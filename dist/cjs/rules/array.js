'use strict';

const { ERROR_CODES, DEFAULT_MESSAGES } = require('../utils/messages.js');

/**
 * Produces a deterministic comparison key for primitive or structured array elements.
 *
 * @param {unknown} item
 * @returns {string}
 */
function serializeItem(item) {
  if (item === null) return 'null';
  if (item === undefined) return 'undefined';
  if (typeof item === 'object') {
    if (item instanceof Date) {
      return `date:${item.getTime()}`;
    }
    if (Array.isArray(item)) {
      return `arr:[${item.map(serializeItem).join(',')}]`;
    }
    const sortedKeys = Object.keys(item).sort();
    return `obj:{${sortedKeys.map((k) => `${JSON.stringify(k)}:${serializeItem(item[k])}`).join(',')}}`;
  }
  return `${typeof item}:${String(item)}`;
}

function createArrayMinRule(min, message) {
  return {
    name: 'min',
    code: ERROR_CODES.TOO_SMALL,
    message: message || DEFAULT_MESSAGES.arrayMin(min),
    validate: (value) => value.length >= min,
  };
}

function createArrayMaxRule(max, message) {
  return {
    name: 'max',
    code: ERROR_CODES.TOO_BIG,
    message: message || DEFAULT_MESSAGES.arrayMax(max),
    validate: (value) => value.length <= max,
  };
}

function createArrayLengthRule(exactLength, message) {
  return {
    name: 'length',
    code: ERROR_CODES.INVALID_LENGTH,
    message: message || DEFAULT_MESSAGES.arrayLength(exactLength),
    validate: (value) => value.length === exactLength,
  };
}

function createArrayNonemptyRule(message) {
  return {
    name: 'nonempty',
    code: ERROR_CODES.TOO_SMALL,
    message: message || DEFAULT_MESSAGES.arrayNonempty(),
    validate: (value) => value.length > 0,
  };
}

function createArrayUniqueRule(messageOrSelector, maybeMessage) {
  let keySelector = null;
  let message = DEFAULT_MESSAGES.arrayUnique();

  if (typeof messageOrSelector === 'function') {
    keySelector = messageOrSelector;
    if (typeof maybeMessage === 'string') {
      message = maybeMessage;
    }
  } else if (typeof messageOrSelector === 'string') {
    message = messageOrSelector;
  }

  return {
    name: 'unique',
    code: ERROR_CODES.NOT_UNIQUE,
    message,
    validate: (value) => {
      const seen = new Set();
      for (const item of value) {
        const key = keySelector ? serializeItem(keySelector(item)) : serializeItem(item);
        if (seen.has(key)) {
          return false;
        }
        seen.add(key);
      }
      return true;
    },
  };
}

function createArrayIncludesRule(expectedItem, message) {
  const expectedKey = serializeItem(expectedItem);
  return {
    name: 'includes',
    code: ERROR_CODES.MISSING_ITEM,
    message: message || DEFAULT_MESSAGES.arrayIncludes(expectedItem),
    validate: (value) => value.some((item) => serializeItem(item) === expectedKey),
  };
}

function createArrayExcludesRule(forbiddenItem, message) {
  const forbiddenKey = serializeItem(forbiddenItem);
  return {
    name: 'excludes',
    code: ERROR_CODES.FORBIDDEN_ITEM,
    message: message || DEFAULT_MESSAGES.arrayExcludes(forbiddenItem),
    validate: (value) => !value.some((item) => serializeItem(item) === forbiddenKey),
  };
}

function createArrayEveryRule(predicate, message) {
  if (typeof predicate !== 'function') {
    throw new TypeError('array.every() requires a predicate function');
  }
  return {
    name: 'every',
    code: ERROR_CODES.FAILED_EVERY,
    message: message || DEFAULT_MESSAGES.arrayEvery(),
    validate: (value) => value.every((item, idx, arr) => Boolean(predicate(item, idx, arr))),
  };
}

function createArraySomeRule(predicate, message) {
  if (typeof predicate !== 'function') {
    throw new TypeError('array.some() requires a predicate function');
  }
  return {
    name: 'some',
    code: ERROR_CODES.FAILED_SOME,
    message: message || DEFAULT_MESSAGES.arraySome(),
    validate: (value) => value.some((item, idx, arr) => Boolean(predicate(item, idx, arr))),
  };
}

exports.createArrayMinRule = createArrayMinRule;
exports.createArrayMaxRule = createArrayMaxRule;
exports.createArrayLengthRule = createArrayLengthRule;
exports.createArrayNonemptyRule = createArrayNonemptyRule;
exports.createArrayUniqueRule = createArrayUniqueRule;
exports.createArrayIncludesRule = createArrayIncludesRule;
exports.createArrayExcludesRule = createArrayExcludesRule;
exports.createArrayEveryRule = createArrayEveryRule;
exports.createArraySomeRule = createArraySomeRule;
