import React from 'react';
import { Activity, Mountain, Waves } from 'lucide-react';

const SPORT_CONFIG = {
  run: { label: 'Running', color: '#f97316', Icon: Activity, bg: '#f9731610' },
  climb: { label: 'Climbing', color: '#a78bfa', Icon: Mountain, bg: '#a78bfa10' },
  swim: { label: 'Swimming', color: '#38bdf8', Icon: Waves, bg: '#38bdf810' },
};

const msgs = {
  run: "No runs logged yet. Lace up and track your first run!",
  climb: "No climbs logged yet. Head to the wall and log your session!",
  swim: "No swims logged yet. Hit the pool and start tracking!",
};

export function EmptyState({ sport, onLog }) {
  const config = SPORT_CONFIG[sport] || SPORT_CONFIG.run;
  const { label, color, Icon, bg } = config;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '64px 32px',
      textAlign: 'center',
      gap: 16,
    }}>
      <div style={{
        width: 72,
        height: 72,
        borderRadius: '50%',
        background: bg,
        border: `1px solid ${color}30`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Icon size={32} color={color} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: '#f1f5f9' }}>No sessions yet</h3>
        <p style={{ fontSize: 14, color: '#64748b', maxWidth: 280 }}>{msgs[sport]}</p>
      </div>
      {onLog && (
        <button
          onClick={onLog}
          style={{
            background: color,
            color: '#0f0f0f',
            border: 'none',
            borderRadius: 8,
            padding: '10px 20px',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          Log a Session
        </button>
      )}
    </div>
  );
}
