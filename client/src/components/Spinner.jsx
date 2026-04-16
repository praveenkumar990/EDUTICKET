import React from 'react';

/**
 * Reusable SVG spinner component.
 * @param {{ size?: number, color?: string, className?: string }} props
 */
const Spinner = ({ size = 24, color = 'currentColor', className = '' }) => {
  return (
    <svg
      className={`animate-spin ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="status"
      aria-label="Loading"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke={color}
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill={color}
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
};

/**
 * Full-page loading overlay with spinner.
 */
export const FullPageSpinner = () => {
  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-4">
        <Spinner size={48} color="#4f46e5" />
        <p className="text-sm font-medium text-gray-500 animate-pulse">
          Loading events...
        </p>
      </div>
    </div>
  );
};

export default Spinner;
