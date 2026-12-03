import { useId } from 'react';

interface CowrieShellProps {
  isOpen: boolean;
  tossing?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export function CowrieShell({ isOpen, tossing = false, size = 'md' }: CowrieShellProps) {
  const uid = useId().replace(/:/g, '');
  const sizeClass =
    size === 'xs'
      ? 'w-4 h-6 sm:w-5 sm:h-7'
      : size === 'sm'
        ? 'w-7 h-10'
        : size === 'lg'
          ? 'w-11 h-14'
          : 'w-9 h-12';

  return (
    <div className={`${sizeClass} shrink-0 ${tossing ? 'tossing-shell' : 'transition-transform duration-200'}`}>
      {isOpen ? (
        <svg viewBox="0 0 50 68" className="w-full h-full drop-shadow-md" aria-label="Open cowrie shell">
          <defs>
            <radialGradient id={`openG-${uid}`} cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fffef6" />
              <stop offset="60%" stopColor="#faedd0" />
              <stop offset="100%" stopColor="#dcb57a" />
            </radialGradient>
          </defs>
          <ellipse cx="25" cy="34" rx="20" ry="30" fill={`url(#openG-${uid})`} stroke="#783e16" strokeWidth="2.2" />
          <path d="M 25 10 C 17 20, 16 48, 25 58 C 34 48, 33 20, 25 10 Z" fill="#693710" />
          <path d="M 25 14 Q 22 34 25 54 Q 28 34 25 14 Z" fill="#240f02" />
          <line x1="20" y1="22" x2="23" y2="22" stroke="#fff9eb" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="27" y1="22" x2="30" y2="22" stroke="#fff9eb" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="19" y1="30" x2="23" y2="30" stroke="#fff9eb" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="27" y1="30" x2="31" y2="30" stroke="#fff9eb" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="19" y1="38" x2="23" y2="38" stroke="#fff9eb" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="27" y1="38" x2="31" y2="38" stroke="#fff9eb" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="20" y1="46" x2="23" y2="46" stroke="#fff9eb" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="27" y1="46" x2="30" y2="46" stroke="#fff9eb" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 50 68" className="w-full h-full drop-shadow-md" aria-label="Closed cowrie shell">
          <defs>
            <radialGradient id={`closeG-${uid}`} cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#fdf4df" />
              <stop offset="85%" stopColor="#d4aa71" />
              <stop offset="100%" stopColor="#8c612c" />
            </radialGradient>
          </defs>
          <ellipse cx="25" cy="34" rx="20" ry="30" fill={`url(#closeG-${uid})`} stroke="#744417" strokeWidth="2.2" />
          <ellipse
            cx="25"
            cy="33"
            rx="12"
            ry="20"
            fill="none"
            stroke="#aa7941"
            strokeWidth="2"
            strokeDasharray="3,4"
            opacity="0.55"
          />
          <ellipse cx="20" cy="24" rx="7" ry="13" fill="#ffffff" opacity="0.45" transform="rotate(-15 20 24)" />
        </svg>
      )}
    </div>
  );
}
