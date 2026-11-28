'use strict';

const { ValidationContext, isPromiseLike } = require('./context.js');
const { ValidationError } = require('./errors.js');
const { checkPresence } = require('../rules/common.js');
const { createCustomRule, createRefineRule, createSuperRefineRule } = require('../rules/custom.js');
const { createWhenCondition, resolveConditionsSync, resolveConditionsAsync } = require('../conditions/when.js');

/**
 * Creates a safeParse failure object with enumerable `{ success: false, errors }`
 * and a lazy non-enumerable `error` getter returning a `ValidationError` instance.
 *
 * @param {Array<{ path: string, code: string, message: string }>} errors
 */
function createSafeParseFailure(errors) {
  const result = { success: false, errors };
  let cachedError;
  Object.defineProperty(result, 'error', {
    configurable: true,
    enumerable: false,
    get() {
      if (!cachedError) {
        cachedError = new ValidationError(errors);
      }
      return cachedError;
    },
  });
  return result;
}

/**
 * Base class for all chainable schema types.
 * Every chainable modifier returns an immutable clone so base schemas can be reused safely.
 */
class BaseSchema {
  constructor() {
    this._optional = false;
    this._nullable = false;
    this._explicitRequired = false;
    this._requiredMessage = undefined;
    this._hasDefault = false;
    this._defaultValue = undefined;
    this._isAny = false;
    this._coercing = false;
    this._typeMessage = undefined;
    this._rules = [];
    this._conditions = [];
    this._preTransforms = [];
    this._postTransforms = [];
  }

  /**
   * Copies all BaseSchema internal state onto a fresh clone instance.
   *
   * @template {BaseSchema} T
   * @param {T} target
   * @returns {T}
   */
  _copyBaseState(target) {
    target._optional = this._optional;
    target._nullable = this._nullable;
    target._explicitRequired = this._explicitRequired;
    target._requiredMessage = this._requiredMessage;
    target._hasDefault = this._hasDefault;
    target._defaultValue = this._defaultValue;
    target._isAny = this._isAny;
    target._coercing = this._coercing;
    target._typeMessage = this._typeMessage;
    target._rules = [...this._rules];
    target._conditions = [...this._conditions];
    target._preTransforms = [...this._preTransforms];
    target._postTransforms = [...this._postTransforms];
    return target;
  }

  /**
   * Creates an immutable clone of this schema. Subclasses override this to preserve subclass fields.
   * @returns {this}
   */
  _clone() {
    const copy = new this.constructor();
    return this._copyBaseState(copy);
  }

  /**
   * Creates a clone without `_conditions` for evaluating `.when()` branches without recursion.
   * @returns {this}
   */
  _cloneWithoutConditions() {
    const copy = this._clone();
    copy._conditions = [];
    return copy;
  }

  /**
   * Appends a validation rule onto a cloned schema.
   * @param {object} rule
   * @returns {this}
   */
  _addRule(rule) {
    const next = this._clone();
    next._rules.push(rule);
    return next;
  }

  /**
   * Marks the field as required (disallows undefined/null, and empty strings on StringSchema).
   * Supports `.required()`, `.required("msg")`, `.required(true, "msg")`, or `.required(false)`.
   *
   * @param {boolean | string} [enabledOrMessage]
   * @param {string} [maybeMessage]
   * @returns {this}
   */
  required(enabledOrMessage, maybeMessage) {
    if (enabledOrMessage === false) {
      return this.optional(true);
    }
    const next = this._clone();
    next._optional = false;
    next._explicitRequired = true;
    const message = typeof enabledOrMessage === 'string' ? enabledOrMessage : maybeMessage;
    if (message !== undefined) {
      next._requiredMessage = message;
    }
    return next;
  }

  /**
   * Marks the field as optional (allows `undefined`).
   * Supports `.optional()`, `.optional(true)`, or `.optional(false)`.
   *
   * @param {boolean} [enabled=true]
   * @returns {this}
   */
  optional(enabled = true) {
    const next = this._clone();
    next._optional = Boolean(enabled);
    if (enabled) {
      next._explicitRequired = false;
    }
    return next;
  }

  /**
   * Allows `null` as a valid value.
   * Supports `.nullable()`, `.nullable(true)`, or `.nullable(false)`.
   *
   * @param {boolean} [enabled=true]
   * @returns {this}
   */
  nullable(enabled = true) {
    const next = this._clone();
    next._nullable = Boolean(enabled);
    return next;
  }

  /**
   * Provides a fallback value (or factory function) used when input is `undefined`.
   *
   * @param {unknown} valueOrFn
   * @returns {this}
   */
  default(valueOrFn) {
    const next = this._clone();
    next._hasDefault = true;
    next._defaultValue = valueOrFn;
    return next;
  }

