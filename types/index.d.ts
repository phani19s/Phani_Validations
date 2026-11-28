// ============================================================================
// Legacy Predefined Validators (100% Backward Compatible)
// ============================================================================

export interface EmailValidationOptions {
  /** Whether to trim leading/trailing whitespace before validating. Default: `false`. */
  trim?: boolean;
  /** Whitelist of allowed email domains (case-insensitive). */
  allowedDomains?: string[];
  /** Blacklist of blocked email domains (case-insensitive). */
  blockedDomains?: string[];
}

export interface EmailValidationResult {
  valid: boolean;
  errors: string[];
}

export type PasswordStrength = 'weak' | 'medium' | 'strong';

export interface PasswordValidationOptions {
  /** Minimum password length. Default: `8`. */
  minLength?: number;
  /** Maximum password length. Default: `128`. */
  maxLength?: number;
  /** Require at least one uppercase letter. Default: `true`. */
  requireUppercase?: boolean;
  /** Require at least one lowercase letter. Default: `true`. */
  requireLowercase?: boolean;
  /** Require at least one digit (0-9). Default: `true`. */
  requireDigits?: boolean;
  /** Alias for `requireDigits`. */
  requireNumbers?: boolean;
  /** Require at least one special character. Default: `true`. */
  requireSpecialChars?: boolean;
  /** Optional custom string of characters treated as special characters. */
  specialChars?: string;
  /** Whether whitespace characters are allowed. Default: `false`. */
  allowSpaces?: boolean;
}

export interface PasswordChecks {
  minLength: boolean;
  maxLength: boolean;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  specialChars: boolean;
  noSpaces: boolean;
}

export interface PasswordValidationResult {
  valid: boolean;
  errors: string[];
  strength: PasswordStrength;
  checks: PasswordChecks;
}

export interface NumberValidationOptions {
  /** Allow leading "-" sign. Default: `true`. */
  allowNegative?: boolean;
  /** Allow decimal point. Default: `true`. */
  allowDecimal?: boolean;
  /** Allow leading "+" sign. Default: `true`. */
  allowPlus?: boolean;
}

export interface AlphabetValidationOptions {
  /** Allow spaces between alphabetic characters. Default: `false`. */
  allowSpaces?: boolean;
}

export interface AlphanumericValidationOptions {
  /** Allow spaces. Default: `false`. */
  allowSpaces?: boolean;
  /** Allow underscores ("_"). Default: `false`. */
  allowUnderscore?: boolean;
  /** Allow hyphens ("-"). Default: `false`. */
  allowHyphen?: boolean;
}

export interface EmptyValidationOptions {
  /** Treat whitespace-only strings as empty. Default: `true`. */
  ignoreWhitespace?: boolean;
}

export interface LengthValidationOptions {
  min?: number;
  max?: number;
}

export interface RangeValidationOptions {
  min?: number;
  max?: number;
}

export interface PhoneValidationOptions {
  minDigits?: number;
  maxDigits?: number;
  allowFormatting?: boolean;
}

export interface URLValidationOptions {
  requireProtocol?: boolean;
  protocols?: string[];
  allowLocalhost?: boolean;
}

export interface UsernameValidationOptions {
  minLength?: number;
  maxLength?: number;
  allowUnderscore?: boolean;
  allowHyphen?: boolean;
  allowDot?: boolean;
  mustStartWithLetter?: boolean;
}

export type UUIDVersion = 1 | 2 | 3 | 4 | 5 | 'all';

export type ValidatorFn = (
  value: unknown,
  contextOrOptions?: any
) => boolean | { valid: boolean; errors?: string[] };

export interface SchemaRuleObject {
  validator?: ValidatorFn;
  rule?: ValidatorFn;
  message?: string;
  options?: Record<string, unknown>;
}

export type SchemaRule = ValidatorFn | SchemaRuleObject;

export type ValidationSchema = Record<string, SchemaRule[]>;

export interface SchemaValidationResult {
  valid: boolean;
  errors: Record<string, string[]>;
}

// ============================================================================
// Dynamic Schema Validation Engine (`v`)
// ============================================================================

export interface ValidationIssue {
  path: string;
  code: string;
  message: string;
}

export interface FlattenedErrors {
  formErrors: string[];
  fieldErrors: Record<string, string[]>;
}

export type SafeParseSuccess<T> = {
  success: true;
  data: T;
};

export type SafeParseError = {
  success: false;
  errors: ValidationIssue[];
  /** Lazy `ValidationError` instance (with `.flatten()`) for this failure result. */
  readonly error: ValidationError;
};

export type SafeParseResult<T> = SafeParseSuccess<T> | SafeParseError;

export interface CustomRuleOptions {
  message?: string;
  code?: string;
  path?: string | Array<string | number>;
}

export interface AddIssueInput {
  path?: string | Array<string | number>;
  code?: string;
  message?: string;
}

