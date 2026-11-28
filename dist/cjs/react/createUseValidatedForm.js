'use strict';

const { getIn, setIn, collectFieldPaths, computeDirtyState, buildErrorState } = require('./pathUtils.js');

/**
 * Checks whether an issue path matches a target field path or one of its nested sub-paths.
 *
 * @param {string} issuePath
 * @param {string} fieldPath
 * @returns {boolean}
 */
function matchesFieldPath(issuePath, fieldPath) {
  return issuePath === fieldPath || issuePath.startsWith(`${fieldPath}.`);
}

/**
 * Recursively collects leaf paths from an ObjectSchema shape so `handleSubmit` can mark them touched.
 *
 * @param {any} schema
 * @param {string} [prefix='']
 * @returns {string[]}
 */
function collectSchemaPaths(schema, prefix = '') {
  if (!schema || typeof schema !== 'object' || !schema.shape || typeof schema.shape !== 'object') {
    return [];
  }
  const paths = [];
  for (const [key, childSchema] of Object.entries(schema.shape)) {
    const full = prefix ? `${prefix}.${key}` : key;
    const nested = collectSchemaPaths(childSchema, full);
    if (nested.length > 0) {
      paths.push(...nested);
    } else {
      paths.push(full);
    }
  }
  return paths;
}

/**
 * Factory that binds `useValidatedForm` to a React hooks implementation
 * (`{ useState, useCallback, useRef, useMemo }`).
 *
 * Keeping the core logic decoupled from direct React imports allows thorough unit testing
 * without requiring React at test time while `phani-validations/react` binds it to React.
 *
 * @param {{ useState: Function, useCallback: Function, useRef: Function, useMemo: Function }} hooks
 */
