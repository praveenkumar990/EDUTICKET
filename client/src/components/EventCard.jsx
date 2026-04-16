import React from 'react';

/**
 * Event card with hover effects, selection state, and ticket availability badges.
 *
 * @param {{ event: object, isSelected: boolean, onSelect: (event: object) => void }} props
 */
const EventCard = ({ event, isSelected, onSelect }) => {
  const {
    _id,
    eventName,
    department,
    dateTime,
    venue,
    ticketPrice,
    availableTickets,
  } = event;

  const isSoldOut = availableTickets === 0;
  const isLowStock = availableTickets > 0 && availableTickets <= 10;

  // Format date
  const formattedDate = new Date(dateTime).toLocaleDateString('en-IN', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const formattedTime = new Date(dateTime).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  // Ticket badge color
  const ticketBadgeClass = isSoldOut
    ? 'bg-red-100 text-red-700'
    : isLowStock
    ? 'bg-amber-100 text-amber-700'
    : 'bg-emerald-100 text-emerald-700';

  const ticketBadgeText = isSoldOut
    ? 'Sold Out'
    : `${availableTickets} ticket${availableTickets !== 1 ? 's' : ''} left`;

  return (
    <button
      onClick={() => !isSoldOut && onSelect(event)}
      disabled={isSoldOut}
      id={`event-card-${_id}`}
      className={`w-full text-left card group relative overflow-hidden transition-all duration-300
        ${
          isSelected
            ? 'ring-2 ring-indigo-500 border-indigo-200 shadow-md shadow-indigo-100'
            : 'hover:shadow-md hover:-translate-y-0.5'
        }
        ${isSoldOut ? 'opacity-60 cursor-not-allowed grayscale-[30%]' : 'cursor-pointer'}
      `}
    >
      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500 rounded-l-2xl" />
      )}

      <div className="flex flex-col gap-3">
        {/* Header: Event Name + Department Badge */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 text-base leading-snug group-hover:text-indigo-700 transition-colors">
            {eventName}
          </h3>
          <span className="badge bg-indigo-50 text-indigo-700 whitespace-nowrap flex-shrink-0">
            {department}
          </span>
        </div>

        {/* Date, Time, Venue */}
        <div className="flex flex-col gap-1.5 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
            <span>
              {formattedDate} • {formattedTime}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
            <span>{venue}</span>
          </div>
        </div>

        {/* Footer: Price + Ticket Availability */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold text-gray-900">₹{ticketPrice}</span>
            <span className="text-xs text-gray-400">/ ticket</span>
          </div>
          <span className={`badge ${ticketBadgeClass}`}>
            {!isSoldOut && (
              <svg className="w-3.5 h-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 100 4v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2a2 2 0 100-4V6z" />
              </svg>
            )}
            {ticketBadgeText}
          </span>
        </div>
      </div>
    </button>
  );
};

export default EventCard;