export declare const ERROR_CODES: {
  readonly REQUIRED: 'required';
  readonly INVALID_TYPE: 'invalid_type';
  readonly TOO_SMALL: 'too_small';
  readonly TOO_BIG: 'too_big';
  readonly INVALID_LENGTH: 'invalid_length';
  readonly INVALID_EMAIL: 'invalid_email';
  readonly INVALID_URL: 'invalid_url';
  readonly INVALID_REGEX: 'invalid_regex';
  readonly INVALID_NOT_REGEX: 'invalid_not_regex';
  readonly INVALID_PHONE: 'invalid_phone';
  readonly INVALID_UUID: 'invalid_uuid';
  readonly INVALID_USERNAME: 'invalid_username';
  readonly WEAK_PASSWORD: 'weak_password';
  readonly MISSING_UPPERCASE: 'missing_uppercase';
  readonly MISSING_LOWERCASE: 'missing_lowercase';
  readonly MISSING_NUMBER: 'missing_number';
  readonly MISSING_SPECIAL_CHAR: 'missing_special_char';
  readonly NOT_UPPERCASE: 'not_uppercase';
  readonly NOT_LOWERCASE: 'not_lowercase';
  readonly NOT_ONLY_SPECIAL_CHARS: 'not_only_special_chars';
  readonly HAS_SPECIAL_CHARS: 'has_special_chars';
  readonly HAS_NUMBERS: 'has_numbers';
  readonly HAS_SPACES: 'has_spaces';
  readonly HAS_ALPHABETS: 'has_alphabets';
  readonly INVALID_ALPHANUMERIC: 'invalid_alphanumeric';
  readonly INVALID_ALPHABETS: 'invalid_alphabets';
  readonly INVALID_DIGITS: 'invalid_digits';
  readonly INVALID_NUMERIC: 'invalid_numeric';
  readonly INVALID_ASCII: 'invalid_ascii';
  readonly INVALID_HEX: 'invalid_hex';
  readonly INVALID_HEX_COLOR: 'invalid_hex_color';
  readonly INVALID_SLUG: 'invalid_slug';
  readonly INVALID_JSON: 'invalid_json';
  readonly INVALID_BASE64: 'invalid_base64';
  readonly INVALID_IP: 'invalid_ip';
  readonly INVALID_CREDIT_CARD: 'invalid_credit_card';
  readonly INVALID_STARTS_WITH: 'invalid_starts_with';
  readonly INVALID_ENDS_WITH: 'invalid_ends_with';
  readonly INVALID_INCLUDES: 'invalid_includes';
  readonly INVALID_EXCLUDES: 'invalid_excludes';
  readonly INVALID_WORD_COUNT: 'invalid_word_count';
  readonly NOT_POSITIVE: 'not_positive';
  readonly NOT_NEGATIVE: 'not_negative';
  readonly NOT_NONNEGATIVE: 'not_nonnegative';
  readonly NOT_NONPOSITIVE: 'not_nonpositive';
  readonly NOT_ZERO: 'not_zero';
  readonly NOT_NONZERO: 'not_nonzero';
  readonly NOT_INTEGER: 'not_integer';
  readonly NOT_FLOAT: 'not_float';
  readonly NOT_SAFE_INTEGER: 'not_safe_integer';
  readonly NOT_EVEN: 'not_even';
  readonly NOT_ODD: 'not_odd';
  readonly NOT_FINITE: 'not_finite';
  readonly NOT_MULTIPLE_OF: 'not_multiple_of';
  readonly TOO_FEW_DECIMALS: 'too_few_decimals';
  readonly TOO_MANY_DECIMALS: 'too_many_decimals';
  readonly INVALID_PORT: 'invalid_port';
  readonly INVALID_PERCENTAGE: 'invalid_percentage';
  readonly NOT_IN_LIST: 'not_in_list';
  readonly DISALLOWED_VALUE: 'disallowed_value';
  readonly EXPECTED_TRUE: 'expected_true';
  readonly EXPECTED_FALSE: 'expected_false';
  readonly NOT_UNIQUE: 'not_unique';
  readonly MISSING_ITEM: 'missing_item';
  readonly FORBIDDEN_ITEM: 'forbidden_item';
  readonly FAILED_EVERY: 'failed_every';
  readonly FAILED_SOME: 'failed_some';
  readonly INVALID_ENUM_VALUE: 'invalid_enum_value';
  readonly INVALID_LITERAL: 'invalid_literal';
  readonly INVALID_DATE: 'invalid_date';
  readonly NOT_PAST_DATE: 'not_past_date';
  readonly NOT_FUTURE_DATE: 'not_future_date';
  readonly AGE_TOO_YOUNG: 'age_too_young';
  readonly AGE_TOO_OLD: 'age_too_old';
  readonly UNRECOGNIZED_KEYS: 'unrecognized_keys';
  readonly TOO_FEW_KEYS: 'too_few_keys';
  readonly TOO_MANY_KEYS: 'too_many_keys';
  readonly INVALID_UNION: 'invalid_union';
  readonly INVALID_TUPLE: 'invalid_tuple';
  readonly CUSTOM: 'custom';
};

export declare class ValidationError extends Error {
  readonly errors: ValidationIssue[];
  readonly issues: ValidationIssue[];
  constructor(errors?: ValidationIssue[]);
  flatten(): FlattenedErrors;
}

export declare class SchemaConfigError extends TypeError {
  readonly path: string;
  readonly schemaType?: string;
  readonly rule?: string;
  constructor(message: string, details?: { path?: string; type?: string; rule?: string });
}

export declare class ValidationContext {
  readonly rootData: unknown;
  readonly data: unknown;
  readonly parent: unknown;
  readonly pathArray: Array<string | number>;
  readonly errors: ValidationIssue[];
  readonly isAsync: boolean;
  readonly path: string;
  child(segment: string | number, parentValue: unknown): ValidationContext;
  addIssue(issue?: AddIssueInput): void;
}

