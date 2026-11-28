'use strict';

/**
 * Standard error codes used across the schema validation engine.
 */
const ERROR_CODES = {
  REQUIRED: 'required',
  INVALID_TYPE: 'invalid_type',
  TOO_SMALL: 'too_small',
  TOO_BIG: 'too_big',
  INVALID_LENGTH: 'invalid_length',
  INVALID_EMAIL: 'invalid_email',
  INVALID_URL: 'invalid_url',
  INVALID_REGEX: 'invalid_regex',
  INVALID_NOT_REGEX: 'invalid_not_regex',
  INVALID_PHONE: 'invalid_phone',
  INVALID_UUID: 'invalid_uuid',
  INVALID_USERNAME: 'invalid_username',
  WEAK_PASSWORD: 'weak_password',
  MISSING_UPPERCASE: 'missing_uppercase',
  MISSING_LOWERCASE: 'missing_lowercase',
  MISSING_NUMBER: 'missing_number',
  MISSING_SPECIAL_CHAR: 'missing_special_char',
  NOT_UPPERCASE: 'not_uppercase',
  NOT_LOWERCASE: 'not_lowercase',
  NOT_ONLY_SPECIAL_CHARS: 'not_only_special_chars',
  HAS_SPECIAL_CHARS: 'has_special_chars',
  HAS_NUMBERS: 'has_numbers',
  HAS_SPACES: 'has_spaces',
  HAS_ALPHABETS: 'has_alphabets',
  INVALID_ALPHANUMERIC: 'invalid_alphanumeric',
  INVALID_ALPHABETS: 'invalid_alphabets',
  INVALID_DIGITS: 'invalid_digits',
  INVALID_NUMERIC: 'invalid_numeric',
  INVALID_ASCII: 'invalid_ascii',
  INVALID_HEX: 'invalid_hex',
  INVALID_HEX_COLOR: 'invalid_hex_color',
  INVALID_SLUG: 'invalid_slug',
  INVALID_JSON: 'invalid_json',
  INVALID_BASE64: 'invalid_base64',
  INVALID_IP: 'invalid_ip',
  INVALID_CREDIT_CARD: 'invalid_credit_card',
  INVALID_STARTS_WITH: 'invalid_starts_with',
  INVALID_ENDS_WITH: 'invalid_ends_with',
  INVALID_INCLUDES: 'invalid_includes',
  INVALID_EXCLUDES: 'invalid_excludes',
  INVALID_WORD_COUNT: 'invalid_word_count',
  NOT_POSITIVE: 'not_positive',
  NOT_NEGATIVE: 'not_negative',
  NOT_NONNEGATIVE: 'not_nonnegative',
  NOT_NONPOSITIVE: 'not_nonpositive',
  NOT_ZERO: 'not_zero',
  NOT_NONZERO: 'not_nonzero',
  NOT_INTEGER: 'not_integer',
  NOT_FLOAT: 'not_float',
  NOT_SAFE_INTEGER: 'not_safe_integer',
  NOT_EVEN: 'not_even',
  NOT_ODD: 'not_odd',
  NOT_FINITE: 'not_finite',
  NOT_MULTIPLE_OF: 'not_multiple_of',
  TOO_FEW_DECIMALS: 'too_few_decimals',
  TOO_MANY_DECIMALS: 'too_many_decimals',
  INVALID_PORT: 'invalid_port',
  INVALID_PERCENTAGE: 'invalid_percentage',
  NOT_IN_LIST: 'not_in_list',
  DISALLOWED_VALUE: 'disallowed_value',
  EXPECTED_TRUE: 'expected_true',
  EXPECTED_FALSE: 'expected_false',
  NOT_UNIQUE: 'not_unique',
  MISSING_ITEM: 'missing_item',
  FORBIDDEN_ITEM: 'forbidden_item',
  FAILED_EVERY: 'failed_every',
  FAILED_SOME: 'failed_some',
  INVALID_ENUM_VALUE: 'invalid_enum_value',
  INVALID_LITERAL: 'invalid_literal',
  INVALID_DATE: 'invalid_date',
  NOT_PAST_DATE: 'not_past_date',
  NOT_FUTURE_DATE: 'not_future_date',
  AGE_TOO_YOUNG: 'age_too_young',
  AGE_TOO_OLD: 'age_too_old',
  UNRECOGNIZED_KEYS: 'unrecognized_keys',
  TOO_FEW_KEYS: 'too_few_keys',
  TOO_MANY_KEYS: 'too_many_keys',
  INVALID_UNION: 'invalid_union',
  INVALID_TUPLE: 'invalid_tuple',
  CUSTOM: 'custom',
};

