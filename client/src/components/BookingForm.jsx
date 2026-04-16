import React from 'react';
import useBooking from '../hooks/useBooking';
import Spinner from './Spinner';

/**
 * Booking form with real-time validation and inline error display.
 *
 * @param {{ selectedEvent: object, onSuccess: (result: object) => void }} props
 */
const BookingForm = ({ selectedEvent, onSuccess }) => {
  const {
    formData,
    errors,
    isLoading,
    serverError,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
  } = useBooking();

  const maxTickets = selectedEvent.availableTickets;
  const totalAmount =
    formData.ticketsBooked && !isNaN(formData.ticketsBooked)
      ? parseInt(formData.ticketsBooked, 10) * selectedEvent.ticketPrice
      : 0;

  const onSubmit = async (e) => {
    e.preventDefault();
    const result = await handleSubmit(
      selectedEvent._id,
      selectedEvent.ticketPrice,
      maxTickets
    );
    if (result) {
      onSuccess(result);
      resetForm();
    }
  };

  const isFormInvalid =
    !formData.name.trim() ||
    !formData.email.trim() ||
    !formData.department.trim() ||
    !formData.ticketsBooked ||
    Object.values(errors).some((e) => e);

  return (
    <div className="card animate-fade-in" id="booking-form-container">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-lg font-bold text-gray-900">Book Tickets</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Booking for{' '}
          <span className="font-semibold text-indigo-600">
            {selectedEvent.eventName}
          </span>
        </p>
      </div>

      {/* Server Error Alert */}
      {serverError && (
        <div
          className="mb-4 flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700"
          role="alert"
          id="server-error-alert"
        >
          <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4" id="booking-form">
        {/* Name field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            onBlur={(e) => handleBlur(e, maxTickets)}
            className={`input-field ${errors.name ? 'input-error' : ''}`}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-500" id="name-error">{errors.name}</p>
          )}
        </div>

        {/* Email field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            onBlur={(e) => handleBlur(e, maxTickets)}
            className={`input-field ${errors.email ? 'input-error' : ''}`}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-500" id="email-error">{errors.email}</p>
          )}
        </div>

        {/* Department field */}
        <div>
          <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
            Department
          </label>
          <input
            type="text"
            id="department"
            name="department"
            placeholder="e.g., Computer Science"
            value={formData.department}
            onChange={handleChange}
            onBlur={(e) => handleBlur(e, maxTickets)}
            className={`input-field ${errors.department ? 'input-error' : ''}`}
          />
          {errors.department && (
            <p className="mt-1 text-xs text-red-500" id="department-error">{errors.department}</p>
          )}
        </div>

        {/* Tickets field */}
        <div>
          <label htmlFor="ticketsBooked" className="block text-sm font-medium text-gray-700 mb-1">
            Number of Tickets
          </label>
          <input
            type="number"
            id="ticketsBooked"
            name="ticketsBooked"
            min="1"
            max={maxTickets}
            placeholder={`Max ${maxTickets}`}
            value={formData.ticketsBooked}
            onChange={handleChange}
            onBlur={(e) => handleBlur(e, maxTickets)}
            className={`input-field ${errors.ticketsBooked ? 'input-error' : ''}`}
          />
          {errors.ticketsBooked && (
            <p className="mt-1 text-xs text-red-500" id="ticketsBooked-error">
              {errors.ticketsBooked}
            </p>
          )}

          {/* Live total preview */}
          {totalAmount > 0 && !errors.ticketsBooked && (
            <div className="mt-2 flex items-center justify-between bg-indigo-50 rounded-lg px-3 py-2">
              <span className="text-sm text-indigo-600 font-medium">Total Amount</span>
              <span className="text-lg font-bold text-indigo-700">
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isFormInvalid || isLoading}
            className="btn-primary flex-1"
            id="submit-booking-btn"
          >
            {isLoading ? (
              <>
                <Spinner size={18} color="white" />
                <span>Booking...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span>Confirm Booking</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="btn-secondary"
            id="reset-form-btn"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;
