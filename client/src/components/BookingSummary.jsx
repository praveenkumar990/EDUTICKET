import React, { useState } from 'react';

/**
 * Animated booking confirmation summary card.
 *
 * @param {{ booking: object, onReset: () => void }} props
 */
const BookingSummary = ({ booking, onReset }) => {
  const [copied, setCopied] = useState(false);

  if (!booking) return null;

  const { bookingId, name, email, department, ticketsBooked, totalAmount, event } = booking;

  const formattedDate = new Date(event.dateTime).toLocaleDateString('en-IN', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const formattedTime = new Date(event.dateTime).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(bookingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = bookingId;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="card animate-slide-in" id="booking-summary">
      {/* Success Header */}
      <div className="flex flex-col items-center text-center mb-6">
        {/* Animated Checkmark */}
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-3 animate-bounce-in">
          <svg
            className="w-8 h-8 text-emerald-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
              style={{
                strokeDasharray: 100,
                strokeDashoffset: 0,
                animation: 'checkDraw 0.6s ease-out forwards',
              }}
            />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900">Booking Confirmed!</h2>
        <p className="text-sm text-gray-500 mt-1">
          Your tickets have been successfully booked
        </p>
      </div>

      {/* Booking Details Table */}
      <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
        <table className="w-full text-sm" id="booking-details-table">
          <tbody className="divide-y divide-gray-100">
            <tr>
              <td className="px-4 py-3 text-gray-500 font-medium whitespace-nowrap">
                Booking ID
              </td>
              <td className="px-4 py-3 text-gray-900 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="truncate max-w-[160px]">{bookingId}</span>
                  <button
                    onClick={handleCopyId}
                    className="flex-shrink-0 text-indigo-500 hover:text-indigo-700 transition-colors"
                    title="Copy Booking ID"
                    id="copy-booking-id-btn"
                  >
                    {copied ? (
                      <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                      </svg>
                    )}
                  </button>
                </div>
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-gray-500 font-medium">Name</td>
              <td className="px-4 py-3 text-gray-900 font-medium">{name}</td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-gray-500 font-medium">Email</td>
              <td className="px-4 py-3 text-gray-900">{email}</td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-gray-500 font-medium">Department</td>
              <td className="px-4 py-3 text-gray-900">{department}</td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-gray-500 font-medium">Event</td>
              <td className="px-4 py-3 text-gray-900 font-medium">
                {event.eventName}
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-gray-500 font-medium">Date & Venue</td>
              <td className="px-4 py-3 text-gray-900">
                {formattedDate} • {formattedTime}
                <br />
                <span className="text-gray-500 text-xs">{event.venue}</span>
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-gray-500 font-medium">Tickets</td>
              <td className="px-4 py-3 text-gray-900">
                {ticketsBooked} × ₹{event.ticketPrice}
              </td>
            </tr>
            <tr className="bg-indigo-50/50">
              <td className="px-4 py-3 text-indigo-700 font-semibold">
                Total Amount
              </td>
              <td className="px-4 py-3 text-indigo-700 font-bold text-lg">
                ₹{totalAmount.toLocaleString('en-IN')}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Book Another Button */}
      <div className="mt-5 text-center">
        <button
          onClick={onReset}
          className="btn-primary w-full"
          id="book-another-btn"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span>Book Another Ticket</span>
        </button>
      </div>
    </div>
  );
};

export default BookingSummary;