export type Infer<S> = S extends BaseSchema<infer TOut, any> ? TOut : never;
export type InferOutput<S> = Infer<S>;
export type InferInput<S> = S extends BaseSchema<any, infer TIn> ? TIn : never;

export type ObjectShape = Record<string, BaseSchema<any, any>>;

type OptionalOutputKeys<T extends ObjectShape> = {
  [K in keyof T]: undefined extends InferOutput<T[K]> ? K : never;
}[keyof T];

type RequiredOutputKeys<T extends ObjectShape> = Exclude<keyof T, OptionalOutputKeys<T>>;

export type InferObjectShape<T extends ObjectShape> = {
  [K in RequiredOutputKeys<T>]: InferOutput<T[K]>;
} & {
  [K in OptionalOutputKeys<T>]?: Exclude<InferOutput<T[K]>, undefined>;
};

type OptionalInputKeys<T extends ObjectShape> = {
  [K in keyof T]: undefined extends InferInput<T[K]> ? K : never;
}[keyof T];

type RequiredInputKeys<T extends ObjectShape> = Exclude<keyof T, OptionalInputKeys<T>>;

export type InferObjectInput<T extends ObjectShape> = {
  [K in RequiredInputKeys<T>]: InferInput<T[K]>;
} & {
  [K in OptionalInputKeys<T>]?: Exclude<InferInput<T[K]>, undefined>;
};

export declare class BaseSchema<TOutput = unknown, TInput = TOutput> {
  readonly _output?: TOutput;
  readonly _input?: TInput;
  required(
    enabledOrMessage?: boolean | string,
    maybeMessage?: string
  ): BaseSchema<Exclude<TOutput, undefined | null>, Exclude<TInput, undefined | null>>;
  optional(enabled?: boolean): BaseSchema<TOutput | undefined, TInput | undefined>;
  nullable(enabled?: boolean): BaseSchema<TOutput | null, TInput | null>;
  default(
    valueOrFn: TOutput | (() => TOutput)
  ): BaseSchema<Exclude<TOutput, undefined>, TInput | undefined>;
  transform<U>(
    fn: (value: TOutput, ctx: ValidationContext) => U | Promise<U>
  ): BaseSchema<U, TInput>;
  custom(
    fn: (value: TOutput, ctx: ValidationContext) => boolean | string | Promise<boolean | string>,
    messageOrOptions?: string | CustomRuleOptions
  ): this;
  refine(
    fn: (value: TOutput, ctx: ValidationContext) => boolean | string | Promise<boolean | string>,
    messageOrOptions?: string | CustomRuleOptions
  ): this;
  superRefine(fn: (value: TOutput, ctx: ValidationContext) => void | Promise<void>): this;
  when<S extends BaseSchema<any, any> = this>(
    condition: (data: any, ctx: ValidationContext) => boolean | Promise<boolean>,
    thenFn: (schema: this) => S,
    otherwiseFn?: (schema: this) => BaseSchema<any, any>
  ): this;
  parse(data: unknown): TOutput;
  safeParse(data: unknown): SafeParseResult<TOutput>;
  parseAsync(data: unknown): Promise<TOutput>;
  safeParseAsync(data: unknown): Promise<SafeParseResult<TOutput>>;
}

export declare class StringSchema<TOut = string, TIn = TOut> extends BaseSchema<TOut, TIn> {
  constructor(messageOrOptions?: string | { message?: string; coerce?: boolean });
  required(
    enabledOrMessage?: boolean | string,
    maybeMessage?: string
  ): StringSchema<Exclude<TOut, undefined | null>, Exclude<TIn, undefined | null>>;
  optional(enabled?: boolean): StringSchema<TOut | undefined, TIn | undefined>;
  nullable(enabled?: boolean): StringSchema<TOut | null, TIn | null>;
  default(
    valueOrFn: TOut | (() => TOut)
  ): StringSchema<Exclude<TOut, undefined>, TIn | undefined>;
  coerce(enabled?: true): StringSchema<TOut, TIn | number | boolean | bigint>;
  coerce(enabled: false): StringSchema<TOut, TOut>;
  min(length: number, message?: string): this;
  minLength(length: number, message?: string): this;
  max(length: number, message?: string): this;
  maxLength(length: number, message?: string): this;
  length(exactLength: number, message?: string): this;
  nonempty(message?: string): this;
  email(messageOrOptions?: string | (EmailValidationOptions & { message?: string })): this;
  url(messageOrOptions?: string | (URLValidationOptions & { message?: string })): this;
  regex(pattern: RegExp | string, message?: string): this;
  pattern(pattern: RegExp | string, message?: string): this;
  notRegex(pattern: RegExp | string, message?: string): this;
  phone(messageOrOptions?: string | (PhoneValidationOptions & { message?: string })): this;
  username(messageOrOptions?: string | (UsernameValidationOptions & { message?: string })): this;
  password(messageOrOptions?: string | (PasswordValidationOptions & { message?: string })): this;
  uppercase(message?: string): this;
  lowercase(message?: string): this;
  onlyUppercase(message?: string): this;
  isUppercase(message?: string): this;
  onlyLowercase(message?: string): this;
  isLowercase(message?: string): this;
  number(message?: string): this;
  noNumbers(message?: string): this;
  noDigits(message?: string): this;
  noSpaces(message?: string): this;
  noAlphabets(message?: string): this;
  specialChar(
    messageOrOptions?: string | { chars?: string; message?: string },
    maybeMessage?: string
  ): this;
  onlySpecialChars(
    messageOrOptions?: string | { chars?: string; message?: string },
    maybeMessage?: string
  ): this;
  noSpecialChars(
    messageOrOptions?: string | { chars?: string; message?: string },
    maybeMessage?: string
  ): this;
  alphanumeric(
    messageOrOptions?: string | (AlphanumericValidationOptions & { message?: string })
  ): this;
  alphabets(
    messageOrOptions?: string | (AlphabetValidationOptions & { message?: string })
  ): this;
  alpha(
    messageOrOptions?: string | (AlphabetValidationOptions & { message?: string })
  ): this;
  digits(message?: string): this;
  numeric(
    messageOrOptions?: string | (NumberValidationOptions & { message?: string })
  ): this;
  ascii(message?: string): this;
  hex(message?: string): this;
  hexColor(message?: string): this;
  slug(message?: string): this;
  json(message?: string): this;
  base64(message?: string): this;
  ip(versionOrMessage?: 'v4' | 'v6' | 'all' | string, maybeMessage?: string): this;
  creditCard(message?: string): this;
  uuid(versionOrMessage?: UUIDVersion | string, maybeMessage?: string): this;
  startsWith(prefix: string, message?: string): this;
  endsWith(suffix: string, message?: string): this;
  includes(substring: string, message?: string): this;
  excludes(substring: string, message?: string): this;
  oneOf(allowedValues: readonly string[], message?: string): this;
  notOneOf(disallowedValues: readonly string[], message?: string): this;
  wordCount(min: number, maxOrMessage?: number | string, maybeMessage?: string): this;
  trim(): this;
  toLowerCase(): this;
  toUpperCase(): this;
}