/**
 * Default message builders for built-in validation rules.
 */
const DEFAULT_MESSAGES = {
  required: () => 'This field is required',
  invalidType: (expected, received) => `Expected ${expected}, received ${received}`,
  stringMin: (min) => `Must be at least ${min} character${min === 1 ? '' : 's'}`,
  stringMax: (max) => `Must be at most ${max} character${max === 1 ? '' : 's'}`,
  stringLength: (len) => `Must be exactly ${len} character${len === 1 ? '' : 's'}`,
  stringNonempty: () => 'Must not be empty',
  invalidEmail: () => 'Invalid email address',
  invalidUrl: () => 'Invalid URL',
  invalidRegex: () => 'Invalid format',
  invalidNotRegex: () => 'Value matches a forbidden pattern',
  invalidPhone: () => 'Invalid phone number',
  invalidUuid: () => 'Invalid UUID',
  invalidUsername: () => 'Invalid username',
  weakPassword: () => 'Password does not meet complexity requirements',
  missingUppercase: () => 'Must contain at least one uppercase letter',
  missingLowercase: () => 'Must contain at least one lowercase letter',
  missingNumber: () => 'Must contain at least one number',
  missingSpecialChar: () => 'Must contain at least one special character',
  onlyUppercase: () => 'Must be all uppercase letters',
  onlyLowercase: () => 'Must be all lowercase letters',
  onlySpecialChars: () => 'Must contain only special characters',
  noSpecialChars: () => 'Must not contain special characters',
  noNumbers: () => 'Must not contain numbers',
  noSpaces: () => 'Must not contain spaces',
  noAlphabets: () => 'Must not contain alphabetic characters',
  invalidAlphanumeric: () => 'Must contain only alphanumeric characters',
  invalidAlphabets: () => 'Must contain only alphabetic characters',
  invalidDigits: () => 'Must contain only digits',
  invalidNumeric: () => 'Must be a valid numeric string',
  invalidAscii: () => 'Must contain only ASCII characters',
  invalidHex: () => 'Must be a valid hexadecimal string',
  invalidHexColor: () => 'Must be a valid hex color (e.g. #FFF or #FFFFFF)',
  invalidSlug: () => 'Must be a valid URL slug (lowercase letters, numbers, and hyphens)',
  invalidJson: () => 'Must be a valid JSON string',
  invalidBase64: () => 'Must be a valid Base64 string',
  invalidIp: (version) =>
    version === 'v4'
      ? 'Must be a valid IPv4 address'
      : version === 'v6'
        ? 'Must be a valid IPv6 address'
        : 'Must be a valid IP address',
  invalidCreditCard: () => 'Must be a valid credit card number',
  startsWith: (prefix) => `Must start with "${prefix}"`,
  endsWith: (suffix) => `Must end with "${suffix}"`,
  includes: (substr) => `Must include "${substr}"`,
  excludes: (substr) => `Must not include "${substr}"`,
  wordCount: (min, max) =>
    max !== undefined
      ? `Must contain between ${min} and ${max} words`
      : `Must contain at least ${min} word${min === 1 ? '' : 's'}`,
  numberMin: (min) => `Must be greater than or equal to ${min}`,
  numberMax: (max) => `Must be less than or equal to ${max}`,
  numberGt: (limit) => `Must be greater than ${limit}`,
  numberLt: (limit) => `Must be less than ${limit}`,
  numberBetween: (min, max) => `Must be between ${min} and ${max}`,
  positive: () => 'Must be a positive number',
  negative: () => 'Must be a negative number',
  nonnegative: () => 'Must be zero or a positive number',
  nonpositive: () => 'Must be zero or a negative number',
  zero: () => 'Must be zero',
  nonZero: () => 'Must not be zero',
  integer: () => 'Must be an integer',
  float: () => 'Must be a decimal (non-integer) number',
  safeInteger: () => 'Must be a safe integer',
  even: () => 'Must be an even integer',
  odd: () => 'Must be an odd integer',
  finite: () => 'Must be a finite number',
  multipleOf: (factor) => `Must be a multiple of ${factor}`,
  minDecimals: (places) =>
    `Must have at least ${places} decimal place${places === 1 ? '' : 's'}`,
  maxDecimals: (places) =>
    `Must have at most ${places} decimal place${places === 1 ? '' : 's'}`,
  decimalsRange: (min, max) =>
    `Must have between ${min} and ${max} decimal places`,
  invalidPort: () => 'Must be a valid port number (1-65535)',
  invalidPercentage: () => 'Must be a percentage between 0 and 100',
  oneOf: (values) => `Must be one of: ${values.map((val) => JSON.stringify(val)).join(', ')}`,
  notOneOf: (values) => `Must not be one of: ${values.map((val) => JSON.stringify(val)).join(', ')}`,
  expectedTrue: () => 'Must be true',
  expectedFalse: () => 'Must be false',
  arrayMin: (min) => `Must contain at least ${min} item${min === 1 ? '' : 's'}`,
  arrayMax: (max) => `Must contain at most ${max} item${max === 1 ? '' : 's'}`,
  arrayLength: (len) => `Must contain exactly ${len} item${len === 1 ? '' : 's'}`,
  arrayNonempty: () => 'Array must not be empty',
  arrayUnique: () => 'Array items must be unique',
  arrayIncludes: (item) => `Array must include ${JSON.stringify(item)}`,
  arrayExcludes: (item) => `Array must not include ${JSON.stringify(item)}`,
  arrayEvery: () => 'Every array item must satisfy the condition',
  arraySome: () => 'At least one array item must satisfy the condition',
  dateMin: (min) => `Date must be on or after ${min.toISOString()}`,
  dateMax: (max) => `Date must be on or before ${max.toISOString()}`,
  dateBetween: (min, max) => `Date must be between ${min.toISOString()} and ${max.toISOString()}`,
  datePast: () => 'Date must be in the past',
  dateFuture: () => 'Date must be in the future',
  ageTooYoung: (years) => `Must be at least ${years} years old`,
  ageTooOld: (years) => `Must be at most ${years} years old`,
  invalidDate: () => 'Invalid date',
  invalidEnum: (values) => `Invalid value. Expected one of: ${values.map((val) => JSON.stringify(val)).join(', ')}`,
  invalidLiteral: (expected) => `Expected literal value ${JSON.stringify(expected)}`,
  unrecognizedKeys: (keys) => `Unrecognized key(s) in object: ${keys.map((k) => `"${k}"`).join(', ')}`,
  minKeys: (min) => `Object must have at least ${min} key${min === 1 ? '' : 's'}`,
  maxKeys: (max) => `Object must have at most ${max} key${max === 1 ? '' : 's'}`,
  objectNonempty: () => 'Object must have at least one key',
  invalidUnion: () => 'Input did not match any of the allowed union schemas',
  invalidTupleLength: (len) => `Tuple must contain exactly ${len} item${len === 1 ? '' : 's'}`,
  custom: () => 'Custom validation failed',
};

/**
 * Returns a human-readable runtime type label for a value.
 *
 * @param {unknown} value
 * @returns {string}
 */
function getValueType(value) {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) return 'array';
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? 'Invalid Date' : 'date';
  if (typeof value === 'number' && Number.isNaN(value)) return 'NaN';
  return typeof value;
}

exports.getValueType = getValueType;
exports.ERROR_CODES = ERROR_CODES;
exports.DEFAULT_MESSAGES = DEFAULT_MESSAGES;
