export const NAV_GROUPS = [
  {
    title: 'Documentation',
    items: [
      { id: 'intro', label: 'Intro' },
      { id: 'basic-usage', label: 'Basic usage' },
      { id: 'schema-types', label: 'Defining schemas' },
      { id: 'string-methods', label: 'String & characters' },
      { id: 'number-methods', label: 'Number & decimals' },
      { id: 'coercion-modifiers', label: 'Coercion & modifiers' },
      { id: 'objects-arrays', label: 'Objects & arrays' },
      { id: 'custom-async', label: 'Custom & async rules' },
      { id: 'conditional', label: 'Conditional (.when)' },
    ],
  },
  {
    title: 'Dynamic & Ecosystem',
    items: [
      { id: 'config-driven', label: 'Config-driven (v.fromConfig)', pill: 'NEW' },
      { id: 'react-integration', label: 'React hook (/react)', pill: 'NEW' },
      { id: 'typescript', label: 'TypeScript inference' },
      { id: 'predefined-validators', label: 'Predefined validators (34)' },
      { id: 'playground', label: 'Live Playground', pill: 'LIVE' },
    ],
  },
];

export const SEARCH_INDEX = [
  { title: 'Intro & Installation', desc: 'Overview, npm install, zero-dependency architecture', page: 'intro', cat: 'Docs' },
  { title: 'parse() & safeParse()', desc: 'Sync & async parsing, ValidationError, flatten()', page: 'basic-usage', cat: 'Core' },
  { title: 'parseAsync() & safeParseAsync()', desc: 'Asynchronous validation execution methods', page: 'basic-usage', cat: 'Core' },
  { title: 'ValidationError & .flatten()', desc: 'Structured errors with fieldErrors and formErrors', page: 'basic-usage', cat: 'Errors' },
  { title: 'v.string() / v.number() / v.boolean()', desc: 'Primitive schema builders', page: 'schema-types', cat: 'Types' },
  { title: 'v.date() / v.enum() / v.literal() / v.any()', desc: 'Date, Enum, Literal, and Any schema types', page: 'schema-types', cat: 'Types' },
  { title: 'v.union() / v.tuple() / v.record()', desc: 'Schema combinators for unions, tuples, and dynamic maps', page: 'schema-types', cat: 'Combinators' },
  { title: 'String: min(), minLength(), max(), maxLength(), length()', desc: 'String length and wordCount rules', page: 'string-methods', cat: 'String' },
  { title: 'String: email(), url(), phone(), username(), password(), uuid()', desc: 'Built-in format validators on v.string()', page: 'string-methods', cat: 'String' },
  { title: 'String: alphabets(), alphanumeric(), digits(), numeric()', desc: 'Character set validators on v.string()', page: 'string-methods', cat: 'String' },
  { title: 'String: uppercase(), lowercase(), specialChar(), number()', desc: 'Password complexity character requirements', page: 'string-methods', cat: 'String' },
  { title: 'String: noSpaces(), noSpecialChars(), noNumbers(), noAlphabets()', desc: 'Character exclusion validators', page: 'string-methods', cat: 'String' },
  { title: 'String: hex(), hexColor(), slug(), json(), base64(), ip(), creditCard()', desc: 'Developer & web format validators', page: 'string-methods', cat: 'String' },
  { title: 'String: trim(), toLowerCase(), toUpperCase()', desc: 'Pre-validation string normalization transforms', page: 'string-methods', cat: 'String' },
  { title: 'Number: minValue(), maxValue(), between(), gt(), lt()', desc: 'Range and boundary checks on v.number()', page: 'number-methods', cat: 'Number' },
  { title: 'Number: positive(), negative(), nonnegative(), nonpositive(), isNegative()', desc: 'Sign and negative number controls', page: 'number-methods', cat: 'Number' },
  { title: 'Number: isDecimal(), minDecimalValue(), maxDecimalValue(), decimals()', desc: 'Decimal precision rules with trailing-zero preservation', page: 'number-methods', cat: 'Number' },
  { title: 'Number: integer(), float(), even(), odd(), multipleOf(), step()', desc: 'Type, parity, and step validation', page: 'number-methods', cat: 'Number' },
  { title: 'Number: port(), percentage(), finite(), safeInteger(), zero(), nonZero()', desc: 'Domain and numeric integrity validators', page: 'number-methods', cat: 'Number' },
  { title: 'v.coerce & .coerce()', desc: 'Coerce HTML string inputs safely for string, number, boolean, date', page: 'coercion-modifiers', cat: 'Coercion' },
  { title: 'required(), optional(), nullable(), default(), transform()', desc: 'Presence modifiers and output transforms', page: 'coercion-modifiers', cat: 'Modifiers' },
  { title: 'Object: extend(), merge(), pick(), omit(), partial(), requiredKeys(), strict()', desc: 'Composable object schema methods', page: 'objects-arrays', cat: 'Object' },
  { title: 'Array: of(), nonempty(), unique(), includes(), excludes(), every(), some()', desc: 'Array validation and item rules', page: 'objects-arrays', cat: 'Array' },
  { title: '.custom() (sync & async)', desc: 'Custom business rules with context and async API checks', page: 'custom-async', cat: 'Custom' },
  { title: '.refine() & .superRefine()', desc: 'Cross-field checks and multi-issue custom validation', page: 'custom-async', cat: 'Custom' },
  { title: '.when(condition, thenFn, otherwiseFn)', desc: 'Dynamic conditional validation based on sibling/root data', page: 'conditional', cat: 'Conditional' },
  { title: 'v.fromConfig(config)', desc: 'Generic config-to-schema engine with multi-arg tuples & SchemaConfigError', page: 'config-driven', cat: 'Config' },
  { title: 'SchemaConfigError', desc: 'Descriptive error for unknown or incompatible config rules', page: 'config-driven', cat: 'Config' },
  { title: 'useValidatedForm (phani-validations/react)', desc: 'Optional React hook for form state, field props, touched/dirty, async submit', page: 'react-integration', cat: 'React' },
  { title: 'Infer<T>, InferInput<T>, InferOutput<T>', desc: 'TypeScript static input and output type inference', page: 'typescript', cat: 'TypeScript' },
  { title: 'isEmail, validatePassword, isDigits, isAlphabets, isAlphanumeric, hasSpecialChars', desc: 'All 34 backward-compatible predefined validator functions', page: 'predefined-validators', cat: 'Legacy' },
  { title: 'Live Interactive Playground', desc: 'Test schemas, v.fromConfig(), and inputs live in your browser', page: 'playground', cat: 'Playground' },
];