export declare class NumberSchema<TOut = number, TIn = TOut> extends BaseSchema<TOut, TIn> {
  constructor(messageOrOptions?: string | { message?: string; coerce?: boolean });
  required(
    enabledOrMessage?: boolean | string,
    maybeMessage?: string
  ): NumberSchema<Exclude<TOut, undefined | null>, Exclude<TIn, undefined | null>>;
  optional(enabled?: boolean): NumberSchema<TOut | undefined, TIn | undefined>;
  nullable(enabled?: boolean): NumberSchema<TOut | null, TIn | null>;
  default(
    valueOrFn: TOut | (() => TOut)
  ): NumberSchema<Exclude<TOut, undefined>, TIn | undefined>;
  coerce(enabled?: true): NumberSchema<TOut, TIn | string>;
  coerce(enabled: false): NumberSchema<TOut, TOut>;
  min(limit: number, message?: string): this;
  minValue(limit: number, message?: string): this;
  gte(limit: number, message?: string): this;
  max(limit: number, message?: string): this;
  maxValue(limit: number, message?: string): this;
  lte(limit: number, message?: string): this;
  gt(limit: number, message?: string): this;
  lt(limit: number, message?: string): this;
  between(min: number, max: number, message?: string): this;
  range(min: number, max: number, message?: string): this;
  positive(message?: string): this;
  negative(message?: string): this;
  nonnegative(message?: string): this;
  nonpositive(message?: string): this;
  zero(message?: string): this;
  nonZero(message?: string): this;
  integer(message?: string): this;
  int(message?: string): this;
  float(message?: string): this;
  decimal(message?: string): this;
  safeInteger(message?: string): this;
  even(message?: string): this;
  odd(message?: string): this;
  finite(message?: string): this;
  multipleOf(factor: number, message?: string): this;
  step(factor: number, message?: string): this;
  isDecimal(allowed?: boolean, message?: string): this;
  isNegative(allowed?: boolean, message?: string): this;
  minDecimals(places: number, message?: string): this;
  minDecimalValue(places: number, message?: string): this;
  maxDecimals(places: number, message?: string): this;
  maxDecimalValue(places: number, message?: string): this;
  decimals(exactPlaces: number, message?: string): this;
  decimals(minPlaces: number, maxPlaces: number, message?: string): this;
  port(message?: string): this;
  percentage(message?: string): this;
  oneOf(allowedValues: readonly number[], message?: string): this;
  notOneOf(disallowedValues: readonly number[], message?: string): this;
}

export declare class BooleanSchema<TOut = boolean, TIn = TOut> extends BaseSchema<TOut, TIn> {
  constructor(messageOrOptions?: string | { message?: string; coerce?: boolean });
  required(
    enabledOrMessage?: boolean | string,
    maybeMessage?: string
  ): BooleanSchema<Exclude<TOut, undefined | null>, Exclude<TIn, undefined | null>>;
  optional(enabled?: boolean): BooleanSchema<TOut | undefined, TIn | undefined>;
  nullable(enabled?: boolean): BooleanSchema<TOut | null, TIn | null>;
  default(
    valueOrFn: TOut | (() => TOut)
  ): BooleanSchema<Exclude<TOut, undefined>, TIn | undefined>;
  coerce(enabled?: true): BooleanSchema<TOut, TIn | string | number>;
  coerce(enabled: false): BooleanSchema<TOut, TOut>;
  isTrue(message?: string): this;
  truthy(message?: string): this;
  isFalse(message?: string): this;
}