  /**
   * Adds a post-validation transform function.
   *
   * @param {(value: any, ctx: ValidationContext) => any} fn
   * @returns {this}
   */
  transform(fn) {
    if (typeof fn !== 'function') {
      throw new TypeError('transform() requires a function');
    }
    const next = this._clone();
    next._postTransforms.push(fn);
    return next;
  }

  /**
   * Adds a custom sync or async validation function.
   *
   * @param {(value: any, ctx: ValidationContext) => boolean | string | Promise<boolean | string>} fn
   * @param {string | { message?: string, code?: string, path?: string | Array<string | number> }} [messageOrOptions]
   * @returns {this}
   */
  custom(fn, messageOrOptions) {
    return this._addRule(createCustomRule(fn, messageOrOptions));
  }

  /**
   * Adds a refinement check (sync or async), optionally targeting a specific sub-path.
   *
   * @param {(value: any, ctx: ValidationContext) => boolean | string | Promise<boolean | string>} fn
   * @param {string | { message?: string, code?: string, path?: string | Array<string | number> }} [messageOrOptions]
   * @returns {this}
   */
  refine(fn, messageOrOptions) {
    return this._addRule(createRefineRule(fn, messageOrOptions));
  }

  /**
   * Adds a super-refinement callback with direct access to `ctx.addIssue(...)` for emitting multiple custom errors.
   *
   * @param {(value: any, ctx: ValidationContext) => void | Promise<void>} fn
   * @returns {this}
   */
  superRefine(fn) {
    return this._addRule(createSuperRefineRule(fn));
  }

  /**
   * Adds dynamic conditional validation based on sibling/root data.
   *
   * @param {(data: any, ctx: ValidationContext) => boolean | Promise<boolean>} condition
   * @param {(schema: this) => BaseSchema} thenFn
   * @param {(schema: this) => BaseSchema} [otherwiseFn]
   * @returns {this}
   */
  when(condition, thenFn, otherwiseFn) {
    const next = this._clone();
    next._conditions.push(createWhenCondition(condition, thenFn, otherwiseFn));
    return next;
  }

  /**
   * Subclasses override this to validate their specific runtime type/structure synchronously.
   *
   * @param {unknown} value
   * @param {ValidationContext} _ctx
   * @returns {{ valid: boolean, value: unknown }}
   */
  _validateTypeSync(value, _ctx) {
    return { valid: true, value };
  }

  /**
   * Subclasses may override this for async structural validation (e.g. ObjectSchema, ArraySchema).
   *
   * @param {unknown} value
   * @param {ValidationContext} ctx
   * @returns {Promise<{ valid: boolean, value: unknown }>}
   */
  async _validateTypeAsync(value, ctx) {
    return this._validateTypeSync(value, ctx);
  }

  /**
   * Internal synchronous validation entry point.
   *
   * @param {unknown} value
   * @param {ValidationContext} ctx
   * @returns {unknown}
   */
  _runSync(value, ctx) {
    const resolved = resolveConditionsSync(this, ctx);
    if (resolved !== this) {
      return resolved._runSync(value, ctx);
    }

    const errorsBefore = ctx.errors.length;

    // Presence checks (default, optional, nullable, required)
    const presence = checkPresence(
      value,
      {
        isOptional: this._optional,
        isNullable: this._nullable,
        isAny: this._isAny,
        explicitRequired: this._explicitRequired,
        requiredMessage: this._requiredMessage,
        hasDefault: this._hasDefault,
        defaultValue: this._defaultValue,
      },
      ctx
    );

    if (presence.handled) {
      return presence.value;
    }

    let current = presence.value;
    const prevRawValue = ctx.rawValue;
    ctx.rawValue = current;

    try {
      // Run pre-transforms (e.g., trim, coerce) on non-nullish inputs
      if (current !== undefined && current !== null) {
        for (const fn of this._preTransforms) {
          current = fn(current, ctx);
          if (isPromiseLike(current)) {
            throw new Error(
              'Async validation encountered during synchronous parse. Use parseAsync() or safeParseAsync() instead.'
            );
          }
        }
      }

      // Type / structural validation
      const typeResult = this._validateTypeSync(current, ctx);
      if (!typeResult.valid) {
        return typeResult.value;
      }
      current = typeResult.value;

      // Execute all attached rules without stopping on first error
      for (const rule of this._rules) {
        const outcome = rule.validate(current, ctx);
        if (isPromiseLike(outcome)) {
          throw new Error(
            'Async validation encountered during synchronous parse. Use parseAsync() or safeParseAsync() instead.'
          );
        }

        if (!rule.isSuper) {
          if (outcome === false) {
            ctx.addIssue({
              path: rule.path,
              code: rule.code,
              message: rule.message,
            });
          } else if (typeof outcome === 'string') {
            ctx.addIssue({
              path: rule.path,
              code: rule.code,
              message: outcome,
            });
          }
        }
      }

      // Apply post-transforms only when validation succeeded for this node
      if (ctx.errors.length === errorsBefore) {
        for (const fn of this._postTransforms) {
          current = fn(current, ctx);
          if (isPromiseLike(current)) {
            throw new Error(
              'Async validation encountered during synchronous parse. Use parseAsync() or safeParseAsync() instead.'
            );
          }
        }
      }

      return current;
    } finally {
      ctx.rawValue = prevRawValue;
    }
  }