export const PAGES = {
  intro: {
    title: 'Intro',
    isHero: true,
    blocks: [
      {
        type: 'hero',
        pill: 'v1.4.0 · Config-driven schemas + React hook',
        title: 'phani-validations',
        subtitle:
          'Zero-dependency, Zod-style dynamic schema validation for JavaScript, TypeScript, Node.js, and React — with generic config-to-schema generation and 34 predefined validators.',
      },
      { type: 'h2', id: 'introduction', text: 'Introduction' },
      {
        type: 'p',
        html: '<strong>phani-validations</strong> is a lightweight validation engine built from scratch in pure JavaScript with <strong>zero runtime dependencies</strong>. Define immutable, chainable schemas with <code>v</code>, compile dynamic JSON configs with <code>v.fromConfig()</code>, or use any of the 34 standalone validator functions.',
      },
      {
        type: 'features',
        items: [
          {
            title: 'Zero Runtime Dependencies',
            desc: 'Pure JavaScript engine with dual ESM + CommonJS builds and complete TypeScript definitions.',
          },
          {
            title: 'Zod-Style Chainable API',
            desc: 'Immutable schemas for strings, numbers, dates, booleans, arrays, objects, unions, tuples, and records.',
          },
          {
            title: 'Generic Config Engine',
            desc: 'Compile JSON/backend field configs dynamically via v.fromConfig() with strict rule compatibility checks.',
          },
          {
            title: 'Optional React Hook',
            desc: 'Import useValidatedForm from phani-validations/react without adding React as a required dependency.',
          },
          {
            title: 'Sync, Async & Conditional',
            desc: 'Full support for async custom validators, .when() conditional schemas, .refine(), and .superRefine().',
          },
          {
            title: '34 Built-In Validators',
            desc: '100% backward compatible with isEmail, validatePassword, isDigits, isAlphabets, hasSpecialChars, and more.',
          },
        ],
      },
      { type: 'h2', id: 'installation', text: 'Installation' },
      { type: 'install' },
      { type: 'h2', id: 'how-it-works', text: '3-Step Quick Guide' },
      {
        type: 'steps',
        items: [
          {
            num: '1',
            title: 'Define a Schema or Config',
            desc: 'Chain rules with v.object({ ... }) or pass a plain JSON config to v.fromConfig(config).',
          },
          {
            num: '2',
            title: 'Parse or SafeParse',
            desc: 'Call schema.safeParse(data) or safeParseAsync(data) to coerce, trim, and collect every issue.',
          },
          {
            num: '3',
            title: 'Render Errors Easily',
            desc: 'Use result.error.flatten().fieldErrors or drop useValidatedForm() into any React component.',
          },
        ],
      },
      { type: 'h2', id: 'quick-example', text: 'Quick Example' },
      {
        type: 'code',
        lang: 'js',
        preset: 'chainable',
        code: `import { v } from "phani-validations";

const userSchema = v.object({
  username: v.string().trim().required().min(3).max(20),
  email: v.string().trim().required().email(),
  password: v.string()
    .required()
    .min(8)
    .uppercase()
    .lowercase()
    .number()
    .specialChar(),
  age: v.number().coerce().required().integer().min(18),
  skills: v.array(v.string()).nonempty().unique(),
});

const result = userSchema.safeParse({
  username: "  Phani  ",
  email: "phani@gmail.com",
  password: "Password@123",
  age: "25",
  skills: ["JavaScript", "React"],
});

if (result.success) {
  console.log(result.data);
  // { username: "Phani", email: "phani@gmail.com", password: "Password@123", age: 25, skills: ["JavaScript", "React"] }
} else {
  console.log(result.errors);
}`,
      },
      { type: 'h2', id: 'environments', text: 'Supported Environments' },
      {
        type: 'table',
        headers: ['Environment', 'Import Style', 'Notes'],
        rows: [
          ['ES Modules / React / Vite / Next.js', '<code>import { v } from "phani-validations"</code>', 'Tree-shakable native ESM'],
          ['Node.js CommonJS', '<code>const { v } = require("phani-validations")</code>', 'Full CJS export parity'],
          ['TypeScript', '<code>import { v, type InferInput, type InferOutput } from "phani-validations"</code>', 'Dual ESM & CJS .d.ts files'],
          ['Optional React Hook', '<code>import { useValidatedForm } from "phani-validations/react"</code>', 'React is an optional peer dependency'],
        ],
      },
    ],
  },

  'basic-usage': {
    title: 'Basic usage',
    lead: 'Parse data synchronously or asynchronously, inspect structured errors, and flatten errors for UI forms.',
    blocks: [
      { type: 'h2', id: 'execution-methods', text: 'Execution Methods' },
      {
        type: 'table',
        headers: ['Method', 'Behavior on Success', 'Behavior on Failure'],
        rows: [
          ['<code>schema.parse(data)</code>', 'Returns validated/transformed data', 'Throws <code>ValidationError</code>'],
          ['<code>schema.safeParse(data)</code>', 'Returns <code>{ success: true, data }</code>', 'Returns <code>{ success: false, errors, error }</code>'],
          ['<code>await schema.parseAsync(data)</code>', 'Returns validated/transformed data', 'Rejects with <code>ValidationError</code>'],
          ['<code>await schema.safeParseAsync(data)</code>', 'Returns <code>{ success: true, data }</code>', 'Returns <code>{ success: false, errors, error }</code>'],
        ],
      },
      { type: 'h2', id: 'safeparse', text: 'Using safeParse()' },
      {
        type: 'p',
        html: '<code>safeParse()</code> never throws for validation failures and collects <strong>all</strong> errors across every field rather than stopping at the first error.',
      },
      {
        type: 'code',
        lang: 'js',
        code: `import { v } from "phani-validations";

const loginSchema = v.object({
  email: v.string().required("Email is required").email("Invalid email address"),
  password: v.string().required().min(8, "Password must be at least 8 characters"),
});

const result = loginSchema.safeParse({
  email: "not-an-email",
  password: "123",
});

if (!result.success) {
  console.log(result.errors);
  // [
  //   { path: "email", code: "invalid_email", message: "Invalid email address" },
  //   { path: "password", code: "too_small", message: "Password must be at least 8 characters" }
  // ]

  // Directly group by field path for forms:
  console.log(result.error.flatten().fieldErrors);
  // {
  //   email: ["Invalid email address"],
  //   password: ["Password must be at least 8 characters"]
  // }
}`,
      },
      { type: 'h2', id: 'parse-throwing', text: 'Throwing with parse() & ValidationError' },
      {
        type: 'code',
        lang: 'js',
        code: `import { v, ValidationError } from "phani-validations";

try {
  const validData = loginSchema.parse(payload);
  console.log("Valid:", validData);
} catch (err) {
  if (err instanceof ValidationError) {
    console.log(err.errors);    // Array<{ path, code, message }>
    console.log(err.issues);    // Alias for err.errors
    console.log(err.flatten()); // { formErrors: string[], fieldErrors: Record<string, string[]> }
  }
}`,
      },
      { type: 'h2', id: 'immutability', text: 'Immutable Schema Reuse' },
      {
        type: 'p',
        html: 'Every chained method returns a fresh cloned schema. Reusing a base schema across multiple fields never mutates the original:',
      },
      {
        type: 'code',
        lang: 'js',
        code: `const trimmedString = v.string().trim();
const firstName = trimmedString.required().min(2);
const middleName = trimmedString.optional();

// trimmedString is completely untouched!`,
      },
    ],
  },

  'schema-types': {
    title: 'Defining schemas',
    lead: 'All 12 built-in schema builders available on v for primitives, collections, dates, and combinators.',
    blocks: [
      { type: 'h2', id: 'all-builders', text: 'Schema Builders Overview' },
      {
        type: 'table',
        headers: ['Builder', 'Description', 'Example'],
        rows: [
          ['<code>v.string(msg?)</code>', 'String validation with 40+ rules', '<code>v.string().trim().email()</code>'],
          ['<code>v.number(msgOrOpts?)</code>', 'Numeric range, sign, parity, and decimal rules', '<code>v.number().coerce().minValue(3)</code>'],
          ['<code>v.boolean(msgOrOpts?)</code>', 'Boolean validation + <code>isTrue()</code> / <code>isFalse()</code>', '<code>v.boolean().isTrue("Required")</code>'],
          ['<code>v.date(msgOrOpts?)</code>', 'Valid Date checks + <code>past()</code>, <code>future()</code>, <code>minAge()</code>', '<code>v.date().coerce().minAge(18)</code>'],
          ['<code>v.array(itemSchema?)</code>', 'Typed arrays with length, uniqueness, and predicates', '<code>v.array(v.string()).nonempty()</code>'],
          ['<code>v.object(shape?)</code>', 'Nested objects with extend, pick, omit, partial, strict', '<code>v.object({ name: v.string() })</code>'],
          ['<code>v.enum(values, msg?)</code>', 'Fixed set of allowed values', '<code>v.enum(["admin", "user"])</code>'],
          ['<code>v.literal(value, msg?)</code>', 'Matches a single exact value', '<code>v.literal(true)</code>'],
          ['<code>v.any()</code>', 'Accepts any value; supports custom/when/required', '<code>v.any().required()</code>'],
          ['<code>v.union(schemas, msg?)</code>', 'Passes if any candidate schema succeeds', '<code>v.union([v.string().email(), v.string().phone()])</code>'],
          ['<code>v.tuple(schemas, msg?)</code>', 'Fixed-length positional array', '<code>v.tuple([v.number(), v.number()])</code>'],
          ['<code>v.record(valSchema)</code>', 'Dynamic key-value dictionary object', '<code>v.record(v.number().positive())</code>'],
        ],
      },
      { type: 'h2', id: 'primitives-example', text: 'Primitives, Dates, Enums & Literals' },
      {
        type: 'code',
        lang: 'js',
        code: `import { v } from "phani-validations";

const roleSchema = v.enum(["admin", "developer", "viewer"]);
const countrySchema = v.literal("India");
const termsSchema = v.boolean().isTrue("You must accept the terms");
const dobSchema = v.date().coerce().past().minAge(18, "Must be at least 18 years old");

roleSchema.parse("developer");   // "developer"
countrySchema.parse("India");    // "India"
termsSchema.parse(true);         // true
dobSchema.parse("2000-05-15");   // Date instance`,
      },
      { type: 'h2', id: 'combinators-example', text: 'Union, Tuple & Record Combinators' },
      {
        type: 'code',
        lang: 'js',
        code: `// Email OR Phone
const contactSchema = v.union(
  [v.string().trim().email(), v.string().trim().phone()],
  "Enter a valid email or phone number"
);

// [latitude, longitude] tuple
const coordinatesSchema = v.tuple([
  v.number().coerce().between(-90, 90),
  v.number().coerce().between(-180, 180),
]);

// Dynamic key-value map (with key validation + value validation)
const scoresSchema = v.record(
  v.string().trim().toLowerCase().alphabets(),
  v.number().coerce().percentage()
);`,
      },
    ],
  },

  'string-methods': {
    title: 'String & characters',
    lead: 'Comprehensive string validation covering length, character sets, exclusions, common web formats, and pre-transforms.',
    blocks: [
      { type: 'h2', id: 'length-rules', text: 'Length & Presence' },
      {
        type: 'table',
        headers: ['Method', 'Description'],
        rows: [
          ['<code>.required(msg?)</code>', 'Rejects <code>undefined</code>, <code>null</code>, and empty string <code>""</code>'],
          ['<code>.nonempty(msg?)</code>', 'Requires length &gt; 0'],
          ['<code>.min(n, msg?)</code> / <code>.minLength(n, msg?)</code>', 'Minimum character length'],
          ['<code>.max(n, msg?)</code> / <code>.maxLength(n, msg?)</code>', 'Maximum character length'],
          ['<code>.length(n, msg?)</code>', 'Exact character length'],
          ['<code>.wordCount(min, max?, msg?)</code>', 'Whitespace-separated word count range'],
        ],
      },
      { type: 'h2', id: 'character-rules', text: 'Character Sets & Exclusions' },
      {
        type: 'table',
        headers: ['Method', 'Description'],
        rows: [
          ['<code>.alphabets(opts?)</code> / <code>.alpha(opts?)</code>', 'Letters A–Z / a–z only (supports <code>{ allowSpaces: true }</code>)'],
          ['<code>.alphanumeric(opts?)</code>', 'Letters & digits only (<code>{ allowSpaces, allowUnderscore, allowHyphen }</code>)'],
          ['<code>.digits(msg?)</code>', 'Strictly ASCII digits <code>0–9</code> (ideal for OTP/PIN)'],
          ['<code>.numeric(opts?)</code>', 'Valid numeric string (supports negative & decimal)'],
          ['<code>.uppercase(msg?)</code> / <code>.lowercase(msg?)</code>', 'Contains at least one uppercase / lowercase letter'],
          ['<code>.onlyUppercase()</code> / <code>.onlyLowercase()</code>', 'All letters in string are uppercase / lowercase'],
          ['<code>.number(msg?)</code>', 'Contains at least one digit <code>0–9</code>'],
          ['<code>.specialChar(opts?)</code>', 'Contains at least one special character'],
          ['<code>.onlySpecialChars(opts?)</code>', 'Entire string consists only of special characters'],
          ['<code>.noSpecialChars(opts?)</code>', 'Forbids special characters'],
          ['<code>.noNumbers()</code> / <code>.noDigits()</code>', 'Forbids any digits'],
          ['<code>.noSpaces()</code> / <code>.noAlphabets()</code>', 'Forbids whitespace / forbids letters'],
          ['<code>.ascii()</code> / <code>.hex()</code>', 'ASCII characters only / Hexadecimal characters only'],
        ],
      },
      { type: 'h2', id: 'format-rules', text: 'Formats, Patterns & Transforms' },
      {
        type: 'table',
        headers: ['Method', 'Description'],
        rows: [
          ['<code>.email(opts?)</code>', 'Strict email validation + <code>allowedDomains</code> / <code>blockedDomains</code>'],
          ['<code>.url(opts?)</code>', 'URL validation + <code>protocols</code>, <code>requireProtocol</code>, <code>allowLocalhost</code>'],
          ['<code>.phone(opts?)</code>', 'International & local phone validation'],
          ['<code>.username(opts?)</code> / <code>.password(opts?)</code>', 'Username & strong password shorthand rules'],
          ['<code>.regex(pat, msg?)</code> / <code>.pattern(pat, msg?)</code>', 'Must match regular expression'],
          ['<code>.notRegex(pat, msg?)</code>', 'Must NOT match regular expression'],
          ['<code>.startsWith(s)</code> / <code>.endsWith(s)</code>', 'Prefix / suffix matching'],
          ['<code>.includes(s)</code> / <code>.excludes(s)</code>', 'Substring inclusion / exclusion'],
          ['<code>.oneOf(list)</code> / <code>.notOneOf(list)</code>', 'Allowed / forbidden string values'],
          ['<code>.uuid(ver?)</code> / <code>.ip(ver?)</code> / <code>.creditCard()</code>', 'UUID v1–v5, IPv4/IPv6, Luhn credit card check'],
          ['<code>.hexColor()</code> / <code>.slug()</code> / <code>.json()</code> / <code>.base64()</code>', 'Common web & API string formats'],
          ['<code>.trim()</code> / <code>.toLowerCase()</code> / <code>.toUpperCase()</code>', 'Pre-validation normalization transforms'],
        ],
      },
      { type: 'h2', id: 'string-example', text: 'Code Example' },
      {
        type: 'code',
        lang: 'js',
        code: `const profileStrings = v.object({
  fullName: v.string().trim().required().alphabets({ allowSpaces: true }).noNumbers(),
  email: v.string().trim().toLowerCase().required().email("Invalid email"),
  otp: v.string().trim().required().digits().length(6, "Must be 6 digits"),
  slug: v.string().trim().required().slug(),
  brandColor: v.string().trim().hexColor(),
  password: v.string()
    .required()
    .minLength(8)
    .uppercase()
    .lowercase()
    .number()
    .specialChar()
    .noSpaces(),
});`,
      },
    ],
  },

  'number-methods': {
    title: 'Number & decimals',
    lead: 'Complete numeric validation: ranges, negative/positive controls, parity, decimal precision with trailing-zero preservation, and coercion.',
    blocks: [
      { type: 'h2', id: 'range-sign', text: 'Range, Sign & Zero Checks' },
      {
        type: 'table',
        headers: ['Method', 'Description'],
        rows: [
          ['<code>.min(n, msg?)</code> / <code>.minValue(n, msg?)</code> / <code>.gte(n)</code>', 'Greater than or equal to <code>n</code>'],
          ['<code>.max(n, msg?)</code> / <code>.maxValue(n, msg?)</code> / <code>.lte(n)</code>', 'Less than or equal to <code>n</code>'],
          ['<code>.gt(n, msg?)</code> / <code>.lt(n, msg?)</code>', 'Strictly greater than / strictly less than <code>n</code>'],
          ['<code>.between(min, max, msg?)</code> / <code>.range(min, max, msg?)</code>', 'Inclusive <code>[min, max]</code> range'],
          ['<code>.positive(msg?)</code> / <code>.negative(msg?)</code>', 'Strictly <code>&gt; 0</code> / strictly <code>&lt; 0</code>'],
          ['<code>.nonnegative(msg?)</code> / <code>.nonpositive(msg?)</code>', '<code>&gt;= 0</code> / <code>&lt;= 0</code>'],
          ['<code>.isNegative(allowed, msg?)</code>', '<code>isNegative(false)</code> rejects negatives (<code>&gt;= 0</code>); <code>true</code> allows them'],
          ['<code>.zero(msg?)</code> / <code>.nonZero(msg?)</code>', 'Must equal <code>0</code> / must not equal <code>0</code>'],
        ],
      },
      { type: 'h2', id: 'decimal-precision', text: 'Decimals, Parity & Precision' },
      {
        type: 'table',
        headers: ['Method', 'Description'],
        rows: [
          ['<code>.isDecimal(allowed, msg?)</code>', '<code>isDecimal(false)</code> enforces integers; <code>isDecimal(true)</code> allows decimals'],
          ['<code>.minDecimals(n)</code> / <code>.minDecimalValue(n)</code>', 'Requires at least <code>n</code> decimal places (preserves string trailing zeros like <code>"10.20"</code>!)'],
          ['<code>.maxDecimals(n)</code> / <code>.maxDecimalValue(n)</code>', 'Allows at most <code>n</code> decimal places (catches <code>"5.000000"</code> too!)'],
          ['<code>.decimals(min, max?, msg?)</code>', 'Exact or range decimal places check (e.g., <code>.decimals(2, 5)</code>)'],
          ['<code>.integer()</code> / <code>.int()</code> / <code>.safeInteger()</code>', 'Whole numbers / safe JS integers'],
          ['<code>.float()</code> / <code>.decimal()</code>', 'Requires a non-integer finite decimal'],
          ['<code>.even()</code> / <code>.odd()</code>', 'Even or odd integers (works with negatives too)'],
          ['<code>.multipleOf(factor)</code> / <code>.step(factor)</code>', 'Floating-point-safe step check (e.g. <code>0.01</code>, <code>0.1</code>, <code>5</code>)'],
          ['<code>.finite()</code> / <code>.port()</code> / <code>.percentage()</code>', 'Finite check, network port (1–65535), percentage (0–100)'],
          ['<code>.oneOf(list)</code> / <code>.notOneOf(list)</code>', 'Allowed / forbidden numeric values'],
          ['<code>.coerce(enabled?)</code>', 'Safely converts numeric strings (<code>"-42.5"</code>) into JS numbers'],
        ],
      },
      { type: 'h2', id: 'number-example', text: 'Code Example' },
      {
        type: 'code',
        lang: 'js',
        code: `const quantitySchema = v.number()
  .coerce()
  .minValue(3)
  .maxValue(100)
  .isDecimal(true)
  .minDecimalValue(2)
  .maxDecimalValue(5)
  .isNegative(false);

quantitySchema.safeParse("10.20");     // { success: true, data: 10.2 }  (2 decimals preserved!)
quantitySchema.safeParse(99.12345);    // { success: true, data: 99.12345 }
quantitySchema.safeParse(5.1);         // { success: false, errors: [{ code: "too_few_decimals" }] }
quantitySchema.safeParse("5.000000");  // { success: false, errors: [{ code: "too_many_decimals" }] }
quantitySchema.safeParse(-5.25);       // { success: false, errors: [not_nonnegative, too_small] }`,
      },
    ],
  },

  'coercion-modifiers': {
    title: 'Coercion & modifiers',
    lead: 'Consistent presence modifiers (.required, .optional, .nullable, .default), output transforms, and safe HTML-input coercion.',
    blocks: [
      { type: 'h2', id: 'presence-modifiers', text: 'Required, Optional, Nullable & Default' },
      {
        type: 'table',
        headers: ['Modifier', 'Behavior'],
        rows: [
          ['Default (none)', 'Disallows <code>undefined</code> and <code>null</code>'],
          ['<code>.required(msg?)</code>', 'Disallows <code>undefined</code>, <code>null</code>, empty string <code>""</code>, and blank coerced HTML inputs'],
          ['<code>.optional(enabled?)</code>', 'Allows <code>undefined</code>'],
          ['<code>.nullable(enabled?)</code>', 'Allows <code>null</code>'],
          ['<code>.default(valOrFn)</code>', 'Replaces <code>undefined</code> with fallback value (or factory return value) before validation'],
          ['<code>.transform(fn)</code>', 'Transforms the validated output value after all rules succeed'],
        ],
      },
      { type: 'h2', id: 'coercion-namespace', text: 'Coercion (v.coerce & .coerce())' },
      {
        type: 'callout',
        html: '<strong>Safer than naive JS coercion:</strong> <code>v.coerce.number()</code> never silently turns <code>""</code> into <code>0</code>, and <code>v.coerce.string()</code> never turns <code>null</code> into <code>"null"</code> or <code>{}</code> into <code>"[object Object]"</code>. Blank strings on <code>.coerce().required()</code> cleanly report <code>code: "required"</code>.',
      },
      {
        type: 'code',
        lang: 'js',
        code: `import { v } from "phani-validations";

const coercedForm = v.object({
  age: v.coerce.number().required("Age is required").integer().min(18),
  price: v.number().coerce().positive().maxDecimals(2),
  active: v.coerce.boolean(),
  startDate: v.coerce.date().future(),
  code: v.coerce.string().min(3),
  role: v.enum(["admin", "user"]).default("user"),
});

coercedForm.parse({
  age: "28",
  price: "49.99",
  active: "true",
  startDate: "2099-01-01",
  code: 12345,
});
// { age: 28, price: 49.99, active: true, startDate: Date(...), code: "12345", role: "user" }`,
      },
    ],
  },

  'objects-arrays': {
    title: 'Objects & arrays',
    lead: 'Compose complex nested object and array schemas with full dot-path error reporting.',
    blocks: [
      { type: 'h2', id: 'object-methods', text: 'ObjectSchema Methods' },
      {
        type: 'table',
        headers: ['Method', 'Description'],
        rows: [
          ['<code>.extend(shape)</code> / <code>.merge(schema)</code>', 'Returns a new ObjectSchema with merged properties'],
          ['<code>.pick(keys)</code>', 'Keeps only selected keys (array or <code>{ key: true }</code> mask)'],
          ['<code>.omit(keys)</code>', 'Excludes specified keys'],
          ['<code>.partial(keys?)</code>', 'Marks all (or specified) properties <code>.optional()</code>'],
          ['<code>.requiredKeys(keys?)</code>', 'Marks all (or specified) properties <code>.required()</code>'],
          ['<code>.strict(msg?)</code>', 'Rejects unknown keys with <code>unrecognized_keys</code>'],
          ['<code>.passthrough()</code>', 'Preserves unknown keys in output (default strips unknown keys)'],
          ['<code>.minKeys(n)</code> / <code>.maxKeys(n)</code> / <code>.nonempty()</code>', 'Validates number of keys on the object'],
        ],
      },
      { type: 'h2', id: 'array-methods', text: 'ArraySchema Methods' },
      {
        type: 'table',
        headers: ['Method', 'Description'],
        rows: [
          ['<code>.of(itemSchema)</code>', 'Sets/replaces the item schema'],
          ['<code>.min(n)</code> / <code>.minItems(n)</code>', 'Minimum array length'],
          ['<code>.max(n)</code> / <code>.maxItems(n)</code>', 'Maximum array length'],
          ['<code>.length(n)</code> / <code>.nonempty()</code>', 'Exact length / at least 1 item'],
          ['<code>.unique(msgOrKeyFn?)</code>', 'Ensures unique items (supports deep equality & custom key selector like <code>item =&gt; item.id</code>)'],
          ['<code>.includes(item)</code> / <code>.excludes(item)</code>', 'Requires / forbids an item'],
          ['<code>.every(fn)</code> / <code>.some(fn)</code>', 'Custom predicate across items'],
        ],
      },
      { type: 'h2', id: 'nested-example', text: 'Nested Objects & Arrays Example' },
      {
        type: 'code',
        lang: 'js',
        code: `const baseUser = v.object({
  name: v.string().required(),
  email: v.string().required().email(),
  password: v.string().required().min(8),
});

const publicUser = baseUser.omit(["password"]);
const patchUser = baseUser.partial().strict();

const orderSchema = v.object({
  customer: v.object({
    name: v.string().required(),
    address: v.object({
      city: v.string().required(),
      zip: v.string().digits().length(6),
    }),
  }),
  items: v.array(
    v.object({
      sku: v.string().required(),
      price: v.number().positive(),
    })
  ).nonempty().unique((item) => item.sku, "Duplicate SKU"),
});

// Nested errors report exact dot paths:
// "customer.address.zip", "items.1.price"`,
      },
    ],
  },

  'custom-async': {
    title: 'Custom & async rules',
    lead: 'Write any synchronous or asynchronous validation logic with access to sibling fields, root data, and multi-issue reporting.',
    blocks: [
      { type: 'h2', id: 'custom-sync', text: 'Custom Synchronous Rules' },
      {
        type: 'code',
        lang: 'js',
        code: `const panSchema = v.string().custom(
  (value) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value),
  "Invalid PAN number"
);

// Access sibling fields via ctx.parent or root input via ctx.data:
const pricingSchema = v.object({
  price: v.number().positive(),
  discount: v.number()
    .min(0)
    .custom((val, ctx) => val <= ctx.parent.price, "Discount cannot exceed price"),
});`,
      },
      { type: 'h2', id: 'custom-async-sec', text: 'Async Validation (parseAsync / safeParseAsync)' },
      {
        type: 'code',
        lang: 'js',
        code: `const usernameSchema = v.string()
  .trim()
  .required()
  .min(3)
  .custom(async (value) => {
    const res = await fetch(\`/api/check-username?u=\${encodeURIComponent(value)}\`);
    const { available } = await res.json();
    return available;
  }, "Username is already taken");

const result = await usernameSchema.safeParseAsync("phani");`,
      },
      { type: 'h2', id: 'refine-superrefine', text: 'Cross-Field .refine() & .superRefine()' },
      {
        type: 'code',
        lang: 'js',
        code: `// Target a specific field path on error with .refine():
const signupSchema = v.object({
  password: v.string().required().min(8),
  confirmPassword: v.string().required(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: "confirmPassword",
});

// Emit multiple custom issues at once with .superRefine():
const rangeSchema = v.object({
  start: v.number(),
  end: v.number(),
}).superRefine((data, ctx) => {
  if (data.start > data.end) {
    ctx.addIssue({ path: "start", code: "custom", message: "Start must be <= end" });
    ctx.addIssue({ path: "end", code: "custom", message: "End must be >= start" });
  }
});`,
      },
    ],
  },

  conditional: {
    title: 'Conditional (.when)',
    lead: 'Dynamically change schema rules at runtime based on sibling or root values — including toggling required/optional.',
    blocks: [
      { type: 'h2', id: 'when-syntax', text: 'Dynamic .when(condition, thenFn, otherwiseFn?)' },
      {
        type: 'p',
        html: '<code>.when()</code> evaluates <code>condition(parentData, ctx)</code> (sync or async) before running type and rule checks, applying <code>thenFn(schema)</code> when truthy or optional <code>otherwiseFn(schema)</code> when falsy.',
      },
      {
        type: 'code',
        lang: 'js',
        preset: 'conditional',
        code: `const taxSchema = v.object({
  country: v.string().required(),
  taxId: v.string()
    .optional()
    .when(
      (data) => data.country === "India",
      (s) => s.required("PAN is required for India").regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Invalid PAN")
    )
    .when(
      (data) => data.country === "USA",
      (s) => s.required("SSN is required for USA").regex(/^\\d{3}-\\d{2}-\\d{4}$/, "Invalid SSN")
    ),
});

taxSchema.safeParse({ country: "UK" });                       // success: true
taxSchema.safeParse({ country: "India" });                    // fails: PAN is required
taxSchema.safeParse({ country: "India", taxId: "ABCDE1234F" }); // success: true`,
      },
      { type: 'h2', id: 'when-otherwise', text: 'Conditional Optional with Otherwise Branch' },
      {
        type: 'code',
        lang: 'js',
        code: `const deliverySchema = v.object({
  isDigital: v.boolean(),
  shippingAddress: v.string().when(
    (data) => data.isDigital === true,
    (s) => s.optional(),
    (s) => s.required("Shipping address is required for physical items").min(10)
  ),
});`,
      },
    ],
  },

  'config-driven': {
    title: 'Config-driven (v.fromConfig)',
    lead: 'Compile generic JSON/JS field configurations into full chainable schemas dynamically — with strict rule validation and zero app-specific hard-coding.',
    blocks: [
      { type: 'h2', id: 'how-fromconfig-works', text: 'How v.fromConfig() Works' },
      {
        type: 'p',
        html: '<code>v.fromConfig(config, options?)</code> inspects <code>config.type</code> to create the base schema, then iterates through every entry in <code>validation</code> and invokes the matching chainable method on that schema.',
      },
      {
        type: 'ul',
        items: [
          '<strong>Single values:</strong> <code>minValue: 3</code> calls <code>schema.minValue(3)</code>.',
          '<strong>Multi-argument arrays:</strong> <code>minLength: [3, "Too short"]</code> calls <code>schema.minLength(3, "Too short")</code>.',
          '<strong>Boolean toggles:</strong> <code>isNegative: false</code> calls <code>schema.isNegative(false)</code>; <code>isDecimal: false</code> enforces integers.',
          '<strong>Flag rules:</strong> <code>email: true</code> calls <code>schema.email()</code>; <code>email: false</code> skips the rule.',
          '<strong>Strict compatibility checks:</strong> Unknown or type-incompatible rules throw <code>SchemaConfigError</code> immediately.',
          '<strong>Composable output:</strong> Returns a regular schema instance — chain extra methods or run <code>parse()</code> / <code>safeParseAsync()</code>.',
        ],
      },
      { type: 'h2', id: 'fromconfig-example', text: 'Object & Single-Field Config Example' },
      {
        type: 'code',
        lang: 'js',
        preset: 'config',
        code: `import { v } from "phani-validations";

const formConfig = {
  amount: {
    type: "number",
    validation: {
      required: [true, "Amount is required"],
      minValue: 3,
      maxValue: 100,
      isDecimal: true,
      minDecimalValue: 2,
      maxDecimalValue: 5,
      isNegative: false,
    },
  },
  username: {
    type: "string",
    validation: {
      required: true,
      trim: true,
      minLength: [3, "Too short"],
      maxLength: [20, "Too long"],
    },
  },
  email: {
    type: "string",
    validation: {
      required: true,
      trim: true,
      email: [true, "Enter a valid email"],
    },
  },
};

const formSchema = v.fromConfig({
  type: "object",
  properties: formConfig,
});

formSchema.safeParse({
  amount: "10.20",
  username: "  phani  ",
  email: "phani@gmail.com",
});
// { success: true, data: { amount: 10.2, username: "phani", email: "phani@gmail.com" } }`,
      },
      { type: 'h2', id: 'config-errors', text: 'Catching Invalid Configs (SchemaConfigError)' },
      {
        type: 'code',
        lang: 'js',
        code: `import { v, SchemaConfigError } from "phani-validations";

try {
  v.fromConfig({
    type: "object",
    properties: {
      age: {
        type: "number",
        validation: { email: true }, // email is only valid on string!
      },
    },
  });
} catch (err) {
  if (err instanceof SchemaConfigError) {
    console.log(err.message);
    // Incompatible validation rule "email" for schema type "number" at "age". Supported on: string.
  }
}`,
      },
      { type: 'h2', id: 'nested-config', text: 'Nested Objects, Arrays & Async Rules in Config' },
      {
        type: 'code',
        lang: 'js',
        code: `const nestedSchema = v.fromConfig({
  type: "object",
  properties: {
    lines: {
      type: "array",
      items: {
        type: "object",
        properties: {
          sku: { type: "string", validation: { required: true } },
          qty: { type: "number", validation: { isDecimal: false, minValue: 1 } },
        },
      },
      validation: { nonempty: true },
    },
  },
});`,
      },
    ],
  },

  'react-integration': {
    title: 'React hook (/react)',
    lead: 'Optional zero-boilerplate form hook under phani-validations/react — React is an optional peer dependency so the core library never requires React.',
    blocks: [
      {
        type: 'callout',
        html: '<strong>Framework-independent core:</strong> Importing from <code>"phani-validations"</code> never touches React. Only importing from <code>"phani-validations/react"</code> uses React hooks.',
      },
      { type: 'h2', id: 'usevalidatedform-example', text: 'Using useValidatedForm()' },
      {
        type: 'code',
        lang: 'jsx',
        code: `import { v } from "phani-validations";
import { useValidatedForm } from "phani-validations/react";

const formConfig = {
  amount: {
    type: "number",
    validation: {
      required: [true, "Amount is required"],
      minValue: 3,
      maxValue: 100,
      isDecimal: true,
      minDecimalValue: 2,
      maxDecimalValue: 5,
      isNegative: false,
    },
  },
  email: {
    type: "string",
    validation: {
      required: [true, "Email is required"],
      trim: true,
      email: [true, "Invalid email address"],
    },
  },
};

const formSchema = v.fromConfig({
  type: "object",
  properties: formConfig,
});

export function OrderForm() {
  const form = useValidatedForm(formSchema, { amount: "", email: "" });

  const onSubmit = form.handleSubmit(async (data) => {
    // data.amount is already coerced to a number!
    console.log("Valid submission:", data);
  });

  return (
    <form onSubmit={onSubmit}>
      <div>
        <input {...form.getFieldProps("amount")} placeholder="Amount (3 - 100)" />
        {form.errors.amount && <p>{form.errors.amount}</p>}
      </div>

      <div>
        <input {...form.getFieldProps("email")} placeholder="Email" />
        {form.errors.email && <p>{form.errors.email}</p>}
      </div>

      <button type="submit" disabled={form.isSubmitting}>
        {form.isSubmitting ? "Submitting..." : "Submit"}
      </button>
      <button type="button" onClick={() => form.reset()}>Reset</button>
    </form>
  );
}`,
      },
      { type: 'h2', id: 'hook-return-api', text: 'Returned State & Helpers' },
      {
        type: 'table',
        headers: ['Property / Method', 'Type', 'Description'],
        rows: [
          ['<code>values</code>', '<code>TValues</code>', 'Current form values object (flat or nested)'],
          ['<code>errors</code>', '<code>Record&lt;string, string&gt;</code>', 'First error per field path — render directly under inputs'],
          ['<code>fieldErrors</code>', '<code>Record&lt;string, string[]&gt;</code>', 'All errors per field path'],
          ['<code>formErrors</code> / <code>issues</code>', '<code>string[]</code> / <code>ValidationIssue[]</code>', 'Root-level errors and full structured issue list'],
          ['<code>touched</code> / <code>dirtyFields</code> / <code>isDirty</code>', '<code>Record&lt;string, boolean&gt;</code> / <code>boolean</code>', 'Field blur & modification tracking'],
          ['<code>isValid</code> / <code>isSubmitting</code> / <code>isValidating</code> / <code>submitCount</code>', '<code>boolean</code> / <code>number</code>', 'Validation and submission status flags'],
          ['<code>getFieldProps(name, opts?)</code> / <code>register</code>', 'Function', 'Returns <code>{ name, value/checked, onChange, onBlur }</code> for inputs & checkboxes'],
          ['<code>setValue(name, value, opts?)</code> / <code>setValues</code>', 'Function', 'Immutably updates flat or nested dot paths (e.g. <code>"address.city"</code>)'],
          ['<code>setError</code> / <code>clearError</code> / <code>clearErrors</code>', 'Function', 'Set server-side errors or clear field errors manually'],
          ['<code>validateField(name)</code> / <code>validateForm()</code>', 'Async Function', 'Runs full-context async validation (supports <code>.when()</code> & <code>.refine()</code>) with race protection'],
          ['<code>handleSubmit(onValid, onInvalid?)</code>', 'Function', 'Prevents default, marks touched, validates async, invokes callback with parsed data'],
          ['<code>reset(nextInitialValues?)</code>', 'Function', 'Restores values and clears errors, touched, and submitCount'],
        ],
      },
    ],
  },

  typescript: {
    title: 'TypeScript inference',
    lead: 'Infer both input and output types from any schema, with dual ESM & CommonJS .d.ts exports.',
    blocks: [
      { type: 'h2', id: 'infer-types', text: 'InferInput, InferOutput & Infer' },
      {
        type: 'code',
        lang: 'ts',
        code: `import { v, type Infer, type InferInput, type InferOutput } from "phani-validations";

const registrationSchema = v.object({
  username: v.string().trim().required().min(3),
  age: v.number().coerce().min(18),
  role: v.enum(["admin", "user"] as const).default("user"),
  bio: v.string().optional(),
});

// Input type reflects coerced strings & optional defaulted fields:
type RegistrationInput = InferInput<typeof registrationSchema>;
// { username: string; age: number | string; role?: "admin" | "user"; bio?: string }

// Output type reflects final parsed types:
type RegistrationOutput = InferOutput<typeof registrationSchema>; // alias: Infer<typeof ...>
// { username: string; age: number; role: "admin" | "user"; bio?: string }`,
      },
      { type: 'h2', id: 'ts-react', text: 'Typed React Hook' },
      {
        type: 'code',
        lang: 'ts',
        code: `import { v } from "phani-validations";
import { useValidatedForm } from "phani-validations/react";

const schema = v.object({
  email: v.string().required().email(),
  amount: v.number().coerce().positive(),
});

// \`data\` inside handleSubmit is automatically typed as { email: string; amount: number }!
const form = useValidatedForm(schema, { email: "", amount: "" });
const onSubmit = form.handleSubmit((data) => {
  const doubled: number = data.amount * 2;
  console.log(data.email, doubled);
});`,
      },
    ],
  },

  'predefined-validators': {
    title: 'Predefined validators (34)',
    lead: 'All 34 standalone validation functions remain 100% exported and backward compatible alongside the dynamic v schema engine.',
    blocks: [
      { type: 'h2', id: 'predefined-table', text: 'Complete Function Reference' },
      {
        type: 'table',
        headers: ['Category', 'Exported Functions', 'Returns'],
        rows: [
          ['Email', '<code>isEmail(val, opts?)</code>, <code>validateEmail(val, opts?)</code>', '<code>boolean</code> / <code>{ valid, errors }</code>'],
          ['Password', '<code>isPassword</code>, <code>isStrongPassword</code>, <code>validatePassword</code>, <code>getPasswordStrength</code>', '<code>boolean</code> / <code>{ valid, errors, strength, checks }</code>'],
          ['Numbers & Digits', '<code>isNumber</code>, <code>isNumeric</code>, <code>hasNumbers</code>, <code>isDigits</code>, <code>hasDigits</code>', '<code>boolean</code>'],
          ['Alphabets & Alphanumeric', '<code>isAlphabets</code>, <code>isAlpha</code>, <code>hasAlphabets</code>, <code>hasAlpha</code>, <code>isAlphanumeric</code>', '<code>boolean</code>'],
          ['Special Chars & Case', '<code>isSpecialChars</code>, <code>hasSpecialChars</code>, <code>hasNoSpecialChars</code>, <code>hasUppercase</code>, <code>hasLowercase</code>, <code>isUppercase</code>, <code>isLowercase</code>, <code>hasSpaces</code>', '<code>boolean</code>'],
          ['Common', '<code>isEmpty</code>, <code>isRequired</code>, <code>isLength</code>, <code>isRange</code>, <code>isPhone</code>, <code>isURL</code>, <code>isUsername</code>, <code>isUUID</code>, <code>matches</code>', '<code>boolean</code>'],
          ['Legacy Object Helper', '<code>validate(data, schema)</code>', '<code>{ valid, errors }</code>'],
        ],
      },
      { type: 'h2', id: 'predefined-code', text: 'Usage Example' },
      {
        type: 'code',
        lang: 'js',
        code: `import {
  isEmail,
  validatePassword,
  isNumber,
  isDigits,
  isAlphabets,
  isAlphanumeric,
  hasSpecialChars,
} from "phani-validations";

isEmail("phani@gmail.com");          // true
isNumber("-42.5");                   // true
isDigits("90210");                   // true
isAlphabets("Phani");                // true
isAlphanumeric("User123");           // true
hasSpecialChars("Pass@123");         // true
validatePassword("Strong@123");      // { valid: true, errors: [], strength: "strong", checks: {...} }`,
      },
    ],
  },

  playground: {
    title: 'Live Playground',
    lead: 'Test real phani-validations schemas and v.fromConfig() rules directly in your browser — powered by the live library build.',
    isPlayground: true,
    blocks: [],
  },
};
