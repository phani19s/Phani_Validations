# phani-validations

A lightweight, **zero-dependency** JavaScript & TypeScript validation library featuring:

- A **dynamic, chainable, Zod-like schema engine (`v`)** built from scratch in pure JavaScript
- **Sync & async** validation (`parse`, `safeParse`, `parseAsync`, `safeParseAsync`)
- **Custom validators**, **conditional validation (`when`)**, **cross-field rules (`refine`, `superRefine`)**, and **multiple error collection**
- **100% backward compatibility** with all 34 predefined validation functions (`isEmail`, `validatePassword`, `isDigits`, `isAlphabets`, `isAlphanumeric`, `hasSpecialChars`, etc.)
- Dual **ESM (`import`)** + **CommonJS (`require`)** builds and complete **TypeScript (`.d.ts`)** declarations with schema type inference
- Framework-independent — works in **React, Next.js, Node.js, Vanilla JS, and TypeScript**

---

## Installation

```bash
npm install phani-validations
```

---

## Quick Start — Dynamic Schema API (`v`)

```js
import { v } from 'phani-validations';

const userSchema = v.object({
  username: v.string().required().min(3).max(20),
  email: v.string().required().email(),
  password: v
    .string()
    .required()
    .min(8)
    .uppercase()
    .lowercase()
    .number()
    .specialChar(),
  age: v.number().required().min(18).max(100),
  active: v.boolean(),
  skills: v.array(v.string()),
});

const result = userSchema.safeParse({
  username: 'Phani',
  email: 'phani@gmail.com',
  password: 'Password@123',
  age: 28,
  active: true,
  skills: ['JavaScript', 'React'],
});

if (result.success) {
  console.log(result.data);
} else {
  console.log(result.errors);
  // [{ path: 'email', code: 'invalid_email', message: 'Invalid email address' }]
  console.log(result.error.flatten().fieldErrors);
  // { email: ['Invalid email address'] }
}
```

### Throwing with `parse()` & `ValidationError`

```js
import { v, ValidationError } from 'phani-validations';

try {
  const data = userSchema.parse(input);
} catch (err) {
  if (err instanceof ValidationError) {
    console.log(err.errors);    // Array of { path, code, message }
    console.log(err.flatten()); // { formErrors: [], fieldErrors: { email: [...] } }
  }
}
```

### Coercion (`v.coerce` & `.coerce()`)

Ideal for HTML `<input>` values where numbers, dates, and booleans arrive as strings:

```js
const numberSchema = v.object({
  positive: v.number().coerce().positive(),
  even: v.coerce.number().even(),
  accepted: v.coerce.boolean().isTrue(),
  birthDate: v.coerce.date().past().minAge(18),
  code: v.coerce.string().min(3),
});

numberSchema.parse({
  positive: '42.5',
  even: '10',
  accepted: 'true',
  birthDate: '2000-05-15',
  code: 12345,
});
// { positive: 42.5, even: 10, accepted: true, birthDate: Date(...), code: '12345' }
```

> **Note:** Coercion never silently turns blank strings (`""`) into `0` or `null` into `"null"`. Blank strings fail `.required()` with `code: "required"`, and invalid strings like `"abc"` fail with `code: "invalid_type"`.

### Config-Driven Dynamic Schemas (`v.fromConfig`)

Build full chainable schemas dynamically from any declarative JSON/JS config object. Every key inside `validation` invokes the matching chainable method on the schema type, supports multi-argument arrays (e.g. `minLength: [3, 'Too short']`), and throws a descriptive `SchemaConfigError` for unknown or type-incompatible rules:

```js
import { v } from 'phani-validations';

const formSchema = v.fromConfig({
  type: 'object',
  properties: {
    amount: {
      type: 'number',
      validation: {
        minValue: 3,
        maxValue: 100,
        isDecimal: true,
        minDecimalValue: 2,
        maxDecimalValue: 5,
        isNegative: false,
      },
    },
    username: {
      type: 'string',
      validation: {
        required: true,
        trim: true,
        minLength: [3, 'Too short'],
      },
    },
    email: {
      type: 'string',
      validation: {
        required: true,
        trim: true,
        email: true,
      },
    },
  },
});

formSchema.safeParse({
  amount: '10.20',
  username: '  phani  ',
  email: 'phani@gmail.com',
});
// { success: true, data: { amount: 10.2, username: 'phani', email: 'phani@gmail.com' } }
```

