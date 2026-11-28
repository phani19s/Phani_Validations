import type {
  BaseSchema,
  InferInput,
  InferOutput,
  SafeParseResult,
  ValidationError,
  ValidationIssue,
} from '../index.js';

export type ValidationMode = 'onSubmit' | 'onBlur' | 'onChange';

export interface UseValidatedFormOptions {
  /** Convenience validation trigger preset. Default: validates on blur and submit. */
  mode?: ValidationMode;
  /** Validate a field every time its value changes. Default: `false` (or `true` when `mode === 'onChange'`). */
  validateOnChange?: boolean;
  /** Validate a field when it loses focus. Default: `true` (or `false` when `mode === 'onSubmit'`). */
  validateOnBlur?: boolean;
  /** Clear a field's existing error when its value changes (when `validateOnChange` is `false`). Default: `true`. */
  clearErrorOnChange?: boolean;
}

export interface SetValueOptions {
  shouldValidate?: boolean;
  shouldTouch?: boolean;
}

export interface FieldPropsOptions {
  type?: 'checkbox' | 'text' | 'number' | 'email' | 'password' | string;
}

export interface TextFieldProps {
  name: string;
  value: any;
  onChange: (eventOrValue: any) => void;
  onBlur: () => void;
}

export interface CheckboxFieldProps {
  name: string;
  type: 'checkbox';
  checked: boolean;
  onChange: (eventOrValue: any) => void;
  onBlur: () => void;
}

export interface FieldValidationResult {
  valid: boolean;
  errors: string[];
  issues: ValidationIssue[];
}

export interface FormSubmitEventLike {
  preventDefault?: () => void;
}

export interface UseValidatedFormReturn<
  TOutput = any,
  TValues extends Record<string, any> = Record<string, any>
> {
  values: TValues;
  /** First error message per field path, ready to render directly under inputs. */
  errors: Record<string, string>;
  /** All error messages per field path. */
  fieldErrors: Record<string, string[]>;
  /** Root-level / form-wide errors not tied to a single field path. */
  formErrors: string[];
  /** Full structured validation issues. */
  issues: ValidationIssue[];
  /** Map of field paths that have been blurred or submitted. */
  touched: Record<string, boolean>;
  /** Map of field paths whose values differ from initial values. */
  dirtyFields: Record<string, boolean>;
  isDirty: boolean;
  isValid: boolean;
  isSubmitting: boolean;
  isValidating: boolean;
  submitCount: number;

  getFieldProps(name: string, options: { type: 'checkbox' }): CheckboxFieldProps;
  getFieldProps(name: string, options?: FieldPropsOptions): TextFieldProps;
  register(name: string, options: { type: 'checkbox' }): CheckboxFieldProps;
  register(name: string, options?: FieldPropsOptions): TextFieldProps;

  setValue(name: string, value: any, options?: SetValueOptions): void;
  setValues(nextOrUpdater: TValues | ((prev: TValues) => TValues)): void;
  setTouched(name: string, isTouched?: boolean): void;
  setError(name: string, messageOrMessages: string | string[], code?: string): void;
  clearError(name: string): void;
  clearErrors(): void;
  getFieldError(name: string): string | undefined;
  getFieldErrors(name: string): string[];
  validateField(name: string, overrideValues?: TValues): Promise<FieldValidationResult>;
  validateForm(overrideValues?: TValues): Promise<SafeParseResult<TOutput>>;
  handleSubmit(
    onValid: (data: TOutput, event?: FormSubmitEventLike) => void | Promise<void>,
    onInvalid?: (
      errors: ValidationIssue[],
      error: ValidationError,
      event?: FormSubmitEventLike
    ) => void | Promise<void>
  ): (event?: FormSubmitEventLike) => Promise<SafeParseResult<TOutput>>;
  reset(nextInitialValues?: TValues): void;
}

export declare function useValidatedForm<
  TSchema extends BaseSchema<any, any>,
  TValues extends Record<string, any> = InferInput<TSchema> extends Record<string, any>
    ? InferInput<TSchema>
    : Record<string, any>
>(
  schema: TSchema,
  initialValues?: TValues,
  options?: UseValidatedFormOptions
): UseValidatedFormReturn<InferOutput<TSchema>, TValues>;

export interface ReactHooksLike {
  useState: <T>(initial: T | (() => T)) => [T, (next: T | ((prev: T) => T)) => void];
  useCallback: <T extends Function>(fn: T, deps: readonly unknown[]) => T;
  useRef: <T>(initial: T) => { current: T };
  useMemo: <T>(factory: () => T, deps: readonly unknown[]) => T;
}

export declare function createUseValidatedForm(
  hooks: ReactHooksLike
): typeof useValidatedForm;

export declare function getIn(obj: unknown, path: string): any;
export declare function setIn<T>(obj: T, path: string, value: unknown): T;

export default useValidatedForm;
