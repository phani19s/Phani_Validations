'use strict';

const { isPromiseLike } = require('../core/context.js');

const MAX_CONDITION_DEPTH = 20;

/**
 * Creates a conditional rule entry for `.when(condition, thenFn, otherwiseFn?)`.
 *
 * @param {(data: any, ctx: import('../core/context.js').ValidationContext) => boolean | Promise<boolean>} condition
 * @param {(schema: any) => any} thenFn
 * @param {(schema: any) => any} [otherwiseFn]
 */
function createWhenCondition(condition, thenFn, otherwiseFn) {
  if (typeof condition !== 'function') {
    throw new TypeError('when() requires a condition predicate function');
  }
  if (typeof thenFn !== 'function') {
    throw new TypeError('when() requires a schema builder function as the second argument');
  }
  if (otherwiseFn !== undefined && typeof otherwiseFn !== 'function') {
    throw new TypeError('when() third argument (otherwise) must be a function if provided');
  }
  return { condition, thenFn, otherwiseFn };
}

/**
 * Synchronously resolves all `.when()` conditions attached to a schema.
 *
 * @param {any} schema
 * @param {import('../core/context.js').ValidationContext} ctx
 * @param {number} [depth=0]
 * @returns {any}
 */
function resolveConditionsSync(schema, ctx, depth = 0) {
  if (!schema._conditions || schema._conditions.length === 0) {
    return schema;
  }
  if (depth >= MAX_CONDITION_DEPTH) {
    throw new Error('Maximum conditional schema nesting depth exceeded');
  }

  const conditions = schema._conditions;
  let resolved = schema._cloneWithoutConditions();
  const contextData = ctx.parent !== undefined ? ctx.parent : ctx.data;

  for (const { condition, thenFn, otherwiseFn } of conditions) {
    const matched = condition(contextData, ctx);
    if (isPromiseLike(matched)) {
      throw new Error(
        'Async validation encountered during synchronous parse. Use parseAsync() or safeParseAsync() instead.'
      );
    }

    if (matched) {
      resolved = thenFn(resolved);
    } else if (otherwiseFn) {
      resolved = otherwiseFn(resolved);
    }

    if (resolved && resolved._conditions && resolved._conditions.length > 0) {
      resolved = resolveConditionsSync(resolved, ctx, depth + 1);
    }
  }

  return resolved;
}

/**
 * Asynchronously resolves all `.when()` conditions attached to a schema.
 *
 * @param {any} schema
 * @param {import('../core/context.js').ValidationContext} ctx
 * @param {number} [depth=0]
 * @returns {Promise<any>}
 */
async function resolveConditionsAsync(schema, ctx, depth = 0) {
  if (!schema._conditions || schema._conditions.length === 0) {
    return schema;
  }
  if (depth >= MAX_CONDITION_DEPTH) {
    throw new Error('Maximum conditional schema nesting depth exceeded');
  }

  const conditions = schema._conditions;
  let resolved = schema._cloneWithoutConditions();
  const contextData = ctx.parent !== undefined ? ctx.parent : ctx.data;

  for (const { condition, thenFn, otherwiseFn } of conditions) {
    const matched = await condition(contextData, ctx);

    if (matched) {
      resolved = thenFn(resolved);
    } else if (otherwiseFn) {
      resolved = otherwiseFn(resolved);
    }

    if (resolved && resolved._conditions && resolved._conditions.length > 0) {
      resolved = await resolveConditionsAsync(resolved, ctx, depth + 1);
    }
  }

  return resolved;
}

exports.resolveConditionsAsync = resolveConditionsAsync;
exports.createWhenCondition = createWhenCondition;
exports.resolveConditionsSync = resolveConditionsSync;
