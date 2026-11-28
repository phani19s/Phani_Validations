'use strict';

const { ERROR_CODES, DEFAULT_MESSAGES } = require('../utils/messages.js');

/**
 * Checks whether a value is missing (`undefined`) or `null` relative to schema flags.
 * Returns `{ handled: true, value }` when validation should short-circuit (either
 * because the value is accepted as optional/nullable, or because a required/type
 * error was recorded), or `{ handled: false, value }` to continue validating.
 *
 * @param {unknown} value
 * @param {object} schemaFlags
 * @param {boolean} schemaFlags.isOptional
 * @param {boolean} schemaFlags.isNullable
 * @param {boolean} schemaFlags.isAny
 * @param {boolean} schemaFlags.explicitRequired
 * @param {string | undefined} schemaFlags.requiredMessage
 * @param {boolean} schemaFlags.hasDefault
 * @param {unknown} schemaFlags.defaultValue
 * @param {import('../core/context.js').ValidationContext} ctx
 * @returns {{ handled: boolean, value: unknown }}
 */
function checkPresence(value, schemaFlags, ctx) {
  let current = value;

  if (current === undefined && schemaFlags.hasDefault) {
    current =
      typeof schemaFlags.defaultValue === 'function'
        ? schemaFlags.defaultValue()
        : schemaFlags.defaultValue;
  }

  if (current === undefined) {
    if (schemaFlags.isOptional || (schemaFlags.isAny && !schemaFlags.explicitRequired)) {
      return { handled: true, value: undefined };
    }
    ctx.addIssue({
      code: ERROR_CODES.REQUIRED,
      message: schemaFlags.requiredMessage || DEFAULT_MESSAGES.required(),
    });
    return { handled: true, value: current };
  }

  if (current === null) {
    if (schemaFlags.isNullable || (schemaFlags.isAny && !schemaFlags.explicitRequired)) {
      return { handled: true, value: null };
    }
    ctx.addIssue({
      code: ERROR_CODES.REQUIRED,
      message: schemaFlags.requiredMessage || DEFAULT_MESSAGES.required(),
    });
    return { handled: true, value: current };
  }

  return { handled: false, value: current };
}

exports.checkPresence = checkPresence;
