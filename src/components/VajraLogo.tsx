import React from 'react';

export const VajraLogo: React.FC<{
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
}> = ({ inverted = false, size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="8" fill={inverted ? '#FACC15' : '#0E2A8C'} />
        <path
          d="M20 5L33 10.5V20C33 27.8 27.4 33.8 20 36C12.6 33.8 7 27.8 7 20V10.5L20 5Z"
          fill={inverted ? '#0E2A8C' : '#1338BE'}
          stroke={inverted ? '#0E2A8C' : '#FACC15'}
          strokeWidth="1.75"
        />
        <path
          d="M21.5 10.5L14 21.5H19.6L18 30L26 18.5H20.2L21.5 10.5Z"
          fill="#FACC15"
        />
      </svg>
      <span
        className={`font-display ${textSize} font-extrabold tracking-tight ${
          inverted ? 'text-white' : 'text-[#0E2A8C]'
        }`}
      >
        VAJRA
      </span>
    </span>
  );
};
