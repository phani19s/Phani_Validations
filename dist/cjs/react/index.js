'use strict';

const { useState, useCallback, useRef, useMemo } = require('react');
const { createUseValidatedForm } = require('./createUseValidatedForm.js');
const { getIn, setIn } = require('./pathUtils.js');

const useValidatedForm = createUseValidatedForm({
  useState,
  useCallback,
  useRef,
  useMemo,
});

exports.useValidatedForm = useValidatedForm;
exports.createUseValidatedForm = createUseValidatedForm;
exports.getIn = getIn;
exports.setIn = setIn;
exports.default = useValidatedForm;
