'use strict';

const { ERROR_CODES, DEFAULT_MESSAGES } = require('../utils/messages.js');

/**
 * Normalizes a custom rule options argument (string message or options object).
 *
 * @param {string | { message?: string, code?: string, path?: string | Array<string | number> }} [messageOrOptions]
 * @returns {{ message: string, code: string, path: string | Array<string | number> | undefined }}
 */
function normalizeRuleOptions(messageOrOptions) {
  if (typeof messageOrOptions === 'string') {
    return {
      message: messageOrOptions,
      code: ERROR_CODES.CUSTOM,
      path: undefined,
    };
  }
  if (messageOrOptions && typeof messageOrOptions === 'object') {
    return {
      message: messageOrOptions.message || DEFAULT_MESSAGES.custom(),
      code: messageOrOptions.code || ERROR_CODES.CUSTOM,
      path: messageOrOptions.path,
    };
  }
  return {
    message: DEFAULT_MESSAGES.custom(),
    code: ERROR_CODES.CUSTOM,
    path: undefined,
  };
}

/**
 * Creates a custom validation rule supporting sync or async validator functions.
 *
 * @param {(value: any, ctx: import('../core/context.js').ValidationContext) => boolean | string | Promise<boolean | string>} fn
 * @param {string | { message?: string, code?: string, path?: string | Array<string | number> }} [messageOrOptions]
 */
function createCustomRule(fn, messageOrOptions) {
  if (typeof fn !== 'function') {
    throw new TypeError('custom() requires a validator function');
  }
  const { message, code, path } = normalizeRuleOptions(messageOrOptions);
  return {
    name: 'custom',
    code,
    message,
    path,
    isSuper: false,
    validate: fn,
  };
}

/**
 * Creates a refine validation rule (alias with Zod-like ergonomics, including path targeting).
 *
 * @param {(value: any, ctx: import('../core/context.js').ValidationContext) => boolean | string | Promise<boolean | string>} fn
 * @param {string | { message?: string, code?: string, path?: string | Array<string | number> }} [messageOrOptions]
 */
function createRefineRule(fn, messageOrOptions) {
  if (typeof fn !== 'function') {
    throw new TypeError('refine() requires a validator function');
  }
  const { message, code, path } = normalizeRuleOptions(messageOrOptions);
  return {
    name: 'refine',
    code,
    message,
    path,
    isSuper: false,
    validate: fn,
  };
}

/**
 * Creates a superRefine rule where the callback directly adds zero or more issues via `ctx.addIssue(...)`.
 *
 * @param {(value: any, ctx: import('../core/context.js').ValidationContext) => void | Promise<void>} fn
 */
function createSuperRefineRule(fn) {
  if (typeof fn !== 'function') {
    throw new TypeError('superRefine() requires a callback function');
  }
  return {
    name: 'superRefine',
    code: ERROR_CODES.CUSTOM,
    message: DEFAULT_MESSAGES.custom(),
    path: undefined,
    isSuper: true,
    validate: fn,
  };
}

exports.createCustomRule = createCustomRule;
exports.createRefineRule = createRefineRule;
exports.createSuperRefineRule = createSuperRefineRule;