export declare class DateSchema<TOut = Date, TIn = TOut> extends BaseSchema<TOut, TIn> {
  constructor(messageOrOptions?: string | { message?: string; coerce?: boolean });
  required(
    enabledOrMessage?: boolean | string,
    maybeMessage?: string
  ): DateSchema<Exclude<TOut, undefined | null>, Exclude<TIn, undefined | null>>;
  optional(enabled?: boolean): DateSchema<TOut | undefined, TIn | undefined>;
  nullable(enabled?: boolean): DateSchema<TOut | null, TIn | null>;
  default(
    valueOrFn: TOut | (() => TOut)
  ): DateSchema<Exclude<TOut, undefined>, TIn | undefined>;
  coerce(enabled?: true): DateSchema<TOut, TIn | string | number>;
  coerce(enabled: false): DateSchema<TOut, TOut>;
  min(minDate: Date | string | number, message?: string): this;
  minDate(minDate: Date | string | number, message?: string): this;
  max(maxDate: Date | string | number, message?: string): this;
  maxDate(maxDate: Date | string | number, message?: string): this;
  between(minDate: Date | string | number, maxDate: Date | string | number, message?: string): this;
  past(message?: string): this;
  future(message?: string): this;
  minAge(years: number, message?: string): this;
  maxAge(years: number, message?: string): this;
}

export declare class AnySchema<T = any> extends BaseSchema<T, T> {
  constructor();
}

export declare class EnumSchema<TOut = string, TIn = TOut> extends BaseSchema<TOut, TIn> {
  readonly values: readonly TOut[];
  constructor(values: readonly TOut[], message?: string);
  required(
    message?: string
  ): EnumSchema<Exclude<TOut, undefined | null>, Exclude<TIn, undefined | null>>;
  optional(): EnumSchema<TOut | undefined, TIn | undefined>;
  nullable(): EnumSchema<TOut | null, TIn | null>;
  default(
    valueOrFn: TOut | (() => TOut)
  ): EnumSchema<Exclude<TOut, undefined>, TIn | undefined>;
}

export declare class LiteralSchema<
  TOut = string | number | boolean | null | undefined,
  TIn = TOut
> extends BaseSchema<TOut, TIn> {
  readonly value: TOut;
  constructor(expectedValue: TOut, message?: string);
  required(
    message?: string
  ): LiteralSchema<Exclude<TOut, undefined | null>, Exclude<TIn, undefined | null>>;
  optional(): LiteralSchema<TOut | undefined, TIn | undefined>;
  nullable(): LiteralSchema<TOut | null, TIn | null>;
  default(
    valueOrFn: TOut | (() => TOut)
  ): LiteralSchema<Exclude<TOut, undefined>, TIn | undefined>;
}

export declare class UnionSchema<
  T extends readonly BaseSchema<any, any>[] = BaseSchema<any, any>[]
> extends BaseSchema<InferOutput<T[number]>, InferInput<T[number]>> {
  readonly options: T;
  constructor(schemas: T, message?: string);
}

export type InferTuple<T extends readonly BaseSchema<any, any>[]> = {
  [K in keyof T]: InferOutput<T[K]>;
};

export type InferTupleInput<T extends readonly BaseSchema<any, any>[]> = {
  [K in keyof T]: InferInput<T[K]>;
};

export declare class TupleSchema<
  T extends readonly BaseSchema<any, any>[] = BaseSchema<any, any>[]
> extends BaseSchema<InferTuple<T>, InferTupleInput<T>> {
  readonly items: T;
  constructor(itemSchemas: T, message?: string);
}

export declare class RecordSchema<
  TValOut = any,
  TKeyOut extends string = string,
  TValIn = TValOut
> extends BaseSchema<Record<TKeyOut, TValOut>, Record<string, TValIn>> {
  readonly keySchema: BaseSchema<TKeyOut, any> | null;
  readonly valueSchema: BaseSchema<TValOut, TValIn>;
  constructor(valueSchema: BaseSchema<TValOut, TValIn>, message?: string);
  constructor(
    keySchema: BaseSchema<TKeyOut, any>,
    valueSchema: BaseSchema<TValOut, TValIn>,
    message?: string
  );
}

export declare class ArraySchema<
  TItemOut = any,
  TOut = TItemOut[],
  TItemIn = TItemOut,
  TIn = TItemIn[]
> extends BaseSchema<TOut, TIn> {
  constructor(itemSchema?: BaseSchema<TItemOut, TItemIn> | null, message?: string);
  required(
    message?: string
  ): ArraySchema<TItemOut, Exclude<TOut, undefined | null>, TItemIn, Exclude<TIn, undefined | null>>;
  optional(): ArraySchema<TItemOut, TOut | undefined, TItemIn, TIn | undefined>;
  nullable(): ArraySchema<TItemOut, TOut | null, TItemIn, TIn | null>;
  default(
    valueOrFn: TOut | (() => TOut)
  ): ArraySchema<TItemOut, Exclude<TOut, undefined>, TItemIn, TIn | undefined>;
  of<UOut, UIn = UOut>(
    itemSchema: BaseSchema<UOut, UIn>
  ): ArraySchema<UOut, UOut[], UIn, UIn[]>;
  min(length: number, message?: string): this;
  minItems(length: number, message?: string): this;
  max(length: number, message?: string): this;
  maxItems(length: number, message?: string): this;
  length(exactLength: number, message?: string): this;
  nonempty(message?: string): this;
  unique(
    messageOrSelector?: string | ((item: TItemOut) => unknown),
    maybeMessage?: string
  ): this;
  includes(expectedItem: TItemOut, message?: string): this;
  excludes(forbiddenItem: TItemOut, message?: string): this;
  every(predicate: (item: TItemOut, index: number, arr: TItemOut[]) => boolean, message?: string): this;
  some(predicate: (item: TItemOut, index: number, arr: TItemOut[]) => boolean, message?: string): this;
}

