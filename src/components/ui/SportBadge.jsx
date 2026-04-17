import React from 'react';
import { Activity, Mountain, Waves } from 'lucide-react';

const SPORT_CONFIG = {
  run: { label: 'Run', color: '#f97316', Icon: Activity },
  climb: { label: 'Climb', color: '#a78bfa', Icon: Mountain },
  swim: { label: 'Swim', color: '#38bdf8', Icon: Waves },
};

export function SportBadge({ type, size = 'md' }) {
  const config = SPORT_CONFIG[type] || SPORT_CONFIG.run;
  const { label, color, Icon } = config;

  const sizes = {
    sm: { fontSize: 11, padding: '2px 8px', iconSize: 10, gap: 4 },
    md: { fontSize: 12, padding: '3px 10px', iconSize: 12, gap: 5 },
    lg: { fontSize: 13, padding: '4px 12px', iconSize: 14, gap: 6 },
  };
  const s = sizes[size] || sizes.md;

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: s.gap,
      background: `${color}20`,
      color,
      border: `1px solid ${color}40`,
      borderRadius: 6,
      padding: s.padding,
      fontSize: s.fontSize,
      fontWeight: 600,
      whiteSpace: 'nowrap',
    }}>
      <Icon size={s.iconSize} />
      {label}
    </span>
  );
}

export function SportDot({ type, size = 8 }) {
  const config = SPORT_CONFIG[type] || SPORT_CONFIG.run;
  return (
    <span style={{
      display: 'inline-block',
      width: size,
      height: size,
      borderRadius: '50%',
      background: config.color,
      flexShrink: 0,
    }} />
  );
}

export function sportColor(type) {
  return SPORT_CONFIG[type]?.color || '#f1f5f9';
}