Equivalent chainable API:
```js
v.number()
  .coerce()
  .minValue(3)
  .maxValue(100)
  .isDecimal(true)
  .minDecimalValue(2)
  .maxDecimalValue(5)
  .isNegative(false);
```

---

## Supported Schema Types

| Builder | Description |
| --- | --- |
| `v.string(message?)` | Strings with length, format, character, exclusion, and case/trim transform rules |
| `v.number(messageOrOpts?)` | Numbers with range, sign, parity, precision, decimal, and `coerce()` rules |
| `v.boolean(messageOrOpts?)` | Booleans (`true` / `false`) with `isTrue()`, `isFalse()`, and `coerce()` |
| `v.array(itemSchema?, message?)` | Arrays with item validation, length, nonempty, unique, includes, excludes, every, some |
| `v.object(shape?, message?)` | Plain objects with nested schemas, `extend`, `merge`, `pick`, `omit`, `partial`, `requiredKeys`, `strict`, `passthrough`, `minKeys`, `maxKeys`, `nonempty` |
| `v.date(messageOrOpts?)` | Valid `Date` instances with `min`, `max`, `between`, `past`, `future`, `minAge`, `maxAge`, `coerce()` |
| `v.any()` | Any value (still supports `required()`, `custom()`, `refine()`, `when()`, `transform()`) |
| `v.enum(values, message?)` | Restricted to a fixed list of allowed values |
| `v.literal(value, message?)` | Matches a single exact value |
| `v.union(schemas, message?)` | Matches if any candidate schema succeeds (e.g., email OR phone) |
| `v.tuple(schemas, message?)` | Fixed-length positional tuple (e.g., `[latitude, longitude]`) |
| `v.record(valueSchema)` / `v.record(keySchema, valueSchema)` | Dynamic key-value dictionary object |

---

## Built-in Validation Methods

### Base Methods (available on all schema types)
- `.required(message?)`, `.optional()`, `.nullable()`, `.default(valueOrFn)`
- `.custom(fn, messageOrOptions?)`, `.refine(fn, messageOrOptions?)`, `.superRefine(fn)`
- `.when(condition, thenFn, otherwiseFn?)`
- `.transform(fn)`
- `.parse(data)`, `.safeParse(data)`, `.parseAsync(data)`, `.safeParseAsync(data)`

### String & Character (`v.string()`)
- **Length & Presence:** `required()`, `optional()`, `nullable()`, `nonempty()`, `min(n)`, `max(n)`, `length(n)`, `wordCount(min, max?)`
- **Character Sets & Case:** `uppercase()`, `lowercase()`, `onlyUppercase()` / `isUppercase()`, `onlyLowercase()` / `isLowercase()`, `number()`, `specialChar()`, `onlySpecialChars()`, `alphanumeric()`, `alphabets()` / `alpha()`, `digits()`, `numeric()`, `ascii()`, `hex()`
- **Exclusions:** `noSpecialChars()`, `noNumbers()` / `noDigits()`, `noSpaces()`, `noAlphabets()`, `excludes(substr)`, `notRegex(pattern)`, `notOneOf(list)`
- **Formats & Matching:** `email()`, `url()`, `phone()`, `username()`, `password()`, `uuid()`, `regex()`, `startsWith()`, `endsWith()`, `includes()`, `oneOf(list)`, `hexColor()`, `slug()`, `json()`, `base64()`, `ip('v4' \| 'v6' \| 'all')`, `creditCard()`
- **Transforms:** `trim()`, `toLowerCase()`, `toUpperCase()`

