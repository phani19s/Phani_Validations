'use strict';

const { isEmail, validateEmail } = require('./validators/email.js');
const { isPassword, isStrongPassword, validatePassword, getPasswordStrength } = require('./validators/password.js');
const { isNumber, isNumeric, hasNumbers, isDigits, hasDigits, isAlphabets, isAlpha, hasAlphabets, hasAlpha, isAlphanumeric, isSpecialChars, hasSpecialChars, hasNoSpecialChars, hasUppercase, hasLowercase, isUppercase, isLowercase, hasSpaces } = require('./validators/characters.js');
const { isEmpty, isRequired, isLength, isRange, isPhone, isURL, isUsername, isUUID, matches } = require('./validators/common.js');
const { validate } = require('./validators/schema.js');

const { v } = require('./core/validator.js');
const { fromConfig, SchemaConfigError } = require('./core/config.js');
const { BaseSchema } = require('./core/schema.js');
const { ValidationError } = require('./core/errors.js');
const { ValidationContext } = require('./core/context.js');
const { ERROR_CODES } = require('./utils/messages.js');
const { StringSchema } = require('./types/string.js');
const { NumberSchema } = require('./types/number.js');
const { BooleanSchema } = require('./types/boolean.js');
const { ArraySchema } = require('./types/array.js');
const { ObjectSchema } = require('./types/object.js');
const { DateSchema } = require('./types/date.js');
const { AnySchema } = require('./types/any.js');
const { EnumSchema } = require('./types/enum.js');
const { LiteralSchema } = require('./types/literal.js');
const { UnionSchema } = require('./types/union.js');
const { TupleSchema } = require('./types/tuple.js');
const { RecordSchema } = require('./types/record.js');



const validation = {
  v,
  fromConfig,
  SchemaConfigError,
  ValidationError,
  ERROR_CODES,
  isEmail,
  validateEmail,
  isPassword,
  isStrongPassword,
  validatePassword,
  getPasswordStrength,
  isNumber,
  isNumeric,
  hasNumbers,
  isDigits,
  hasDigits,
  isAlphabets,
  isAlpha,
  hasAlphabets,
  hasAlpha,
  isAlphanumeric,
  isSpecialChars,
  hasSpecialChars,
  hasNoSpecialChars,
  hasUppercase,
  hasLowercase,
  isUppercase,
  isLowercase,
  hasSpaces,
  isEmpty,
  isRequired,
  isLength,
  isRange,
  isPhone,
  isURL,
  isUsername,
  isUUID,
  matches,
  validate,
};

exports.validation = validation;
exports.v = v;
exports.fromConfig = fromConfig;
exports.SchemaConfigError = SchemaConfigError;
exports.ValidationError = ValidationError;
exports.ValidationContext = ValidationContext;
exports.ERROR_CODES = ERROR_CODES;
exports.BaseSchema = BaseSchema;
exports.StringSchema = StringSchema;
exports.NumberSchema = NumberSchema;
exports.BooleanSchema = BooleanSchema;
exports.ArraySchema = ArraySchema;
exports.ObjectSchema = ObjectSchema;
exports.DateSchema = DateSchema;
exports.AnySchema = AnySchema;
exports.EnumSchema = EnumSchema;
exports.LiteralSchema = LiteralSchema;
exports.UnionSchema = UnionSchema;
exports.TupleSchema = TupleSchema;
exports.RecordSchema = RecordSchema;
exports.isEmail = isEmail;
exports.validateEmail = validateEmail;
exports.isPassword = isPassword;
exports.isStrongPassword = isStrongPassword;
exports.validatePassword = validatePassword;
exports.getPasswordStrength = getPasswordStrength;
exports.isNumber = isNumber;
exports.isNumeric = isNumeric;
exports.hasNumbers = hasNumbers;
exports.isDigits = isDigits;
exports.hasDigits = hasDigits;
exports.isAlphabets = isAlphabets;
exports.isAlpha = isAlpha;
exports.hasAlphabets = hasAlphabets;
exports.hasAlpha = hasAlpha;
exports.isAlphanumeric = isAlphanumeric;
exports.isSpecialChars = isSpecialChars;
exports.hasSpecialChars = hasSpecialChars;
exports.hasNoSpecialChars = hasNoSpecialChars;
exports.hasUppercase = hasUppercase;
exports.hasLowercase = hasLowercase;
exports.isUppercase = isUppercase;
exports.isLowercase = isLowercase;
exports.hasSpaces = hasSpaces;
exports.isEmpty = isEmpty;
exports.isRequired = isRequired;
exports.isLength = isLength;
exports.isRange = isRange;
exports.isPhone = isPhone;
exports.isURL = isURL;
exports.isUsername = isUsername;
exports.isUUID = isUUID;
exports.matches = matches;
exports.validate = validate;
exports.default = validation;
