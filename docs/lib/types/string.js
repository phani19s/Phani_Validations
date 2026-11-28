import { BaseSchema } from '../core/schema.js';
import { ERROR_CODES, DEFAULT_MESSAGES, getValueType } from '../utils/messages.js';
import {
  createStringMinRule,
  createStringMaxRule,
  createStringLengthRule,
  createStringNonemptyRule,
  createEmailRule,
  createUrlRule,
  createRegexRule,
  createNotRegexRule,
  createPhoneRule,
  createUsernameRule,
  createPasswordRule,
  createUppercaseRule,
  createLowercaseRule,
  createOnlyUppercaseRule,
  createOnlyLowercaseRule,
  createHasNumberRule,
  createNoNumbersRule,
  createNoSpacesRule,
  createNoAlphabetsRule,
  createSpecialCharRule,
  createOnlySpecialCharsRule,
  createNoSpecialCharsRule,
  createAlphanumericRule,
  createAlphabetsRule,
  createDigitsRule,
  createNumericRule,
  createAsciiRule,
  createHexRule,
  createHexColorRule,
  createSlugRule,
  createJsonRule,
  createBase64Rule,
  createIpRule,
  createCreditCardRule,
  createUuidRule,
  createStartsWithRule,
  createEndsWithRule,
  createIncludesRule,
  createExcludesRule,
  createStringOneOfRule,
  createStringNotOneOfRule,
  createWordCountRule,
} from '../rules/string.js';

/**
 * Safely coerces primitive scalar values (numbers, booleans, bigints) into strings.
 * Objects, arrays, and symbols are left untouched so they fail type validation cleanly.
 *
 * @param {unknown} val
 * @returns {unknown}
 */
function coerceToString(val) {
  if (typeof val === 'string') return val;
  if (typeof val === 'number') {
    return Number.isNaN(val) ? val : String(val);
  }
  if (typeof val === 'boolean' || typeof val === 'bigint') {
    return String(val);
  }
  return val;
}

