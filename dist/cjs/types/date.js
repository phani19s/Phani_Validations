'use strict';

const { BaseSchema } = require('../core/schema.js');
const { ERROR_CODES, DEFAULT_MESSAGES, getValueType } = require('../utils/messages.js');

/**
 * Normalizes a Date boundary argument into a Date instance.
 *
 * @param {Date | string | number} boundary
 * @returns {Date}
 */
function toDateBoundary(boundary) {
  const date = boundary instanceof Date ? boundary : new Date(boundary);
  if (Number.isNaN(date.getTime())) {
    throw new TypeError('Date boundary must be a valid Date, timestamp, or date string');
  }
  return date;
}

/**
 * Calculates age in completed years from a birth date relative to today.
 *
 * @param {Date} birthDate
 * @returns {number}
 */
function calculateAge(birthDate) {
  const today = new Date();
  let age = today.getUTCFullYear() - birthDate.getUTCFullYear();
  const monthDiff = today.getUTCMonth() - birthDate.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getUTCDate() < birthDate.getUTCDate())) {
    age -= 1;
  }
  return age;
}

/**
 * Coerces non-empty date strings or finite timestamps into Date instances.
 * Leaves empty/whitespace strings untouched so `.required()` reports a clean required error.
 *
 * @param {unknown} val
 * @returns {unknown}
 */
function coerceToDate(val) {
  if (val instanceof Date) return val;
  if (typeof val === 'number') {
    return Number.isFinite(val) ? new Date(val) : val;
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed.length === 0) return val;
    return new Date(trimmed);
  }
  return val;
}

class DateSchema extends BaseSchema {
  /**
   * @param {string | { message?: string, coerce?: boolean }} [messageOrOptions]
   */
  constructor(messageOrOptions) {
    super();
    if (typeof messageOrOptions === 'string') {
      this._typeMessage = messageOrOptions;
    } else if (messageOrOptions && typeof messageOrOptions === 'object') {
      this._typeMessage = messageOrOptions.message;
      if (messageOrOptions.coerce) {
        this._coercing = true;
        this._preTransforms.push(coerceToDate);
      }
    }
  }

  _clone() {
    const copy = new DateSchema(this._typeMessage);
    return this._copyBaseState(copy);
  }

  _validateTypeSync(value, ctx) {
    if (this._coercing && this._explicitRequired && typeof value === 'string' && value.trim() === '') {
      ctx.addIssue({
        code: ERROR_CODES.REQUIRED,
        message: this._requiredMessage || DEFAULT_MESSAGES.required(),
      });
      return { valid: false, value };
    }

    if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
      ctx.addIssue({
        code: value instanceof Date ? ERROR_CODES.INVALID_DATE : ERROR_CODES.INVALID_TYPE,
        message:
          this._typeMessage ||
          (value instanceof Date
            ? DEFAULT_MESSAGES.invalidDate()
            : DEFAULT_MESSAGES.invalidType('date', getValueType(value))),
      });
      return { valid: false, value };
    }
    return { valid: true, value };
  }

  /**
   * Enables coercion of valid date strings and numeric timestamps into `Date` instances.
   * Pass `false` to disable coercion on a cloned schema.
   *
   * @param {boolean} [enabled=true]
   */
  coerce(enabled = true) {
    const next = this._clone();
    if (!enabled) {
      next._coercing = false;
      next._preTransforms = next._preTransforms.filter((fn) => fn !== coerceToDate);
      return next;
    }
    if (!next._coercing) {
      next._coercing = true;
      next._preTransforms.unshift(coerceToDate);
    }
    return next;
  }

  min(minDate, message) {
    const boundary = toDateBoundary(minDate);
    return this._addRule({
      name: 'min',
      code: ERROR_CODES.TOO_SMALL,
      message: message || DEFAULT_MESSAGES.dateMin(boundary),
      validate: (value) => value.getTime() >= boundary.getTime(),
    });
  }

  minDate(minDate, message) {
    return this.min(minDate, message);
  }

  max(maxDate, message) {
    const boundary = toDateBoundary(maxDate);
    return this._addRule({
      name: 'max',
      code: ERROR_CODES.TOO_BIG,
      message: message || DEFAULT_MESSAGES.dateMax(boundary),
      validate: (value) => value.getTime() <= boundary.getTime(),
    });
  }

  maxDate(maxDate, message) {
    return this.max(maxDate, message);
  }

  between(minDate, maxDate, message) {
    const minBoundary = toDateBoundary(minDate);
    const maxBoundary = toDateBoundary(maxDate);
    return this._addRule({
      name: 'between',
      code: ERROR_CODES.TOO_SMALL,
      message: message || DEFAULT_MESSAGES.dateBetween(minBoundary, maxBoundary),
      validate: (value) =>
        value.getTime() >= minBoundary.getTime() && value.getTime() <= maxBoundary.getTime(),
    });
  }

  past(message) {
    return this._addRule({
      name: 'past',
      code: ERROR_CODES.NOT_PAST_DATE,
      message: message || DEFAULT_MESSAGES.datePast(),
      validate: (value) => value.getTime() < Date.now(),
    });
  }

  future(message) {
    return this._addRule({
      name: 'future',
      code: ERROR_CODES.NOT_FUTURE_DATE,
      message: message || DEFAULT_MESSAGES.dateFuture(),
      validate: (value) => value.getTime() > Date.now(),
    });
  }

  minAge(years, message) {
    return this._addRule({
      name: 'minAge',
      code: ERROR_CODES.AGE_TOO_YOUNG,
      message: message || DEFAULT_MESSAGES.ageTooYoung(years),
      validate: (value) => calculateAge(value) >= years,
    });
  }

  maxAge(years, message) {
    return this._addRule({
      name: 'maxAge',
      code: ERROR_CODES.AGE_TOO_OLD,
      message: message || DEFAULT_MESSAGES.ageTooOld(years),
      validate: (value) => calculateAge(value) <= years,
    });
  }
}

exports.DateSchema = DateSchema;