  /**
   * Internal asynchronous validation entry point.
   *
   * @param {unknown} value
   * @param {ValidationContext} ctx
   * @returns {Promise<unknown>}
   */
  async _runAsync(value, ctx) {
    const resolved = await resolveConditionsAsync(this, ctx);
    if (resolved !== this) {
      return resolved._runAsync(value, ctx);
    }

    const errorsBefore = ctx.errors.length;

    // Presence checks
    const presence = checkPresence(
      value,
      {
        isOptional: this._optional,
        isNullable: this._nullable,
        isAny: this._isAny,
        explicitRequired: this._explicitRequired,
        requiredMessage: this._requiredMessage,
        hasDefault: this._hasDefault,
        defaultValue: this._defaultValue,
      },
      ctx
    );

    if (presence.handled) {
      return presence.value;
    }

    let current = presence.value;
    const prevRawValue = ctx.rawValue;
    ctx.rawValue = current;

    try {
      // Run pre-transforms on non-nullish inputs
      if (current !== undefined && current !== null) {
        for (const fn of this._preTransforms) {
          current = await fn(current, ctx);
        }
      }

      // Type / structural validation
      const typeResult = await this._validateTypeAsync(current, ctx);
      if (!typeResult.valid) {
        return typeResult.value;
      }
      current = typeResult.value;

      // Execute all attached rules (sync and async)
      for (const rule of this._rules) {
        const outcome = await rule.validate(current, ctx);

        if (!rule.isSuper) {
          if (outcome === false) {
            ctx.addIssue({
              path: rule.path,
              code: rule.code,
              message: rule.message,
            });
          } else if (typeof outcome === 'string') {
            ctx.addIssue({
              path: rule.path,
              code: rule.code,
              message: outcome,
            });
          }
        }
      }

      // Apply post-transforms only when validation succeeded for this node
      if (ctx.errors.length === errorsBefore) {
        for (const fn of this._postTransforms) {
          current = await fn(current, ctx);
        }
      }

      return current;
    } finally {
      ctx.rawValue = prevRawValue;
    }
  }

  /**
   * Synchronously validates input and returns `{ success: true, data }` or `{ success: false, errors }`.
   *
   * @param {unknown} data
   * @returns {{ success: true, data: any } | { success: false, errors: Array<{ path: string, code: string, message: string }> }}
   */
  safeParse(data) {
    const ctx = new ValidationContext({
      rootData: data,
      parent: data,
      path: [],
      errors: [],
      isAsync: false,
    });

    const output = this._runSync(data, ctx);
    if (ctx.errors.length > 0) {
      return createSafeParseFailure(ctx.errors);
    }
    return { success: true, data: output };
  }

  /**
   * Synchronously validates input and returns validated data or throws a `ValidationError`.
   *
   * @param {unknown} data
   * @returns {any}
   */
  parse(data) {
    const result = this.safeParse(data);
    if (!result.success) {
      throw result.error;
    }
    return result.data;
  }

  /**
   * Asynchronously validates input and returns `{ success: true, data }` or `{ success: false, errors }`.
   *
   * @param {unknown} data
   * @returns {Promise<{ success: true, data: any } | { success: false, errors: Array<{ path: string, code: string, message: string }>, error: ValidationError }>}
   */
  async safeParseAsync(data) {
    const ctx = new ValidationContext({
      rootData: data,
      parent: data,
      path: [],
      errors: [],
      isAsync: true,
    });

    const output = await this._runAsync(data, ctx);
    if (ctx.errors.length > 0) {
      return createSafeParseFailure(ctx.errors);
    }
    return { success: true, data: output };
  }

  /**
   * Asynchronously validates input and returns validated data or throws a `ValidationError`.
   *
   * @param {unknown} data
   * @returns {Promise<any>}
   */
  async parseAsync(data) {
    const result = await this.safeParseAsync(data);
    if (!result.success) {
      throw result.error;
    }
    return result.data;
  }
}

exports.BaseSchema = BaseSchema;