export class StringSchema extends BaseSchema {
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
        this._preTransforms.push(coerceToString);
      }
    }
  }

  _clone() {
    const copy = new StringSchema(this._typeMessage);
    return this._copyBaseState(copy);
  }

  /**
   * Coerces primitive values (finite numbers, booleans, bigints) into strings before validation.
   * Pass `false` to disable coercion on a cloned schema.
   *
   * @param {boolean} [enabled=true]
   */
  coerce(enabled = true) {
    const next = this._clone();
    if (!enabled) {
      next._coercing = false;
      next._preTransforms = next._preTransforms.filter((fn) => fn !== coerceToString);
      return next;
    }
    if (!next._coercing) {
      next._coercing = true;
      next._preTransforms.unshift(coerceToString);
    }
    return next;
  }

  _validateTypeSync(value, ctx) {
    if (typeof value !== 'string') {
      ctx.addIssue({
        code: ERROR_CODES.INVALID_TYPE,
        message: this._typeMessage || DEFAULT_MESSAGES.invalidType('string', getValueType(value)),
      });
      return { valid: false, value };
    }

    if (this._explicitRequired && value.length === 0) {
      ctx.addIssue({
        code: ERROR_CODES.REQUIRED,
        message: this._requiredMessage || DEFAULT_MESSAGES.required(),
      });
      return { valid: false, value };
    }

    return { valid: true, value };
  }

  min(length, message) {
    return this._addRule(createStringMinRule(length, message));
  }

  minLength(length, message) {
    return this.min(length, message);
  }

  max(length, message) {
    return this._addRule(createStringMaxRule(length, message));
  }

  maxLength(length, message) {
    return this.max(length, message);
  }

  length(exactLength, message) {
    return this._addRule(createStringLengthRule(exactLength, message));
  }

  nonempty(message) {
    return this._addRule(createStringNonemptyRule(message));
  }

  email(messageOrOptions) {
    return this._addRule(createEmailRule(messageOrOptions));
  }

  url(messageOrOptions) {
    return this._addRule(createUrlRule(messageOrOptions));
  }

  regex(pattern, message) {
    return this._addRule(createRegexRule(pattern, message));
  }

  pattern(pattern, message) {
    return this.regex(pattern, message);
  }

  notRegex(pattern, message) {
    return this._addRule(createNotRegexRule(pattern, message));
  }

  phone(messageOrOptions) {
    return this._addRule(createPhoneRule(messageOrOptions));
  }

  username(messageOrOptions) {
    return this._addRule(createUsernameRule(messageOrOptions));
  }

  password(messageOrOptions) {
    return this._addRule(createPasswordRule(messageOrOptions));
  }

  uppercase(message) {
    return this._addRule(createUppercaseRule(message));
  }

  lowercase(message) {
    return this._addRule(createLowercaseRule(message));
  }

  onlyUppercase(message) {
    return this._addRule(createOnlyUppercaseRule(message));
  }

  isUppercase(message) {
    return this.onlyUppercase(message);
  }

  onlyLowercase(message) {
    return this._addRule(createOnlyLowercaseRule(message));
  }

  isLowercase(message) {
    return this.onlyLowercase(message);
  }

  number(message) {
    return this._addRule(createHasNumberRule(message));
  }

  noNumbers(message) {
    return this._addRule(createNoNumbersRule(message));
  }

  noDigits(message) {
    return this.noNumbers(message);
  }

  noSpaces(message) {
    return this._addRule(createNoSpacesRule(message));
  }

  noAlphabets(message) {
    return this._addRule(createNoAlphabetsRule(message));
  }

  specialChar(messageOrOptions, maybeMessage) {
    return this._addRule(createSpecialCharRule(messageOrOptions, maybeMessage));
  }

  onlySpecialChars(messageOrOptions, maybeMessage) {
    return this._addRule(createOnlySpecialCharsRule(messageOrOptions, maybeMessage));
  }

  noSpecialChars(messageOrOptions, maybeMessage) {
    return this._addRule(createNoSpecialCharsRule(messageOrOptions, maybeMessage));
  }

  alphanumeric(messageOrOptions) {
    return this._addRule(createAlphanumericRule(messageOrOptions));
  }

  alphabets(messageOrOptions) {
    return this._addRule(createAlphabetsRule(messageOrOptions));
  }

  alpha(messageOrOptions) {
    return this.alphabets(messageOrOptions);
  }

  digits(message) {
    return this._addRule(createDigitsRule(message));
  }

  numeric(messageOrOptions) {
    return this._addRule(createNumericRule(messageOrOptions));
  }

  ascii(message) {
    return this._addRule(createAsciiRule(message));
  }

  hex(message) {
    return this._addRule(createHexRule(message));
  }

  hexColor(message) {
    return this._addRule(createHexColorRule(message));
  }

  slug(message) {
    return this._addRule(createSlugRule(message));
  }

  json(message) {
    return this._addRule(createJsonRule(message));
  }

  base64(message) {
    return this._addRule(createBase64Rule(message));
  }

  ip(versionOrMessage, maybeMessage) {
    return this._addRule(createIpRule(versionOrMessage, maybeMessage));
  }

  creditCard(message) {
    return this._addRule(createCreditCardRule(message));
  }

  uuid(versionOrMessage, maybeMessage) {
    return this._addRule(createUuidRule(versionOrMessage, maybeMessage));
  }

  startsWith(prefix, message) {
    return this._addRule(createStartsWithRule(prefix, message));
  }

  endsWith(suffix, message) {
    return this._addRule(createEndsWithRule(suffix, message));
  }

  includes(substring, message) {
    return this._addRule(createIncludesRule(substring, message));
  }

  excludes(substring, message) {
    return this._addRule(createExcludesRule(substring, message));
  }

  oneOf(allowedValues, message) {
    return this._addRule(createStringOneOfRule(allowedValues, message));
  }

  notOneOf(disallowedValues, message) {
    return this._addRule(createStringNotOneOfRule(disallowedValues, message));
  }

  wordCount(min, maxOrMessage, maybeMessage) {
    return this._addRule(createWordCountRule(min, maxOrMessage, maybeMessage));
  }

  /**
   * Trims leading and trailing whitespace before running required/length/format rules.
   */
  trim() {
    const next = this._clone();
    next._preTransforms.push((val) => (typeof val === 'string' ? val.trim() : val));
    return next;
  }

  /**
   * Converts string to lowercase before running validation rules.
   */
  toLowerCase() {
    const next = this._clone();
    next._preTransforms.push((val) => (typeof val === 'string' ? val.toLowerCase() : val));
    return next;
  }

  /**
   * Converts string to uppercase before running validation rules.
   */
  toUpperCase() {
    const next = this._clone();
    next._preTransforms.push((val) => (typeof val === 'string' ? val.toUpperCase() : val));
    return next;
  }
}