function createUseValidatedForm({ useState, useCallback, useRef, useMemo }) {
  /**
   * React hook for schema-driven form state, validation, touched/dirty tracking,
   * field bindings, and async submission.
   *
   * @param {import('../core/schema.js').BaseSchema} schema
   * @param {Record<string, any>} [initialValues={}]
   * @param {object} [options]
   * @param {'onSubmit' | 'onBlur' | 'onChange'} [options.mode]
   * @param {boolean} [options.validateOnChange]
   * @param {boolean} [options.validateOnBlur]
   * @param {boolean} [options.clearErrorOnChange=true]
   */
  return function useValidatedForm(schema, initialValues = {}, options = {}) {
    if (!schema || typeof schema.safeParseAsync !== 'function') {
      throw new TypeError('useValidatedForm() requires a valid phani-validations schema');
    }

    const mode = options.mode;
    const validateOnChange =
      options.validateOnChange !== undefined
        ? Boolean(options.validateOnChange)
        : mode === 'onChange';
    const validateOnBlur =
      options.validateOnBlur !== undefined
        ? Boolean(options.validateOnBlur)
        : mode !== 'onSubmit';
    const clearErrorOnChange =
      options.clearErrorOnChange !== undefined ? Boolean(options.clearErrorOnChange) : true;

    const initialRef = useRef(initialValues);
    const schemaRef = useRef(schema);
    schemaRef.current = schema;

    const [values, setValuesState] = useState(initialValues);
    const valuesRef = useRef(values);
    valuesRef.current = values;

    const [issues, setIssuesState] = useState([]);
    const [touched, setTouchedState] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [validatingCount, setValidatingCount] = useState(0);
    const [submitCount, setSubmitCount] = useState(0);

    const validationSeqRef = useRef(0);
    const fieldSeqRef = useRef({});
    const formSeqRef = useRef(0);

    const errorState = useMemo(() => buildErrorState(issues), [issues]);
    const dirtyState = useMemo(
      () => computeDirtyState(initialRef.current, values),
      [values]
    );

    const clearError = useCallback((name) => {
      setIssuesState((prev) => {
        const next = prev.filter((issue) => !matchesFieldPath(issue.path, name));
        return next.length === prev.length ? prev : next;
      });
    }, []);

    const clearErrors = useCallback(() => {
      setIssuesState((prev) => (prev.length === 0 ? prev : []));
    }, []);

    const setError = useCallback((name, messageOrMessages, code = 'custom') => {
      const messages = Array.isArray(messageOrMessages) ? messageOrMessages : [messageOrMessages];
      const nextForField = messages
        .filter((msg) => typeof msg === 'string' && msg.length > 0)
        .map((message) => ({ path: name, code, message }));

      setIssuesState((prev) => [
        ...prev.filter((issue) => !matchesFieldPath(issue.path, name)),
        ...nextForField,
      ]);
    }, []);

    const setTouched = useCallback((name, isTouched = true) => {
      setTouchedState((prev) => {
        if (Boolean(prev[name]) === Boolean(isTouched)) {
          return prev;
        }
        return { ...prev, [name]: Boolean(isTouched) };
      });
    }, []);

    const validateField = useCallback(async (name, overrideValues) => {
      const targetValues = overrideValues !== undefined ? overrideValues : valuesRef.current;
      const seq = ++validationSeqRef.current;
      fieldSeqRef.current[name] = seq;

      setValidatingCount((c) => c + 1);
      try {
        const result = await schemaRef.current.safeParseAsync(targetValues);
        const matchingIssues = result.success
          ? []
          : result.errors.filter((issue) => matchesFieldPath(issue.path, name));

        // Ignore stale async results superseded by a newer validation
        if (fieldSeqRef.current[name] === seq && formSeqRef.current < seq) {
          setIssuesState((prev) => [
            ...prev.filter((issue) => !matchesFieldPath(issue.path, name)),
            ...matchingIssues,
          ]);
        }

        return {
          valid: matchingIssues.length === 0,
          errors: matchingIssues.map((i) => i.message),
          issues: matchingIssues,
        };
      } finally {
        setValidatingCount((c) => Math.max(0, c - 1));
      }
    }, []);

    const validateForm = useCallback(async (overrideValues) => {
      const targetValues = overrideValues !== undefined ? overrideValues : valuesRef.current;
      const seq = ++validationSeqRef.current;
      formSeqRef.current = seq;

      setValidatingCount((c) => c + 1);
      try {
        const result = await schemaRef.current.safeParseAsync(targetValues);

        if (formSeqRef.current === seq) {
          setIssuesState(result.success ? [] : result.errors);
        }

        return result;
      } finally {
        setValidatingCount((c) => Math.max(0, c - 1));
      }
    }, []);

    const setValue = useCallback(
      (name, value, setOptions = {}) => {
        const nextValues = setIn(valuesRef.current, name, value);
        valuesRef.current = nextValues;
        setValuesState(nextValues);

        if (setOptions.shouldTouch) {
          setTouched(name, true);
        }

        const shouldValidate =
          setOptions.shouldValidate !== undefined ? setOptions.shouldValidate : validateOnChange;

        if (shouldValidate) {
          void validateField(name, nextValues);
        } else if (clearErrorOnChange) {
          clearError(name);
        }
      },
      [validateOnChange, clearErrorOnChange, validateField, clearError, setTouched]
    );

    const setValues = useCallback((nextOrUpdater) => {
      const nextValues =
        typeof nextOrUpdater === 'function' ? nextOrUpdater(valuesRef.current) : nextOrUpdater;
      valuesRef.current = nextValues;
      setValuesState(nextValues);
    }, []);

    const getFieldProps = useCallback(
      (name, fieldOptions = {}) => {
        const currentValue = getIn(valuesRef.current, name);
        const isCheckbox = fieldOptions.type === 'checkbox';

        const onChange = (eventOrValue) => {
          let nextValue = eventOrValue;
          if (
            eventOrValue &&
            typeof eventOrValue === 'object' &&
            eventOrValue.target !== undefined
          ) {
            const target = eventOrValue.target;
            nextValue = target.type === 'checkbox' ? target.checked : target.value;
          }
          setValue(name, nextValue);
        };

        const onBlur = () => {
          setTouched(name, true);
          if (validateOnBlur) {
            void validateField(name);
          }
        };

        if (isCheckbox) {
          return {
            name,
            type: 'checkbox',
            checked: Boolean(currentValue),
            onChange,
            onBlur,
          };
        }

        return {
          name,
          value: currentValue === undefined || currentValue === null ? '' : currentValue,
          onChange,
          onBlur,
        };
      },
      [setValue, setTouched, validateOnBlur, validateField]
    );

    const handleSubmit = useCallback(
      (onValid, onInvalid) => {
        return async (event) => {
          if (event && typeof event.preventDefault === 'function') {
            event.preventDefault();
          }

          setSubmitCount((c) => c + 1);

          const allPaths = new Set([
            ...collectFieldPaths(initialRef.current),
            ...collectFieldPaths(valuesRef.current),
            ...collectSchemaPaths(schemaRef.current),
          ]);
          const nextTouched = {};
          for (const fieldPath of allPaths) {
            nextTouched[fieldPath] = true;
          }
          setTouchedState((prev) => ({ ...prev, ...nextTouched }));

          setIsSubmitting(true);
          try {
            const result = await validateForm(valuesRef.current);
            if (result.success) {
              if (typeof onValid === 'function') {
                await onValid(result.data, event);
              }
            } else if (typeof onInvalid === 'function') {
              await onInvalid(result.errors, result.error, event);
            }
            return result;
          } finally {
            setIsSubmitting(false);
          }
        };
      },
      [validateForm]
    );

    const reset = useCallback((nextInitialValues) => {
      if (nextInitialValues !== undefined) {
        initialRef.current = nextInitialValues;
      }
      const baseline = initialRef.current;
      valuesRef.current = baseline;
      validationSeqRef.current += 1;
      formSeqRef.current = validationSeqRef.current;
      fieldSeqRef.current = {};

      setValuesState(baseline);
      setIssuesState([]);
      setTouchedState({});
      setSubmitCount(0);
      setIsSubmitting(false);
    }, []);

    const getFieldError = useCallback((name) => errorState.errors[name], [errorState.errors]);

    const getFieldErrors = useCallback(
      (name) => errorState.fieldErrors[name] || [],
      [errorState.fieldErrors]
    );

    return {
      // Form state
      values,
      errors: errorState.errors,
      fieldErrors: errorState.fieldErrors,
      formErrors: errorState.formErrors,
      issues: errorState.issues,
      touched,
      dirtyFields: dirtyState.dirtyFields,
      isDirty: dirtyState.isDirty,
      isValid: errorState.issues.length === 0,
      isSubmitting,
      isValidating: validatingCount > 0,
      submitCount,

      // Field & form helpers
      getFieldProps,
      register: getFieldProps,
      setValue,
      setValues,
      setTouched,
      setError,
      clearError,
      clearErrors,
      getFieldError,
      getFieldErrors,
      validateField,
      validateForm,
      handleSubmit,
      reset,
    };
  };
}

exports.createUseValidatedForm = createUseValidatedForm;
