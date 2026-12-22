import React from 'react';

export function IslamicStarDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <div className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-[#D4AF37]" />
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" className="text-[#D4AF37] shrink-0">
        <path
          d="M16 2L19.9 8.1L27 7L25.9 14.1L32 18L25.9 21.9L27 29L19.9 27.9L16 34L12.1 27.9L5 29L6.1 21.9L0 18L6.1 14.1L5 7L12.1 8.1L16 2Z"
          transform="translate(0 -2) scale(0.95) translate(0.8 0.8)"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="rgba(212,175,55,0.14)"
        />
        <circle cx="16" cy="16" r="3.2" fill="currentColor" />
      </svg>
      <div className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent via-[#D4AF37]/70 to-[#D4AF37]" />
    </div>
  );
}

export function CrescentEmblem({ size = 44, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="goldCrescentGrad" x1="12" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF5D1" />
          <stop offset="0.45" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#9A782C" />
        </linearGradient>
      </defs>
      <path
        d="M42.5 11.2A22.5 22.5 0 1 0 53.6 42.1A17.8 17.8 0 1 1 42.5 11.2Z"
        fill="url(#goldCrescentGrad)"
      />
      <path
        d="M46 18L47.5 22.2L51.8 22.3L48.4 24.9L49.6 29L46 26.6L42.4 29L43.6 24.9L40.2 22.3L44.5 22.2L46 18Z"
        fill="#FFF5D1"
      />
    </svg>
  );
}

export function HangingLantern({
  className = '',
  delayed = false,
  scale = 1,
}: {
  className?: string;
  delayed?: boolean;
  scale?: number;
}) {
  return (
    <div
      className={`pointer-events-none select-none ${delayed ? 'animate-lantern-sway-delayed' : 'animate-lantern-sway'} ${className}`}
      style={{ transform: `scale(${scale})` }}
      aria-hidden="true"
    >
      <svg width="58" height="150" viewBox="0 0 58 150" fill="none">
        <defs>
          <radialGradient id="lanternGlow" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#FFF4C2" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#F0B94A" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Chain */}
        <line x1="29" y1="0" x2="29" y2="56" stroke="#D4AF37" strokeWidth="1.4" strokeDasharray="3 2" />
        {/* Top loop */}
        <circle cx="29" cy="59" r="3.5" stroke="#D4AF37" strokeWidth="1.5" />
        {/* Dome roof */}
        <path d="M16 78 C16 68 24 64 29 61 C34 64 42 68 42 78 Z" fill="#8f6c28" stroke="#E8CF82" strokeWidth="1.2" />
        {/* Glowing halo */}
        <circle cx="29" cy="96" r="24" fill="url(#lanternGlow)" />
        {/* Lantern body */}
        <path d="M18 78 L40 78 L43 108 L15 108 Z" fill="rgba(255,232,163,0.88)" stroke="#D4AF37" strokeWidth="1.5" />
        {/* Arched lattice */}
        <path d="M23 108 L23 89 C23 84 29 81 29 81 C29 81 35 84 35 89 L35 108" stroke="#7A5A1C" strokeWidth="1.4" fill="rgba(255,250,224,0.65)" />
        <line x1="29" y1="81" x2="29" y2="108" stroke="#7A5A1C" strokeWidth="0.9" />
        {/* Inner flame */}
        <path d="M29 90 C31.5 94 31.5 99 29 101 C26.5 99 26.5 94 29 90 Z" fill="#FFFDF5" />
        {/* Lower cap & tassel */}
        <path d="M14 108 L44 108 L36 116 L22 116 Z" fill="#9A782C" stroke="#E8CF82" strokeWidth="1.1" />
        <path d="M25 116 L33 116 L29 128 Z" fill="#D4AF37" />
        <circle cx="29" cy="131" r="2" fill="#E8CF82" />
      </svg>
    </div>
  );
}

export function RotatingGeometricMandala({ className = '', size = 340 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <g stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="0.9">
        <circle cx="120" cy="120" r="110" />
        <circle cx="120" cy="120" r="98" strokeDasharray="3 5" />
        <rect x="44" y="44" width="152" height="152" />
        <rect x="44" y="44" width="152" height="152" transform="rotate(45 120 120)" />
        <rect x="64" y="64" width="112" height="112" transform="rotate(22.5 120 120)" />
        <rect x="64" y="64" width="112" height="112" transform="rotate(67.5 120 120)" />
        <circle cx="120" cy="120" r="66" strokeOpacity="0.35" />
      </g>
    </svg>
  );
}

export function ArchCornerFlourish({ className = '' }: { className?: string }) {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" fill="none" className={className} aria-hidden="true">
      <path d="M2 2 L24 2 C14 2 10 10 10 20 L10 38" stroke="#D4AF37" strokeWidth="1.2" strokeOpacity="0.7" />
      <path d="M2 2 L2 24 C2 14 10 10 20 10 L38 10" stroke="#D4AF37" strokeWidth="1.2" strokeOpacity="0.7" />
      <circle cx="6" cy="6" r="2" fill="#D4AF37" fillOpacity="0.8" />
    </svg>
  );
}