export declare class ObjectSchema<
  TShape extends ObjectShape = ObjectShape,
  TOut = InferObjectShape<TShape>,
  TIn = InferObjectInput<TShape>
> extends BaseSchema<TOut, TIn> {
  readonly shape: TShape;
  constructor(shape?: TShape, message?: string);
  required(
    message?: string
  ): ObjectSchema<TShape, Exclude<TOut, undefined | null>, Exclude<TIn, undefined | null>>;
  optional(): ObjectSchema<TShape, TOut | undefined, TIn | undefined>;
  nullable(): ObjectSchema<TShape, TOut | null, TIn | null>;
  default(
    valueOrFn: TOut | (() => TOut)
  ): ObjectSchema<TShape, Exclude<TOut, undefined>, TIn | undefined>;
  extend<TExtra extends ObjectShape>(
    additionalShape: TExtra | ObjectSchema<TExtra, any, any>
  ): ObjectSchema<Omit<TShape, keyof TExtra> & TExtra>;
  merge<TExtra extends ObjectShape>(
    other: TExtra | ObjectSchema<TExtra, any, any>
  ): ObjectSchema<Omit<TShape, keyof TExtra> & TExtra>;
  pick<K extends keyof TShape>(
    keys: readonly K[] | Partial<Record<K, true>>
  ): ObjectSchema<Pick<TShape, K>>;
  omit<K extends keyof TShape>(
    keys: readonly K[] | Partial<Record<K, true>>
  ): ObjectSchema<Omit<TShape, K>>;
  partial(): ObjectSchema<{
    [K in keyof TShape]: BaseSchema<InferOutput<TShape[K]> | undefined, InferInput<TShape[K]> | undefined>;
  }>;
  partial<K extends keyof TShape>(
    keys: readonly K[] | Partial<Record<K, true>>
  ): ObjectSchema<
    Omit<TShape, K> & {
      [P in K]: BaseSchema<InferOutput<TShape[P]> | undefined, InferInput<TShape[P]> | undefined>;
    }
  >;
  requiredKeys(): ObjectSchema<{
    [K in keyof TShape]: BaseSchema<
      Exclude<InferOutput<TShape[K]>, undefined | null>,
      Exclude<InferInput<TShape[K]>, undefined | null>
    >;
  }>;
  requiredKeys<K extends keyof TShape>(
    keys: readonly K[] | Partial<Record<K, true>>
  ): ObjectSchema<
    Omit<TShape, K> & {
      [P in K]: BaseSchema<
        Exclude<InferOutput<TShape[P]>, undefined | null>,
        Exclude<InferInput<TShape[P]>, undefined | null>
      >;
    }
  >;
  strict(message?: string): this;
  passthrough(): this;
  minKeys(min: number, message?: string): this;
  maxKeys(max: number, message?: string): this;
  nonempty(message?: string): this;
}

export declare const v: {
  string(message?: string): StringSchema;
  string(options: { message?: string; coerce: true }): StringSchema<string, string | number | boolean | bigint>;
  string(options: { message?: string; coerce?: boolean }): StringSchema;
  number(message?: string): NumberSchema;
  number(options: { message?: string; coerce: true }): NumberSchema<number, number | string>;
  number(options: { message?: string; coerce?: boolean }): NumberSchema;
  boolean(message?: string): BooleanSchema;
  boolean(options: { message?: string; coerce: true }): BooleanSchema<boolean, boolean | string | number>;
  boolean(options: { message?: string; coerce?: boolean }): BooleanSchema;
  array<TOut = any, TIn = TOut>(
    itemSchema?: BaseSchema<TOut, TIn>,
    message?: string
  ): ArraySchema<TOut, TOut[], TIn, TIn[]>;
  object<TShape extends ObjectShape = ObjectShape>(
    shape?: TShape,
    message?: string
  ): ObjectSchema<TShape>;
  date(message?: string): DateSchema;
  date(options: { message?: string; coerce: true }): DateSchema<Date, Date | string | number>;
  date(options: { message?: string; coerce?: boolean }): DateSchema;
  any(): AnySchema;
  enum<const T extends readonly [unknown, ...unknown[]]>(
    values: T,
    message?: string
  ): EnumSchema<T[number]>;
  enum<T>(values: readonly T[], message?: string): EnumSchema<T>;
  literal<const T extends string | number | boolean | null | undefined>(
    value: T,
    message?: string
  ): LiteralSchema<T>;
  union<const T extends readonly [BaseSchema<any, any>, BaseSchema<any, any>, ...BaseSchema<any, any>[]]>(
    schemas: T,
    message?: string
  ): UnionSchema<T>;
  tuple<const T extends readonly BaseSchema<any, any>[]>(
    schemas: T,
    message?: string
  ): TupleSchema<T>;
  record<TValOut, TValIn = TValOut>(
    valueSchema: BaseSchema<TValOut, TValIn>,
    message?: string
  ): RecordSchema<TValOut, string, TValIn>;
  record<TKeyOut extends string, TValOut, TValIn = TValOut>(
    keySchema: BaseSchema<TKeyOut, any>,
    valueSchema: BaseSchema<TValOut, TValIn>,
    message?: string
  ): RecordSchema<TValOut, TKeyOut, TValIn>;
  readonly coerce: {
    string(message?: string): StringSchema<string, string | number | boolean | bigint>;
    number(message?: string): NumberSchema<number, number | string>;
    boolean(message?: string): BooleanSchema<boolean, boolean | string | number>;
    date(message?: string): DateSchema<Date, Date | string | number>;
  };
  fromConfig(config: NumberFieldConfig, options?: FromConfigOptions): NumberSchema<number, number | string>;
  fromConfig(config: StringFieldConfig, options?: FromConfigOptions): StringSchema;
  fromConfig(config: BooleanFieldConfig, options?: FromConfigOptions): BooleanSchema;
  fromConfig(config: DateFieldConfig, options?: FromConfigOptions): DateSchema<Date, Date | string | number>;
  fromConfig(config: ArrayFieldConfig, options?: FromConfigOptions): ArraySchema;
  fromConfig(config: ObjectFieldConfig | Record<string, FieldConfig | BaseSchema<any, any>>, options?: FromConfigOptions): ObjectSchema;
  fromConfig(config: FieldConfig | BaseSchema<any, any>, options?: FromConfigOptions): BaseSchema<any, any>;
};

