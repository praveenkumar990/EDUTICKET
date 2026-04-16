/**
 * Reusable validation helpers for the booking form.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate a single field by name and value.
 * @param {string} fieldName
 * @param {*} value
 * @param {object} context — optional extra context (e.g. max tickets)
 * @returns {string} error message or empty string
 */
export const validateField = (fieldName, value, context = {}) => {
  switch (fieldName) {
    case 'name': {
      const trimmed = typeof value === 'string' ? value.trim() : '';
      if (!trimmed) return 'Name is required';
      if (trimmed.length < 2) return 'Name must be at least 2 characters';
      return '';
    }

    case 'email': {
      const trimmed = typeof value === 'string' ? value.trim() : '';
      if (!trimmed) return 'Email is required';
      if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address';
      return '';
    }

    case 'department': {
      const trimmed = typeof value === 'string' ? value.trim() : '';
      if (!trimmed) return 'Department is required';
      return '';
    }

    case 'ticketsBooked': {
      if (value === '' || value === null || value === undefined)
        return 'Number of tickets is required';
      const num = Number(value);
      if (!Number.isInteger(num) || num < 1)
        return 'Enter a valid number (minimum 1)';
      if (context.maxTickets !== undefined && num > context.maxTickets)
        return `Only ${context.maxTickets} ticket${context.maxTickets !== 1 ? 's' : ''} available`;
      return '';
    }

    default:
      return '';
  }
};

/**
 * Validate all booking form fields at once.
 * @param {object} fields - { name, email, department, ticketsBooked }
 * @param {object} context - { maxTickets }
 * @returns {{ errors: object, isValid: boolean }}
 */
export const validateAll = (fields, context = {}) => {
  const errors = {};
  let isValid = true;

  Object.keys(fields).forEach((fieldName) => {
    const error = validateField(fieldName, fields[fieldName], context);
    if (error) {
      errors[fieldName] = error;
      isValid = false;
    }
  });

  return { errors, isValid };
};
