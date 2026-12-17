interface BangladeshFlagLogoProps {
  className?: string;
  animated?: boolean;
}

export function BangladeshFlagLogo({
  className = 'h-6 w-10',
  animated = false,
}: BangladeshFlagLogoProps) {
  return (
    <svg
      viewBox="0 0 60 36"
      role="img"
      aria-label="বাংলাদেশের জাতীয় পতাকা — ন্যাশনাল খেলা ঘর লোগো"
      className={`shrink-0 rounded-[4px] border border-slate-200/80 shadow-2xs ${
        animated ? 'nkg-flag-wave transition-transform duration-300 group-hover:scale-105' : ''
      } ${className}`}
    >
      <defs>
        <linearGradient id="nkgFlagFold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="35%" stopColor="#000000" stopOpacity="0.06" />
          <stop offset="70%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <rect width="60" height="36" fill="#006A4E" />
      <circle
        cx="27"
        cy="18"
        r="11.5"
        fill="#F42A41"
        className={animated ? 'nkg-flag-sun' : undefined}
      />
      {animated && (
        <rect width="60" height="36" fill="url(#nkgFlagFold)" opacity="0.7">
          <animateTransform
            attributeName="transform"
            type="translate"
            values="-18 0; 18 0; -18 0"
            dur="3.6s"
            repeatCount="indefinite"
          />
        </rect>
      )}
    </svg>
  );
}
