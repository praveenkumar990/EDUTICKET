import { useState, useCallback } from 'react';
import { createBooking } from '../api/axiosClient';
import { validateField as validate, validateAll as validateAllFields } from '../utils/validators';

const initialFormState = {
  name: '',
  email: '',
  department: '',
  ticketsBooked: '',
};

/**
 * Custom hook encapsulating all booking form logic and state.
 */
const useBooking = () => {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState(null);

  /**
   * Validate a single field and update errors.
   */
  const validateField = useCallback(
    (name, value, maxTickets) => {
      const context = name === 'ticketsBooked' ? { maxTickets } : {};
      const error = validate(name, value, context);
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
      return error;
    },
    []
  );

  /**
   * Validate all fields at once.
   * @returns {boolean} true if all fields are valid
   */
  const validateAllForm = useCallback(
    (maxTickets) => {
      const { errors: allErrors, isValid } = validateAllFields(formData, {
        maxTickets,
      });
      setErrors(allErrors);
      return isValid;
    },
    [formData]
  );

  /**
   * Handle input change — update field value and clear its error.
   */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError(null);
  }, []);

  /**
   * Handle field blur — run validation on the blurred field.
   */
  const handleBlur = useCallback(
    (e, maxTickets) => {
      const { name, value } = e.target;
      validateField(name, value, maxTickets);
    },
    [validateField]
  );

  /**
   * Submit the booking form.
   * @param {string} eventId
   * @param {number} ticketPrice
   * @param {number} maxTickets
   * @returns {object|null} booking result data on success, null on failure
   */
  const handleSubmit = useCallback(
    async (eventId, ticketPrice, maxTickets) => {
      setServerError(null);

      // Validate all fields
      if (!validateAllForm(maxTickets)) {
        return null;
      }

      setIsLoading(true);

      try {
        const payload = {
          eventId,
          name: formData.name.trim(),
          email: formData.email.trim(),
          department: formData.department.trim(),
          ticketsBooked: parseInt(formData.ticketsBooked, 10),
        };

        const response = await createBooking(payload);
        return response.data;
      } catch (error) {
        const status = error.status || 0;

        if (status === 400 && error.data?.errors) {
          // Map server field-level errors to form errors
          const fieldErrors = {};
          error.data.errors.forEach((err) => {
            if (err.field) {
              fieldErrors[err.field] = err.message;
            }
          });
          setErrors((prev) => ({ ...prev, ...fieldErrors }));
        } else if (status === 409) {
          setServerError('Tickets just sold out! Please refresh the event list.');
        } else if (status === 0) {
          setServerError('Unable to connect to server. Please try again.');
        } else if (status >= 500) {
          setServerError('Something went wrong on our end. Please try later.');
        } else {
          setServerError(error.message || 'An unexpected error occurred');
        }

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [formData, validateAllForm]
  );

  /**
   * Reset form to initial state.
   */
  const resetForm = useCallback(() => {
    setFormData(initialFormState);
    setErrors({});
    setServerError(null);
    setIsLoading(false);
  }, []);

  return {
    formData,
    errors,
    isLoading,
    serverError,
    handleChange,
    handleBlur,
    handleSubmit,
    validateField,
    resetForm,
  };
};

export default useBooking;
