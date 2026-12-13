import React from 'react';

export function ValueousLogo({
  size = 40,
  showText = true,
  inverted = false,
}: {
  size?: number;
  showText?: boolean;
  inverted?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="vls-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#183056" />
            <stop offset="55%" stopColor="#2B68C4" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
          <linearGradient id="vls-gold" x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#84BE82" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#vls-bg)" />
        {/* Stylized V */}
        <path
          d="M12.5 14L24 35.5L35.5 14"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Intertwined $ S-curve & vertical spine */}
        <path
          d="M24 9.5V38.5"
          stroke="url(#vls-gold)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M28.5 17.5C28.5 15.6 26.5 14.5 24 14.5C21.5 14.5 19.7 15.7 19.7 17.4C19.7 19.3 21.6 20.1 24 20.7C26.4 21.3 28.5 22.1 28.5 24.3C28.5 26.2 26.5 27.4 24 27.4C21.3 27.4 19.5 26.2 19.5 24.4"
          stroke="url(#vls-gold)"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>

      {showText && (
        <span className="leading-tight">
          <span
            className={`block text-base font-black tracking-tight ${
              inverted ? 'text-white' : 'text-business-700'
            }`}
          >
            VALUEOUS
          </span>
          <span
            className={`hidden text-[10px] font-semibold sm:block ${
              inverted ? 'text-brand-200' : 'text-ink-500'
            }`}
          >
            Discover · Earn · Save
          </span>
        </span>
      )}
    </span>
  );
}
