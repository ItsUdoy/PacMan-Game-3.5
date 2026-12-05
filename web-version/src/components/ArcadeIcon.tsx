import React from 'react';

export type ArcadeIconType = 'none' | 'play' | 'gamepad' | 'users' | 'power' | 'trophy';

interface ArcadeIconProps {
  type: ArcadeIconType;
  size?: number;
  className?: string;
}

export const ArcadeIcon: React.FC<ArcadeIconProps> = ({ type, size = 16, className }) => {
  switch (type) {
    case 'play':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
          <polygon points="3,2 14,8 3,14" />
        </svg>
      );
    case 'gamepad':
      return (
        <svg width={size * 1.2} height={size} viewBox="0 0 24 18" fill="none" className={className} aria-hidden="true">
          <rect x="1" y="3" width="22" height="12" rx="6" fill="currentColor" />
          <rect x="4.5" y="8" width="5.5" height="1.8" fill="#280C4B" />
          <rect x="6.4" y="6.1" width="1.8" height="5.5" fill="#280C4B" />
          <circle cx="15.5" cy="7.8" r="1.5" fill="#280C4B" />
          <circle cx="18.6" cy="9.8" r="1.5" fill="#280C4B" />
        </svg>
      );
    case 'users':
      return (
        <svg width={size} height={size} viewBox="0 0 20 18" fill="currentColor" className={className} aria-hidden="true">
          <circle cx="6.5" cy="5.5" r="3.2" />
          <circle cx="13.5" cy="5.5" r="3.2" />
          <path d="M1.5 16c0-2.8 2.2-4.8 5-4.8s5 2 5 4.8H1.5z" />
          <path d="M8.5 16c0-2.8 2.2-4.8 5-4.8s5 2 5 4.8h-10z" />
        </svg>
      );
    case 'power':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
          <line x1="12" y1="2" x2="12" y2="12" />
        </svg>
      );
    case 'trophy':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
          <rect x="4" y="2" width="8" height="2" />
          <rect x="3" y="4" width="10" height="2" />
          <rect x="4" y="6" width="8" height="2" />
          <rect x="6" y="8" width="4" height="3" />
          <rect x="4" y="11" width="8" height="2" />
          <rect x="3" y="13" width="10" height="2" />
          <rect x="1" y="4" width="2" height="3" />
          <rect x="13" y="4" width="2" height="3" />
        </svg>
      );
    default:
      return null;
  }
};

export const SpeakerIcon: React.FC<{ muted: boolean }> = ({ muted }) => (
  <svg width="24" height="20" viewBox="0 0 24 20" fill="none" aria-hidden="true">
    <rect x="2" y="6.5" width="5" height="7" fill="currentColor" />
    <polygon points="7,6.5 13,2 13,18 7,13.5" fill="currentColor" />
    {muted ? (
      <>
        <line x1="16" y1="6" x2="22" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="22" y1="6" x2="16" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </>
    ) : (
      <>
        <path d="M16 6.5a5 5 0 0 1 0 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M18.8 3.8a8.8 8.8 0 0 1 0 12.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </>
    )}
  </svg>
);

export const HeartIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
      fill="#EF4444"
      stroke="#7F1D1D"
      strokeWidth="1.2"
    />
  </svg>
);
