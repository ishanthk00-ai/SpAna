import React from 'react';

/**
 * Small orange "S" pill badge for Strava-imported sessions.
 * Shows a tooltip on hover.
 */
export function StravaBadge({ style }) {
  return (
    <span
      title="Imported from Strava"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(252,100,22,0.15)',
        color: '#fc6416',
        border: '1px solid rgba(252,100,22,0.35)',
        borderRadius: 4,
        fontSize: 9,
        fontWeight: 800,
        padding: '1px 5px',
        letterSpacing: '0.02em',
        cursor: 'default',
        userSelect: 'none',
        lineHeight: 1.4,
        ...style,
      }}
    >
      S
    </span>
  );
}

/**
 * Strava SVG logo circle (orange).
 */
export function StravaLogo({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="12" fill="#FC4C02" />
      <path d="M10.1 16.3l-1.6-3.1H6L10.1 21l4.1-7.8h-2.5l-1.6 3.1z" fill="white" />
      <path d="M13.4 7.8L11.8 11h3.2l-1.6-3.2z" fill="rgba(255,255,255,0.6)" />
      <path d="M13.9 3l-2.1 4.1 2.1 4.1 2.1-4.1L13.9 3z" fill="white" />
    </svg>
  );
}
