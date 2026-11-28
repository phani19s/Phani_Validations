import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { v } from '../dist/esm/index.js';
import { createUseValidatedForm } from '../dist/esm/react/createUseValidatedForm.js';
import { getIn, setIn } from '../dist/esm/react/pathUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

/**
 * Minimal React hooks test harness so `useValidatedForm` can be exercised end-to-end
 * without adding React as a runtime or dev dependency.
 */
function createHookHarness(hookFn) {
  const slots = [];
  let cursor = 0;
  let currentResult;

  const reactHooks = {
    useState(initial) {
      const idx = cursor++;
      if (!(idx in slots)) {
        slots[idx] = typeof initial === 'function' ? initial() : initial;
      }
      const setState = (next) => {
        const prev = slots[idx];
        const resolved = typeof next === 'function' ? next(prev) : next;
        if (!Object.is(prev, resolved)) {
          slots[idx] = resolved;
          rerender();
        }
      };
      return [slots[idx], setState];
    },
    useRef(initial) {
      const idx = cursor++;
      if (!(idx in slots)) {
        slots[idx] = { current: initial };
      }
      return slots[idx];
    },
    useCallback(fn, deps) {
      const idx = cursor++;
      const entry = slots[idx];
      if (!entry || !depsEqual(entry.deps, deps)) {
        slots[idx] = { value: fn, deps };
      }
      return slots[idx].value;
    },
    useMemo(factory, deps) {
      const idx = cursor++;
      const entry = slots[idx];
      if (!entry || !depsEqual(entry.deps, deps)) {
        slots[idx] = { value: factory(), deps };
      }
      return slots[idx].value;
    },
  };

  function depsEqual(prev, next) {
    if (!prev || !next || prev.length !== next.length) return false;
    for (let i = 0; i < prev.length; i += 1) {
      if (!Object.is(prev[i], next[i])) return false;
    }
    return true;
  }

  const boundUseValidatedForm = createUseValidatedForm(reactHooks);

  function rerender() {
    cursor = 0;
    currentResult = hookFn(boundUseValidatedForm);
    return currentResult;
  }

  rerender();

  return {
    get current() {
      return currentResult;
    },
    rerender,
  };
}

