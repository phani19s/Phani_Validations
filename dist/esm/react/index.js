import { useState, useCallback, useRef, useMemo } from 'react';
import { createUseValidatedForm } from './createUseValidatedForm.js';
import { getIn, setIn } from './pathUtils.js';

export const useValidatedForm = createUseValidatedForm({
  useState,
  useCallback,
  useRef,
  useMemo,
});

export { createUseValidatedForm, getIn, setIn };
export default useValidatedForm;