export interface FromConfigOptions {
  /** Override default coercion behavior (defaults to `true` for number and date fields). */
  coerce?: boolean;
}

export interface CommonFieldValidationConfig {
  required?: boolean | string;
  optional?: boolean;
  nullable?: boolean;
  default?: unknown;
  coerce?: boolean;
  messages?: Record<string, string>;
  custom?:
    | ((value: any, ctx: ValidationContext) => boolean | string | Promise<boolean | string>)
    | Array<
        | ((value: any, ctx: ValidationContext) => boolean | string | Promise<boolean | string>)
        | {
            validator?: (value: any, ctx: ValidationContext) => boolean | string | Promise<boolean | string>;
            fn?: (value: any, ctx: ValidationContext) => boolean | string | Promise<boolean | string>;
            message?: string;
          }
      >;
}

export interface NumberFieldValidationConfig extends CommonFieldValidationConfig {
  minValue?: number;
  maxValue?: number;
  min?: number;
  max?: number;
  gt?: number;
  lt?: number;
  isDecimal?: boolean;
  mustBeDecimal?: boolean;
  float?: boolean;
  integer?: boolean;
  int?: boolean;
  minDecimalValue?: number;
  maxDecimalValue?: number;
  minDecimals?: number;
  maxDecimals?: number;
  isNegative?: boolean;
  negativeOnly?: boolean;
  negative?: boolean;
  positive?: boolean;
  nonnegative?: boolean;
  nonpositive?: boolean;
  zero?: boolean;
  nonZero?: boolean;
  even?: boolean;
  odd?: boolean;
  finite?: boolean;
  safeInteger?: boolean;
  multipleOf?: number;
  step?: number;
  port?: boolean;
  percentage?: boolean;
  oneOf?: number[];
  notOneOf?: number[];
}

export interface NumberFieldConfig extends NumberFieldValidationConfig {
  type: 'number';
  validation?: NumberFieldValidationConfig;
  rules?: NumberFieldValidationConfig;
}

export interface StringFieldConfig extends CommonFieldValidationConfig {
  type: 'string';
  validation?: Record<string, any>;
  rules?: Record<string, any>;
  [key: string]: any;
}

export interface BooleanFieldConfig extends CommonFieldValidationConfig {
  type: 'boolean';
  validation?: CommonFieldValidationConfig & { isTrue?: boolean; isFalse?: boolean };
  rules?: CommonFieldValidationConfig & { isTrue?: boolean; isFalse?: boolean };
}

export interface DateFieldConfig extends CommonFieldValidationConfig {
  type: 'date';
  validation?: CommonFieldValidationConfig & {
    minDate?: Date | string | number;
    maxDate?: Date | string | number;
    min?: Date | string | number;
    max?: Date | string | number;
    past?: boolean;
    future?: boolean;
    minAge?: number;
    maxAge?: number;
  };
  rules?: Record<string, any>;
}

export interface ArrayFieldConfig extends CommonFieldValidationConfig {
  type: 'array';
  items?: FieldConfig | BaseSchema<any, any>;
  of?: FieldConfig | BaseSchema<any, any>;
  validation?: Record<string, any>;
  rules?: Record<string, any>;
}

export interface ObjectFieldConfig extends CommonFieldValidationConfig {
  type: 'object';
  fields?: Record<string, FieldConfig | BaseSchema<any, any>>;
  properties?: Record<string, FieldConfig | BaseSchema<any, any>>;
  shape?: Record<string, FieldConfig | BaseSchema<any, any>>;
  validation?: Record<string, any>;
  rules?: Record<string, any>;
}

export type FieldConfig =
  | NumberFieldConfig
  | StringFieldConfig
  | BooleanFieldConfig
  | DateFieldConfig
  | ArrayFieldConfig
  | ObjectFieldConfig
  | ({ type: 'enum'; values: readonly unknown[] } & CommonFieldValidationConfig)
  | ({ type: 'literal'; value: unknown } & CommonFieldValidationConfig)
  | ({ type: 'any' } & CommonFieldValidationConfig);

