interface WaliullahLogoProps {
  size?: number;
  className?: string;
}

export function WaliullahLogo({size = 32, className = ''}: WaliullahLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="waliullah-emblem-grad" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#080B10" />
      <rect
        x="2.5"
        y="2.5"
        width="59"
        height="59"
        rx="13.5"
        stroke="url(#waliullah-emblem-grad)"
        strokeOpacity="0.34"
        strokeWidth="1.5"
      />
      <path
        d="M32 9.5L49 16.8L54.5 32L49 47.2L32 54.5L15 47.2L9.5 32L15 16.8L32 9.5Z"
        stroke="#10B981"
        strokeOpacity="0.24"
        strokeWidth="1.25"
      />
      <path
        d="M17.5 22L24.2 42L32 26.5L39.8 42L46.5 22"
        stroke="url(#waliullah-emblem-grad)"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M32 14.2L35 17.2L32 20.2L29 17.2L32 14.2Z" fill="#6EE7B7" />
    </svg>
  );
}