describe('React integration — useValidatedForm hook', () => {
  it('manages values, field props, touched/dirty state, error clearing, and submission', async () => {
    const formSchema = v.fromConfig({
      type: 'object',
      properties: {
        lot: {
          type: 'number',
          validation: {
            required: [true, 'Lot is required'],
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
            email: [true, 'Invalid email address'],
          },
        },
        agree: {
          type: 'boolean',
          validation: {
            isTrue: [true, 'Must agree'],
          },
        },
      },
    });

    const hook = createHookHarness((useValidatedForm) =>
      useValidatedForm(formSchema, { lot: '', email: '', agree: false })
    );

    // Initial state
    assert.deepEqual(hook.current.values, { lot: '', email: '', agree: false });
    assert.equal(hook.current.isDirty, false);
    assert.equal(hook.current.isSubmitting, false);
    assert.equal(hook.current.submitCount, 0);

    // Field binding + onChange + onBlur
    const lotProps = hook.current.getFieldProps('lot');
    assert.equal(lotProps.name, 'lot');
    assert.equal(lotProps.value, '');

    lotProps.onChange({ target: { value: '5.1', type: 'text' } });
    assert.equal(hook.current.values.lot, '5.1');
    assert.equal(hook.current.isDirty, true);
    assert.equal(hook.current.dirtyFields.lot, true);

    // Blur validates the field asynchronously
    lotProps.onBlur();
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(hook.current.touched.lot, true);
    assert.ok(hook.current.errors.lot);
    assert.ok(hook.current.getFieldErrors('lot').length > 0);

    // Editing clears existing field error immediately
    hook.current.getFieldProps('lot').onChange({ target: { value: '10.25', type: 'text' } });
    assert.equal(hook.current.errors.lot, undefined);

    // Checkbox binding works cleanly
    const agreeProps = hook.current.getFieldProps('agree', { type: 'checkbox' });
    assert.equal(agreeProps.checked, false);
    agreeProps.onChange({ target: { type: 'checkbox', checked: true } });
    assert.equal(hook.current.values.agree, true);

    // Invalid submit calls onInvalid and populates all remaining errors
    let invalidCalled = false;
    let prevented = false;
    const submitInvalid = hook.current.handleSubmit(
      () => {
        throw new Error('onValid should not run when invalid');
      },
      (errors, err) => {
        invalidCalled = true;
        assert.ok(errors.some((e) => e.path === 'email'));
        assert.ok(err.flatten().fieldErrors.email.includes('Email is required'));
      }
    );

    await submitInvalid({ preventDefault: () => { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(invalidCalled, true);
    assert.equal(hook.current.submitCount, 1);
    assert.equal(hook.current.touched.email, true);
    assert.equal(hook.current.errors.email, 'Email is required');

    // Fix email and submit valid form -> receives parsed/coerced values!
    hook.current.setValue('email', '  phani@gmail.com  ');
    assert.equal(hook.current.errors.email, undefined);

    let submittedData = null;
    const submitValid = hook.current.handleSubmit(async (data) => {
      await new Promise((r) => setTimeout(r, 5));
      submittedData = data;
    });

    const result = await submitValid();
    assert.equal(result.success, true);
    assert.deepEqual(submittedData, {
      lot: 10.25,
      email: 'phani@gmail.com',
      agree: true,
    });
    assert.equal(hook.current.isSubmitting, false);
    assert.equal(hook.current.isValid, true);

    // Manual server error & clear
    hook.current.setError('email', 'Email already registered');
    assert.equal(hook.current.getFieldError('email'), 'Email already registered');
    hook.current.clearError('email');
    assert.equal(hook.current.getFieldError('email'), undefined);

    // Reset restores initial values and clears dirty/touched/submitCount
    hook.current.reset();
    assert.deepEqual(hook.current.values, { lot: '', email: '', agree: false });
    assert.equal(hook.current.isDirty, false);
    assert.equal(hook.current.submitCount, 0);
    assert.deepEqual(hook.current.touched, {});
  });

  it('handles nested paths, cross-field .when()/.refine(), and async validation inside useValidatedForm', async () => {
    const taken = new Set(['admin']);
    const schema = v
      .object({
        user: v.object({
          name: v
            .string()
            .required('Name required')
            .custom(async (val) => {
              await new Promise((r) => setTimeout(r, 5));
              return !taken.has(val.toLowerCase());
            }, 'Name taken'),
          country: v.string().required(),
          taxId: v
            .string()
            .optional()
            .when(
              (data) => data.country === 'India',
              (s) => s.required('Tax ID required for India')
            ),
        }),
        password: v.string().required().min(6),
        confirmPassword: v.string().required(),
      })
      .refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords must match',
        path: 'confirmPassword',
      });

    const hook = createHookHarness((useValidatedForm) =>
      useValidatedForm(schema, {
        user: { name: 'admin', country: 'India', taxId: '' },
        password: 'secret1',
        confirmPassword: 'secret2',
      })
    );

    // Single-field validation preserves cross-field context (`country === 'India'`)
    const taxRes = await hook.current.validateField('user.taxId');
    assert.equal(taxRes.valid, false);
    assert.equal(hook.current.errors['user.taxId'], 'Tax ID required for India');

    // Cross-field refine works on single-field validation too
    const confirmRes = await hook.current.validateField('confirmPassword');
    assert.equal(confirmRes.valid, false);
    assert.equal(hook.current.errors.confirmPassword, 'Passwords must match');

    // Nested setValue updates immutably
    hook.current.setValue('user.name', 'phani');
    hook.current.setValue('user.taxId', 'ABCDE1234F');
    hook.current.setValue('confirmPassword', 'secret1');

    const fullRes = await hook.current.validateForm();
    assert.equal(fullRes.success, true);
    assert.equal(hook.current.isValid, true);
  });

  it('provides clean immutable path utilities getIn and setIn', () => {
    const obj = { a: { b: [10, { c: 'x' }] } };
    assert.equal(getIn(obj, 'a.b.1.c'), 'x');
    const updated = setIn(obj, 'a.b.1.c', 'y');
    assert.equal(getIn(updated, 'a.b.1.c'), 'y');
    assert.equal(getIn(obj, 'a.b.1.c'), 'x'); // original untouched
  });
});

describe('React subpath exports & zero-React core isolation', () => {
  it('configures ./react subpath export and optional peerDependency cleanly', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));

    assert.equal(pkg.peerDependencies.react, '>=16.8.0');
    assert.equal(pkg.peerDependenciesMeta.react.optional, true);
    assert.equal(pkg.dependencies, undefined);

    const reactExportFiles = [
      pkg.exports['./react'].import.default,
      pkg.exports['./react'].import.types,
      pkg.exports['./react'].require.default,
      pkg.exports['./react'].require.types,
      'dist/react/index.d.ts',
    ];

    for (const rel of reactExportFiles) {
      assert.ok(fs.existsSync(path.join(rootDir, rel)), `Expected React export file: ${rel}`);
    }

    // Verify core index does not reference 'react'
    const coreEsm = fs.readFileSync(path.join(rootDir, 'dist', 'esm', 'index.js'), 'utf8');
    const coreCjs = fs.readFileSync(path.join(rootDir, 'dist', 'cjs', 'index.js'), 'utf8');
    assert.equal(coreEsm.includes("from 'react'"), false);
    assert.equal(coreCjs.includes("require('react')"), false);

    // Verify react entry points import/require 'react' and export useValidatedForm
    const reactEsm = fs.readFileSync(path.join(rootDir, 'dist', 'esm', 'react', 'index.js'), 'utf8');
    const reactCjs = fs.readFileSync(path.join(rootDir, 'dist', 'cjs', 'react', 'index.js'), 'utf8');
    const reactDts = fs.readFileSync(path.join(rootDir, 'dist', 'esm', 'react', 'index.d.ts'), 'utf8');
    assert.ok(reactEsm.includes("from 'react'"));
    assert.ok(reactCjs.includes("require('react')"));
    assert.ok(reactEsm.includes('useValidatedForm'));
    assert.ok(reactCjs.includes('exports.useValidatedForm'));
    assert.ok(reactDts.includes('export declare function useValidatedForm'));
  });
});
