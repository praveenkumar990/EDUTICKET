import React, { useState } from 'react';
import Spinner from './Spinner';

/**
 * Modal for admin to create or edit events.
 */
const EventFormModal = ({ event, onSubmit, onClose, isLoading }) => {
  const isEdit = !!event;
  const [form, setForm] = useState({
    eventName: event?.eventName || '',
    department: event?.department || '',
    dateTime: event?.dateTime ? new Date(event.dateTime).toISOString().slice(0, 16) : '',
    venue: event?.venue || '',
    ticketPrice: event?.ticketPrice ?? '',
    availableTickets: event?.availableTickets ?? '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.eventName.trim()) errs.eventName = 'Event name is required';
    if (!form.department.trim()) errs.department = 'Department is required';
    if (!form.dateTime) errs.dateTime = 'Date and time is required';
    if (!form.venue.trim()) errs.venue = 'Venue is required';
    if (form.ticketPrice === '' || Number(form.ticketPrice) < 0) errs.ticketPrice = 'Valid price required';
    if (form.availableTickets === '' || Number(form.availableTickets) < 0) errs.availableTickets = 'Valid count required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      ticketPrice: Number(form.ticketPrice),
      availableTickets: Number(form.availableTickets),
    });
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full animate-slide-in overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">
            {isEdit ? 'Edit Event' : 'Create New Event'}
          </h3>
          <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Name</label>
            <input name="eventName" value={form.eventName} onChange={handleChange} placeholder="e.g., TechFest 2025" className={`input-field ${errors.eventName ? 'input-error' : ''}`} />
            {errors.eventName && <p className="mt-1 text-xs text-red-500">{errors.eventName}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <input name="department" value={form.department} onChange={handleChange} placeholder="e.g., Computer Science" className={`input-field ${errors.department ? 'input-error' : ''}`} />
              {errors.department && <p className="mt-1 text-xs text-red-500">{errors.department}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
              <input type="datetime-local" name="dateTime" value={form.dateTime} onChange={handleChange} className={`input-field ${errors.dateTime ? 'input-error' : ''}`} />
              {errors.dateTime && <p className="mt-1 text-xs text-red-500">{errors.dateTime}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
            <input name="venue" value={form.venue} onChange={handleChange} placeholder="e.g., Main Auditorium, Block A" className={`input-field ${errors.venue ? 'input-error' : ''}`} />
            {errors.venue && <p className="mt-1 text-xs text-red-500">{errors.venue}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ticket Price (₹)</label>
              <input type="number" name="ticketPrice" value={form.ticketPrice} onChange={handleChange} placeholder="199" min="0" className={`input-field ${errors.ticketPrice ? 'input-error' : ''}`} />
              {errors.ticketPrice && <p className="mt-1 text-xs text-red-500">{errors.ticketPrice}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Available Tickets</label>
              <input type="number" name="availableTickets" value={form.availableTickets} onChange={handleChange} placeholder="50" min="0" className={`input-field ${errors.availableTickets ? 'input-error' : ''}`} />
              {errors.availableTickets && <p className="mt-1 text-xs text-red-500">{errors.availableTickets}</p>}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={isLoading} className="btn-primary flex-1" id="submit-event-btn">
              {isLoading ? (
                <><Spinner size={18} color="white" /><span>Saving...</span></>
              ) : (
                <span>{isEdit ? 'Update Event' : 'Create Event'}</span>
              )}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventFormModal;