export declare function fromConfig(
  config: NumberFieldConfig,
  options?: FromConfigOptions
): NumberSchema<number, number | string>;
export declare function fromConfig(
  config: StringFieldConfig,
  options?: FromConfigOptions
): StringSchema;
export declare function fromConfig(
  config: BooleanFieldConfig,
  options?: FromConfigOptions
): BooleanSchema;
export declare function fromConfig(
  config: DateFieldConfig,
  options?: FromConfigOptions
): DateSchema<Date, Date | string | number>;
export declare function fromConfig(
  config: ArrayFieldConfig,
  options?: FromConfigOptions
): ArraySchema;
export declare function fromConfig(
  config: ObjectFieldConfig | Record<string, FieldConfig | BaseSchema<any, any>>,
  options?: FromConfigOptions
): ObjectSchema;
export declare function fromConfig(
  config: FieldConfig | BaseSchema<any, any>,
  options?: FromConfigOptions
): BaseSchema<any, any>;

// ============================================================================
// Existing 34 Predefined Validator Exports
// ============================================================================

// Email
export declare function isEmail(value: unknown, options?: EmailValidationOptions): boolean;
export declare function validateEmail(
  value: unknown,
  options?: EmailValidationOptions
): EmailValidationResult;

// Password
export declare function isPassword(value: unknown, options?: PasswordValidationOptions): boolean;
export declare function isStrongPassword(
  value: unknown,
  options?: PasswordValidationOptions
): boolean;
export declare function validatePassword(
  value: unknown,
  options?: PasswordValidationOptions
): PasswordValidationResult;
export declare function getPasswordStrength(value: unknown): PasswordStrength;

// Numbers & Digits
export declare function isNumber(value: unknown, options?: NumberValidationOptions): boolean;
export declare function isNumeric(value: unknown, options?: NumberValidationOptions): boolean;
export declare function hasNumbers(value: unknown): boolean;
export declare function isDigits(value: unknown): boolean;
export declare function hasDigits(value: unknown): boolean;

// Alphabets & Alphanumeric
export declare function isAlphabets(value: unknown, options?: AlphabetValidationOptions): boolean;
export declare function isAlpha(value: unknown, options?: AlphabetValidationOptions): boolean;
export declare function hasAlphabets(value: unknown): boolean;
export declare function hasAlpha(value: unknown): boolean;
export declare function isAlphanumeric(
  value: unknown,
  options?: AlphanumericValidationOptions
): boolean;

// Special Characters & Case
export declare function isSpecialChars(value: unknown, customChars?: string): boolean;
export declare function hasSpecialChars(value: unknown, customChars?: string): boolean;
export declare function hasNoSpecialChars(value: unknown, customChars?: string): boolean;
export declare function hasUppercase(value: unknown): boolean;
export declare function hasLowercase(value: unknown): boolean;
export declare function isUppercase(value: unknown): boolean;
export declare function isLowercase(value: unknown): boolean;
export declare function hasSpaces(value: unknown): boolean;

// Common Validators
export declare function isEmpty(value: unknown, options?: EmptyValidationOptions): boolean;
export declare function isRequired(value: unknown, options?: EmptyValidationOptions): boolean;
export declare function isLength(value: unknown, options?: LengthValidationOptions): boolean;
export declare function isRange(value: unknown, options?: RangeValidationOptions): boolean;
export declare function isPhone(value: unknown, options?: PhoneValidationOptions): boolean;
export declare function isURL(value: unknown, options?: URLValidationOptions): boolean;
export declare function isUsername(value: unknown, options?: UsernameValidationOptions): boolean;
export declare function isUUID(value: unknown, version?: UUIDVersion): boolean;
export declare function matches(value: unknown, pattern: RegExp | string, flags?: string): boolean;

// Legacy Schema Validation
export declare function validate(
  data: Record<string, unknown>,
  schema: ValidationSchema
): SchemaValidationResult;

export interface ValidationSuite {
  v: typeof v;
  fromConfig: typeof fromConfig;
  SchemaConfigError: typeof SchemaConfigError;
  ValidationError: typeof ValidationError;
  ERROR_CODES: typeof ERROR_CODES;
  isEmail: typeof isEmail;
  validateEmail: typeof validateEmail;
  isPassword: typeof isPassword;
  isStrongPassword: typeof isStrongPassword;
  validatePassword: typeof validatePassword;
  getPasswordStrength: typeof getPasswordStrength;
  isNumber: typeof isNumber;
  isNumeric: typeof isNumeric;
  hasNumbers: typeof hasNumbers;
  isDigits: typeof isDigits;
  hasDigits: typeof hasDigits;
  isAlphabets: typeof isAlphabets;
  isAlpha: typeof isAlpha;
  hasAlphabets: typeof hasAlphabets;
  hasAlpha: typeof hasAlpha;
  isAlphanumeric: typeof isAlphanumeric;
  isSpecialChars: typeof isSpecialChars;
  hasSpecialChars: typeof hasSpecialChars;
  hasNoSpecialChars: typeof hasNoSpecialChars;
  hasUppercase: typeof hasUppercase;
  hasLowercase: typeof hasLowercase;
  isUppercase: typeof isUppercase;
  isLowercase: typeof isLowercase;
  hasSpaces: typeof hasSpaces;
  isEmpty: typeof isEmpty;
  isRequired: typeof isRequired;
  isLength: typeof isLength;
  isRange: typeof isRange;
  isPhone: typeof isPhone;
  isURL: typeof isURL;
  isUsername: typeof isUsername;
  isUUID: typeof isUUID;
  matches: typeof matches;
  validate: typeof validate;
}

export declare const validation: ValidationSuite;
export default validation;
