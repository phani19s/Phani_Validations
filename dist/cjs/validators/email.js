'use strict';

const LOCAL_PART_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const TLD_REGEX = /^[a-zA-Z]{2,}$/;

/**
 * Validates an email address and returns detailed validation errors.
 *
 * @param {unknown} value - The email value to validate.
 * @param {object} [options]
 * @param {boolean} [options.trim=false] - Whether to trim leading/trailing whitespace before validating.
 * @param {string[]} [options.allowedDomains] - Whitelist of allowed email domains (case-insensitive).
 * @param {string[]} [options.blockedDomains] - Blacklist of blocked email domains (case-insensitive).
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateEmail(value, options = {}) {
  const { trim = false, allowedDomains, blockedDomains } = options;
  const errors = [];

  if (typeof value !== 'string') {
    return { valid: false, errors: ['Email must be a string.'] };
  }

  const email = trim ? value.trim() : value;

  if (email.length === 0) {
    return { valid: false, errors: ['Email is required.'] };
  }

  if (email.length > 254) {
    errors.push('Email must not exceed 254 characters.');
  }

  if (/\s/.test(email)) {
    errors.push('Email must not contain whitespace.');
  }

  const parts = email.split('@');
  if (parts.length !== 2) {
    return { valid: false, errors: [...errors, 'Email must contain a single "@" symbol.'] };
  }

  const [localPart, domain] = parts;

  if (localPart.length === 0 || localPart.length > 64) {
    errors.push('Email local part must be between 1 and 64 characters.');
  } else if (
    localPart.startsWith('.') ||
    localPart.endsWith('.') ||
    localPart.includes('..') ||
    !LOCAL_PART_REGEX.test(localPart)
  ) {
    errors.push('Email local part contains invalid characters or dot placement.');
  }

  if (domain.length === 0 || domain.length > 255) {
    errors.push('Email domain must be between 1 and 255 characters.');
  } else {
    const labels = domain.split('.');
    if (labels.length < 2) {
      errors.push('Email domain must include a valid top-level domain.');
    } else {
      const tld = labels[labels.length - 1];
      const allLabelsValid = labels.every((label) => DOMAIN_LABEL_REGEX.test(label));
      if (!allLabelsValid || !TLD_REGEX.test(tld)) {
        errors.push('Email domain format is invalid.');
      }
    }
  }

  const normalizedDomain = domain.toLowerCase();

  if (Array.isArray(allowedDomains) && allowedDomains.length > 0) {
    const allowed = allowedDomains.map((d) => String(d).toLowerCase());
    if (!allowed.includes(normalizedDomain)) {
      errors.push(`Email domain "${domain}" is not allowed.`);
    }
  }

  if (Array.isArray(blockedDomains) && blockedDomains.length > 0) {
    const blocked = blockedDomains.map((d) => String(d).toLowerCase());
    if (blocked.includes(normalizedDomain)) {
      errors.push(`Email domain "${domain}" is blocked.`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Checks whether a value is a valid email address.
 *
 * @param {unknown} value
 * @param {object} [options]
 * @returns {boolean}
 */
function isEmail(value, options) {
  return validateEmail(value, options).valid;
}

exports.validateEmail = validateEmail;
exports.isEmail = isEmail;
