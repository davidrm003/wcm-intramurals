import type { SportId } from '../types/league';

interface SportIconProps {
  sportId: SportId;
  className?: string;
}

export function SportIcon({ sportId, className = 'h-5 w-5' }: SportIconProps) {
  switch (sportId) {
    case 'basketball':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M2.5 12h19" />
          <path d="M12 2.5v19" />
          <path d="M5.6 5.6c2.7 2.2 4.1 4.4 4.1 6.4s-1.4 4.2-4.1 6.4" />
          <path d="M18.4 5.6c-2.7 2.2-4.1 4.4-4.1 6.4s-1.4 4.2-4.1 6.4" />
        </svg>
      );
    case 'badminton':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M14.5 14.5c1.8 1.8 1.8 4.4 0 6-1.6 1.6-4.2 1.6-6 0" />
          <path d="M14.5 14.5L19.5 6.5" />
          <path d="M8.5 14.5L3.5 6.5" />
          <path d="M11.5 13.5V4" />
          <path d="M3.5 6.5c2.5-1.8 5.2-2.5 8-2.5s5.5.7 8 2.5" />
          <path d="M6.5 11.2c3.2-1 6.8-1 10 0" />
          <circle cx="11.5" cy="17.5" r="2.6" />
        </svg>
      );
    case 'volleyball':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 2.5c-1.8 3.6-1.8 6.8 0 9.5" />
          <path d="M12 12c3.8-.3 7.1 1.2 9.2 4.2" />
          <path d="M12 12c-2.5 3.1-5.8 4.6-9.2 4.2" />
          <path d="M4.8 6.2c3.5 1.4 6.5 3.5 7.2 5.8" />
          <path d="M19.2 6.2c-2.2 2.1-4.6 4.1-7.2 5.8" />
        </svg>
      );
    case 'futsal':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <polygon points="12,7.5 16,10.4 14.5,15 9.5,15 8,10.4" />
          <path d="M12 2.5v5" />
          <path d="M21 9.5l-5 .9" />
          <path d="M17.5 19.7l-3-4.7" />
          <path d="M6.5 19.7l3-4.7" />
          <path d="M3 9.5l5 .9" />
        </svg>
      );
    case 'squash':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <ellipse cx="14.5" cy="9" rx="5" ry="6.2" transform="rotate(35 14.5 9)" />
          <path d="M10.4 13.8L4.5 20" />
          <circle cx="18.8" cy="18.2" r="2.2" />
        </svg>
      );
    case 'dodgeball':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="14.5" cy="12" r="6.8" />
          <path d="M2.5 8.5h4.2" />
          <path d="M1.8 12h3.8" />
          <path d="M3 15.5h3.8" />
          <path d="M12.2 8.8c1.4.4 2.5 1.5 2.9 2.9" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7l1.5 3.2 3.5.4-2.6 2.3.7 3.4L12 14.6l-3.1 1.7.7-3.4-2.6-2.3 3.5-.4L12 7z" />
        </svg>
      );
  }
}
