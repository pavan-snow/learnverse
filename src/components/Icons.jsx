import { useId } from 'react';

export function LearnverseLogo({ size = 36 }) {
  const gradId = useId();
  const glowId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
        <linearGradient id={glowId} x1="10" y1="8" x2="30" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#C084FC" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="10" fill="#0B132B" stroke={`url(#${gradId})`} strokeWidth="1.5" />
      <ellipse
        cx="20"
        cy="20"
        rx="13"
        ry="5.5"
        transform="rotate(-28 20 20)"
        stroke={`url(#${gradId})`}
        strokeWidth="1.4"
        strokeOpacity="0.85"
      />
      <path
        d="M20 9.5L29 14.7V25.3L20 30.5L11 25.3V14.7L20 9.5Z"
        fill={`url(#${glowId})`}
        stroke={`url(#${gradId})`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M20 20V30.5M20 20L29 14.7M20 20L11 14.7"
        stroke="#93C5FD"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <circle cx="20" cy="20" r="2.3" fill="#E0F2FE" />
    </svg>
  );
}

export function Icon({ name, size = 20, className = '' }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': 'true',
  };

  switch (name) {
    case 'dashboard':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.8" />
          <rect x="14" y="3" width="7" height="7" rx="1.8" />
          <rect x="14" y="14" width="7" height="7" rx="1.8" />
          <rect x="3" y="14" width="7" height="7" rx="1.8" />
        </svg>
      );
    case 'concept-explorer':
    case 'cube':
      return (
        <svg {...common}>
          <path d="M12 2.5L20.5 7.4V16.6L12 21.5L3.5 16.6V7.4L12 2.5Z" />
          <path d="M12 12V21.5" />
          <path d="M12 12L20.5 7.4" />
          <path d="M12 12L3.5 7.4" />
        </svg>
      );
    case 'upload-learning':
    case 'upload':
      return (
        <svg {...common}>
          <path d="M12 15V4" />
          <path d="M7.5 8.5L12 4L16.5 8.5" />
          <path d="M4 15.5V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V15.5" />
        </svg>
      );
    case 'challenges':
    case 'trophy':
      return (
        <svg {...common}>
          <path d="M8 21H16" />
          <path d="M12 17V21" />
          <path d="M7 4H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V4Z" />
          <path d="M7 6H4.5C3.7 6 3 6.7 3 7.5V8.5C3 10.4 4.5 12 6.5 12H7" />
          <path d="M17 6H19.5C20.3 6 21 6.7 21 7.5V8.5C21 10.4 19.5 12 17.5 12H17" />
        </svg>
      );
    case 'intelligence':
    case 'chart':
      return (
        <svg {...common}>
          <path d="M3 19H21" />
          <path d="M7 15V10" />
          <path d="M12 15V6" />
          <path d="M17 15V12" />
          <path d="M5 9L10.5 4.5L15 8L20 3.5" />
        </svg>
      );
    case 'library':
      return (
        <svg {...common}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19V21H6.5A2.5 2.5 0 0 1 4 18.5V5.5Z" />
          <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19" />
          <path d="M9 7.5H15" />
        </svg>
      );
    case 'preferences':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15A1.65 1.65 0 0 0 19.73 16.82L19.79 16.88A2 2 0 1 1 16.96 19.71L16.9 19.65A1.65 1.65 0 0 0 15.08 19.32A1.65 1.65 0 0 0 14.08 20.83V21A2 2 0 1 1 10.08 21V20.91A1.65 1.65 0 0 0 9 19.4A1.65 1.65 0 0 0 7.18 19.73L7.12 19.79A2 2 0 1 1 4.29 16.96L4.35 16.9A1.65 1.65 0 0 0 4.68 15.08A1.65 1.65 0 0 0 3.17 14.08H3A2 2 0 1 1 3 10.08H3.09A1.65 1.65 0 0 0 4.6 9A1.65 1.65 0 0 0 4.27 7.18L4.21 7.12A2 2 0 1 1 7.04 4.29L7.1 4.35A1.65 1.65 0 0 0 8.92 4.68H9A1.65 1.65 0 0 0 10 3.17V3A2 2 0 1 1 14 3V3.09A1.65 1.65 0 0 0 15 4.6A1.65 1.65 0 0 0 16.82 4.27L16.88 4.21A2 2 0 1 1 19.71 7.04L19.65 7.1A1.65 1.65 0 0 0 19.32 8.92V9A1.65 1.65 0 0 0 20.83 10H21A2 2 0 1 1 21 14H20.91A1.65 1.65 0 0 0 19.4 15Z" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7V12L15.5 14" />
        </svg>
      );
    case 'flame':
      return (
        <svg {...common}>
          <path d="M12 2.5C12 2.5 17.5 7 17.5 12.5A5.5 5.5 0 1 1 6.5 12.5C6.5 9.5 8.5 6.8 9.8 5.5C9.8 7.5 11.2 8.5 12 8.5C11.5 6.2 12 2.5 12 2.5Z" />
        </svg>
      );
    case 'sparkles':
      return (
        <svg {...common}>
          <path d="M12 3L13.9 8.1L19 10L13.9 11.9L12 17L10.1 11.9L5 10L10.1 8.1L12 3Z" />
          <path d="M19 3V6M20.5 4.5H17.5" />
          <path d="M5 17V20M6.5 18.5H3.5" />
        </svg>
      );
    case 'search':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20L16.2 16.2" />
        </svg>
      );
    case 'bell':
      return (
        <svg {...common}>
          <path d="M18 8A6 6 0 0 0 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" />
          <path d="M13.73 21A2 2 0 0 1 10.27 21" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...common}>
          <path d="M4 6H20" />
          <path d="M4 12H20" />
          <path d="M4 18H20" />
        </svg>
      );
    case 'close':
      return (
        <svg {...common}>
          <path d="M18 6L6 18" />
          <path d="M6 6L18 18" />
        </svg>
      );
    case 'arrow-right':
      return (
        <svg {...common}>
          <path d="M5 12H19" />
          <path d="M13 6L19 12L13 18" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <path d="M5 13L9 17L19 7" />
        </svg>
      );
    case 'rotate':
      return (
        <svg {...common}>
          <path d="M21 12A9 9 0 1 1 18.36 5.64" />
          <path d="M21 3V9H15" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...common}>
          <path d="M2 12C3.8 7.6 7.5 5 12 5C16.5 5 20.2 7.6 22 12C20.2 16.4 16.5 19 12 19C7.5 19 3.8 16.4 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'eye-off':
      return (
        <svg {...common}>
          <path d="M3 3L21 21" />
          <path d="M10.58 10.58A2 2 0 0 0 13.42 13.42" />
          <path d="M9.88 5.09A10.94 10.94 0 0 1 12 5C16.5 5 20.2 7.6 22 12C21.2 13.95 19.95 15.63 18.42 16.88" />
          <path d="M6.61 6.61C4.62 7.96 3.03 9.83 2 12C3.8 16.4 7.5 19 12 19C13.9 19 15.68 18.54 17.24 17.73" />
        </svg>
      );
    case 'profile':
    case 'user':
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 20C5.7 16.5 8.5 15 12 15C15.5 15 18.3 16.5 19.5 20" />
        </svg>
      );
    case 'logout':
      return (
        <svg {...common}>
          <path d="M9 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H9" />
          <path d="M16 17L21 12L16 7" />
          <path d="M21 12H9" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <path d="M12 3L19 6V12C19 16.5 16 19.8 12 21C8 19.8 5 16.5 5 12V6L12 3Z" />
          <path d="M9.5 12L11.2 13.7L15 9.9" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3.5 7L12 13L20.5 7" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...common}>
          <rect x="5" y="11" width="14" height="10" rx="2.5" />
          <path d="M8 11V7.5A4 4 0 0 1 16 7.5V11" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...common}>
          <path d="M12 5V19" />
          <path d="M5 12H19" />
        </svg>
      );
    case 'minus':
      return (
        <svg {...common}>
          <path d="M5 12H19" />
        </svg>
      );
    case 'rotate-left':
      return (
        <svg {...common}>
          <path d="M3 12A9 9 0 1 0 5.64 5.64" />
          <path d="M3 3V9H9" />
        </svg>
      );
    case 'info':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16V12" />
          <path d="M12 8H12.01" />
        </svg>
      );
    case 'play':
      return (
        <svg {...common}>
          <polygon points="7 5 19 12 7 19 7 5" />
        </svg>
      );
    case 'pause':
      return (
        <svg {...common}>
          <rect x="6" y="5" width="4" height="14" rx="1" />
          <rect x="14" y="5" width="4" height="14" rx="1" />
        </svg>
      );
    case 'unlock':
      return (
        <svg {...common}>
          <rect x="5" y="11" width="14" height="10" rx="2.5" />
          <path d="M8 11V7.5A4 4 0 0 1 15.6 5.5" />
        </svg>
      );
    case 'award':
      return (
        <svg {...common}>
          <circle cx="12" cy="9" r="5.5" />
          <path d="M9 14L7.5 21L12 18.5L16.5 21L15 14" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}
