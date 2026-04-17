import React, { useState } from 'react';
import { Activity, Mountain, Waves, ChevronLeft } from 'lucide-react';
import { RunForm } from '../components/forms/RunForm';
import { ClimbForm } from '../components/forms/ClimbForm';
import { SwimForm } from '../components/forms/SwimForm';

const SPORTS = [
  {
    key: 'run', label: 'Run', Icon: Activity, color: '#f97316',
    desc: 'Track distance, pace, and effort for your runs',
  },
  {
    key: 'climb', label: 'Climb', Icon: Mountain, color: '#a78bfa',
    desc: 'Log problems, grades, and session details',
  },
  {
    key: 'swim', label: 'Swim', Icon: Waves, color: '#38bdf8',
    desc: 'Record distance, pace, stroke, and feel',
  },
];

export default function LogSession({ onSave }) {
  const [selectedSport, setSelectedSport] = useState(null);

  if (!selectedSport) {
    return (
      <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>Log Session</h1>
          <p style={{ fontSize: 14, color: '#64748b' }}>Choose a sport to get started</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 500 }}>
          {SPORTS.map(({ key, label, Icon, color, desc }) => (
            <button
              key={key}
              onClick={() => setSelectedSport(key)}
              style={{
                background: '#1a1a1a',
                border: `1px solid #2e2e2e`,
                borderRadius: 16,
                padding: '24px 28px',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'border-color 0.15s, background 0.15s',
                fontFamily: 'Inter, sans-serif',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = color;
                e.currentTarget.style.background = `${color}08`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#2e2e2e';
                e.currentTarget.style.background = '#1a1a1a';
              }}
            >
              <div style={{
                width: 56, height: 56, borderRadius: 14,
                background: `${color}20`, border: `1px solid ${color}40`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={26} color={color} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <span style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9' }}>{label}</span>
                <span style={{ fontSize: 13, color: '#64748b' }}>{desc}</span>
              </div>
              <div style={{ marginLeft: 'auto', color: '#64748b' }}>→</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const sport = SPORTS.find(s => s.key === selectedSport);

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={() => setSelectedSport(null)}
          style={{
            background: '#242424', border: '1px solid #2e2e2e', borderRadius: 8,
            padding: '8px 14px', color: '#64748b', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontFamily: 'Inter, sans-serif',
          }}
        >
          <ChevronLeft size={14} /> Back
        </button>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9' }}>
            <span style={{ color: sport.color }}>Log {sport.label}</span>
          </h1>
        </div>
      </div>
      <div style={{
        background: '#1a1a1a', border: '1px solid #2e2e2e',
        borderRadius: 16, padding: '28px 32px', maxWidth: 560,
      }}>
        {selectedSport === 'run'   && <RunForm   onSave={data => { onSave({ ...data, source: 'manual' }); setSelectedSport(null); }} />}
        {selectedSport === 'climb' && <ClimbForm onSave={data => { onSave({ ...data, source: 'manual' }); setSelectedSport(null); }} />}
        {selectedSport === 'swim'  && <SwimForm  onSave={data => { onSave({ ...data, source: 'manual' }); setSelectedSport(null); }} />}
      </div>
    </div>
  );
}