### Number (`v.number()`)
- **Sign & Zero:** `positive()` (`> 0`), `negative()` (`< 0`), `nonnegative()` (`>= 0`), `nonpositive()` (`<= 0`), `zero()` (`=== 0`), `nonZero()` (`!== 0`)
- **Range & Comparisons:** `min(n)` / `gte(n)`, `max(n)` / `lte(n)`, `gt(n)`, `lt(n)`, `between(min, max)` / `range(min, max)`
- **Type, Parity & Precision:** `integer()` / `int()`, `float()` / `decimal()`, `safeInteger()`, `even()`, `odd()`, `finite()`, `multipleOf(factor)`, `minDecimals(places)`, `maxDecimals(places)`, `decimals(min, max?)`
- **Domain & Lists:** `port()` (`1–65535`), `percentage()` (`0–100`), `oneOf(list)`, `notOneOf(list)`
- **Coercion:** `coerce()` (safely converts numeric strings like `"-42.5"` from HTML inputs)

### Boolean (`v.boolean()`)
`isTrue()` / `truthy()`, `isFalse()`, `coerce()`

### Date (`v.date()`)
`min(date)`, `max(date)`, `between(minDate, maxDate)`, `past()`, `future()`, `minAge(years)`, `maxAge(years)`, `coerce()`

### Array (`v.array()`)
`min(n)`, `max(n)`, `length(n)`, `nonempty()`, `unique(msgOrKeySelector?)`, `of(itemSchema)`, `includes(item)`, `excludes(item)`, `every(fn)`, `some(fn)`

### Object (`v.object()`)
`required()`, `optional()`, `nullable()`, `extend(shape)`, `merge(schema)`, `pick(keys)`, `omit(keys)`, `partial(keys?)`, `requiredKeys(keys?)`, `strict()`, `passthrough()`, `minKeys(n)`, `maxKeys(n)`, `nonempty()`

---

## Custom Validation (Sync & Async)

### Synchronous Custom Rules

```js
import { v } from 'phani-validations';

const panSchema = v.string().custom(
  (value) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value),
  'Invalid PAN number'
);

const lotSchema = v.number().custom(
  (value) => value >= 0.01 && value <= 100,
  'Lot size must be between 0.01 and 100'
);
```

### Asynchronous Custom Rules

```js
const usernameSchema = v.string().required().min(3).custom(async (value) => {
  const taken = await checkUsernameInDb(value);
  return !taken;
}, 'Username is already taken');

const result = await usernameSchema.safeParseAsync('phani');
// or: const data = await usernameSchema.parseAsync('phani');
```

### Accessing Context & Sibling Fields

```js
const pricingSchema = v.object({
  price: v.number().positive(),
  discount: v
    .number()
    .min(0)
    .custom((val, ctx) => val <= ctx.parent.price, 'Discount cannot exceed price'),
});
```

---

## Dynamic Conditional & Cross-Field Validation

### Conditional Validation with `.when()`

```js
const taxSchema = v.object({
  country: v.string().required(),
  pan: v
    .string()
    .optional()
    .when(
      (data) => data.country === 'India',
      (schema) =>
        schema
          .required('PAN is required for India')
          .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN format')
    ),
});
```

### Cross-Field `.refine()` and `.superRefine()`

```js
const signupSchema = v
  .object({
    password: v.string().required().min(8),
    confirmPassword: v.string().required(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: 'confirmPassword',
  });

const rangeSchema = v
  .object({
    min: v.number(),
    max: v.number(),
  })
  .superRefine((data, ctx) => {
    if (data.min > data.max) {
      ctx.addIssue({ path: 'min', code: 'custom', message: 'Min must be <= Max' });
      ctx.addIssue({ path: 'max', code: 'custom', message: 'Max must be >= Min' });
    }
  });
```

---

## Optional React Integration (`phani-validations/react`)

React is an **optional peer dependency** — importing from `"phani-validations"` never requires React, so the core library stays zero-dependency for Node.js, Vanilla JS, and other frameworks.

In React apps, import `useValidatedForm` from `"phani-validations/react"` to manage values, field bindings, touched/dirty state, async validation, error clearing, and submission with minimal boilerplate:

