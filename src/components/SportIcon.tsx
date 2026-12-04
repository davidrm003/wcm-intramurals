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
          <path d="M18.4 5.6c-2.7 2.2-4.1 4.4-4.1 6.4s1.4 4.2 4.1 6.4" />
        </svg>
      );
    case 'soccer':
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
    case 'flag-football':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M19.5 4.5c-5-1.2-10.5.7-13.7 3.9S.7 17.1 4.5 19.5c5 1.2 10.5-.7 13.7-3.9s5.1-8.7 1.3-11.1Z" />
          <path d="M9.5 14.5l5-5" />
          <path d="M10.5 11.5l2 2" />
          <path d="M12.5 9.5l2 2" />
          <path d="M8.5 13.5l2 2" />
        </svg>
      );
    case 'pickleball':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="6" y="3" width="10" height="12.5" rx="4.5" transform="rotate(28 11 9.25)" />
          <path d="M7.7 15.6l-3.2 5.2" />
          <circle cx="18.5" cy="18" r="2.7" />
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
