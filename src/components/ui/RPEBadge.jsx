import React from 'react';

export function RPEBadge({ value, size = 'md' }) {
  const v = Number(value);
  let color, bg;
  if (v <= 4) { color = '#22c55e'; bg = '#22c55e20'; }
  else if (v <= 7) { color = '#eab308'; bg = '#eab30820'; }
  else { color = '#ef4444'; bg = '#ef444420'; }

  const sizes = {
    sm: { fontSize: 10, padding: '1px 6px' },
    md: { fontSize: 11, padding: '2px 8px' },
    lg: { fontSize: 12, padding: '3px 10px' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 3,
      background: bg,
      color,
      border: `1px solid ${color}40`,
      borderRadius: 6,
      padding: s.padding,
      fontSize: s.fontSize,
      fontWeight: 700,
      whiteSpace: 'nowrap',
    }}>
      RPE {v}
    </span>
  );
}
