import React from 'react';

const RPES = ['😴', '😌', '🙂', '😊', '😤', '😰', '😥', '🥵', '😵', '🔥'];

export function RPESlider({ value, onChange, label = 'Perceived Effort' }) {
  const v = Number(value) || 5;
  let trackColor;
  if (v <= 4) trackColor = '#22c55e';
  else if (v <= 7) trackColor = '#eab308';
  else trackColor = '#ef4444';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <label style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>{label}</label>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: trackColor }}>
          {RPES[v - 1]} RPE {v}
        </span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        value={v}
        onChange={e => onChange(Number(e.target.value))}
        style={{ accentColor: trackColor }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b' }}>
        <span>Easy</span>
        <span>Moderate</span>
        <span>Max</span>
      </div>
    </div>
  );
}
