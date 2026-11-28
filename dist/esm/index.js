import { isEmail, validateEmail } from './validators/email.js';
import {
  isPassword,
  isStrongPassword,
  validatePassword,
  getPasswordStrength,
} from './validators/password.js';
import {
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
} from './validators/characters.js';
import {
  isEmpty,
  isRequired,
  isLength,
  isRange,
  isPhone,
  isURL,
  isUsername,
  isUUID,
  matches,
} from './validators/common.js';
import { validate } from './validators/schema.js';

import { v } from './core/validator.js';
import { fromConfig, SchemaConfigError } from './core/config.js';
import { BaseSchema } from './core/schema.js';
import { ValidationError } from './core/errors.js';
import { ValidationContext } from './core/context.js';
import { ERROR_CODES } from './utils/messages.js';
import { StringSchema } from './types/string.js';
import { NumberSchema } from './types/number.js';
import { BooleanSchema } from './types/boolean.js';
import { ArraySchema } from './types/array.js';
import { ObjectSchema } from './types/object.js';
import { DateSchema } from './types/date.js';
import { AnySchema } from './types/any.js';
import { EnumSchema } from './types/enum.js';
import { LiteralSchema } from './types/literal.js';
import { UnionSchema } from './types/union.js';
import { TupleSchema } from './types/tuple.js';
import { RecordSchema } from './types/record.js';

export {
  // Dynamic Schema Engine
  v,
  fromConfig,
  SchemaConfigError,
  ValidationError,
  ValidationContext,
  ERROR_CODES,
  BaseSchema,
  StringSchema,
  NumberSchema,
  BooleanSchema,
  ArraySchema,
  ObjectSchema,
  DateSchema,
  AnySchema,
  EnumSchema,
  LiteralSchema,
  UnionSchema,
  TupleSchema,
  RecordSchema,
  // Email
  isEmail,
  validateEmail,
  // Password
  isPassword,
  isStrongPassword,
  validatePassword,
  getPasswordStrength,
  // Numbers & Digits
  isNumber,
  isNumeric,
  hasNumbers,
  isDigits,
  hasDigits,
  // Alphabets & Alphanumeric
  isAlphabets,
  isAlpha,
  hasAlphabets,
  hasAlpha,
  isAlphanumeric,
  // Special Characters & Case
  isSpecialChars,
  hasSpecialChars,
  hasNoSpecialChars,
  hasUppercase,
  hasLowercase,
  isUppercase,
  isLowercase,
  hasSpaces,
  // Common Validators
  isEmpty,
  isRequired,
  isLength,
  isRange,
  isPhone,
  isURL,
  isUsername,
  isUUID,
  matches,
  // Schema / Object Validation (legacy helper)
  validate,
};

export const validation = {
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

export default validation;
