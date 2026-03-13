import React from 'react';

export function PlateShareLogo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ps_g" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#34d399" stopOpacity="0.95" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="34" r="20" stroke="url(#ps_g)" strokeWidth="4" opacity="0.9" />
      <circle cx="32" cy="34" r="12" stroke="#0b1220" strokeWidth="6" opacity="0.55" />
      <path
        d="M26 18c8 1 13 7 13 15 0 6-4 12-10 14-2 1-4 1-6 0 4-3 7-7 7-12 0-6-2-11-4-17Z"
        fill="url(#ps_g)"
        opacity="0.95"
      />
      <path
        d="M24 45c6-2 10-7 10-13"
        stroke="#0b1220"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