```jsx
import { v } from 'phani-validations';
import { useValidatedForm } from 'phani-validations/react';

const formSchema = v.fromConfig({
  type: 'object',
  properties: {
    amount: {
      type: 'number',
      validation: {
        required: [true, 'Amount is required'],
        minValue: 3,
        maxValue: 100,
        isDecimal: true,
        minDecimalValue: 2,
        maxDecimalValue: 5,
        isNegative: false,
      },
    },
    email: {
      type: 'string',
      validation: {
        required: [true, 'Email is required'],
        trim: true,
        email: [true, 'Please enter a valid email address'],
      },
    },
  },
});

export function MyForm() {
  const form = useValidatedForm(formSchema, { amount: '', email: '' });

  const onSubmit = form.handleSubmit(async (validatedData) => {
    // validatedData.amount is already coerced to a number
    console.log('Submitted:', validatedData);
  });

  return (
    <form onSubmit={onSubmit}>
      <input {...form.getFieldProps('amount')} placeholder="Amount" />
      {form.errors.amount && <p>{form.errors.amount}</p>}

      <input {...form.getFieldProps('email')} placeholder="Email" />
      {form.errors.email && <p>{form.errors.email}</p>}

      <button type="submit" disabled={form.isSubmitting}>Submit</button>
      <button type="button" onClick={() => form.reset()}>Reset</button>
    </form>
  );
}
```

**Returned helpers & state from `useValidatedForm(schema, initialValues, options?)`:**
- **State:** `values`, `errors` (`Record<string, string>`), `fieldErrors` (`Record<string, string[]>`), `formErrors`, `issues`, `touched`, `dirtyFields`, `isDirty`, `isValid`, `isSubmitting`, `isValidating`, `submitCount`
- **Helpers:** `getFieldProps(name, opts?)` (alias `register`), `setValue(name, val, opts?)`, `setValues`, `setTouched`, `setError`, `clearError`, `clearErrors`, `getFieldError`, `getFieldErrors`, `validateField`, `validateForm`, `handleSubmit(onValid, onInvalid?)`, `reset(nextInitialValues?)`

---

## TypeScript Support

```ts
import { v, type Infer, type InferInput, type InferOutput } from 'phani-validations';

const userSchema = v.object({
  username: v.string().required(),
  age: v.number().coerce().min(18),
  role: v.enum(['admin', 'user'] as const).default('user'),
  bio: v.string().optional(),
});

type UserInput = InferInput<typeof userSchema>;
// { username: string; age: number | string; role?: 'admin' | 'user'; bio?: string }

type UserOutput = InferOutput<typeof userSchema>; // same as Infer<typeof userSchema>
// { username: string; age: number; role: 'admin' | 'user'; bio?: string }
```

---

## CommonJS (`require`)

```js
const { v, isEmail, validatePassword } = require('phani-validations');

const schema = v.string().required().email();
console.log(schema.safeParse('phani@gmail.com'));
console.log(isEmail('phani@gmail.com'));
```

---

## Predefined Validation Functions (Backward Compatible)

All 34 original functions remain exported and fully supported:

```js
import {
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
} from 'phani-validations';
```

| Category | Functions |
| --- | --- |
| **Email** | `isEmail`, `validateEmail` |
| **Password** | `isPassword`, `isStrongPassword`, `validatePassword`, `getPasswordStrength` |
| **Numbers & Digits** | `isNumber`, `isNumeric`, `hasNumbers`, `isDigits`, `hasDigits` |
| **Alphabets & Alphanumeric** | `isAlphabets`, `isAlpha`, `hasAlphabets`, `hasAlpha`, `isAlphanumeric` |
| **Special Chars & Case** | `isSpecialChars`, `hasSpecialChars`, `hasNoSpecialChars`, `hasUppercase`, `hasLowercase`, `isUppercase`, `isLowercase`, `hasSpaces` |
| **Common** | `isEmpty`, `isRequired`, `isLength`, `isRange`, `isPhone`, `isURL`, `isUsername`, `isUUID`, `matches` |
| **Legacy Schema Helper** | `validate(data, schema)` |

---

## Development & Release Commands

```bash
npm run build       # Build dist/esm, dist/cjs, and dist/index.d.ts
npm test            # Build and run all ESM + CJS tests
npm pack --dry-run  # Preview files included in the npm tarball
```
