import React, { useState } from 'react';
import { format } from 'date-fns';
import { RPESlider } from '../ui/RPESlider';
import { formatPace, computeSwimPace } from '../../utils/pace';
import { v4 as uuidv4 } from 'uuid';

const STROKES = ['freestyle', 'backstroke', 'breaststroke', 'mixed'];

function inputStyle(error) {
  return {
    background: '#242424',
    border: `1px solid ${error ? '#ef4444' : '#2e2e2e'}`,
    borderRadius: 8,
    color: '#f1f5f9',
    padding: '10px 14px',
    fontSize: 14,
    fontFamily: 'Inter, sans-serif',
    outline: 'none',
    width: '100%',
  };
}

function Label({ children }) {
  return <label style={{ fontSize: 12, color: '#64748b', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{children}</label>;
}

function FieldError({ msg }) {
  if (!msg) return null;
  return <span style={{ fontSize: 12, color: '#ef4444' }}>{msg}</span>;
}

export function SwimForm({ onSave }) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const [form, setForm] = useState({
    date: today,
    distance: '',
    duration: '',
    stroke: 'freestyle',
    rpe: 6,
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const livePace = computeSwimPace(Number(form.distance), Number(form.duration));

  const validate = () => {
    const errs = {};
    if (!form.date) errs.date = 'Date required';
    if (!form.distance || Number(form.distance) <= 0) errs.distance = 'Enter a valid distance';
    if (!form.duration || Number(form.duration) <= 0) errs.duration = 'Enter a valid duration';
    return errs;
  };

  const handleSave = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    const dist = Number(form.distance);
    const dur = Number(form.duration);
    onSave({
      id: uuidv4(),
      type: 'swim',
      date: form.date,
      distance_m: dist,
      duration_min: dur,
      avg_pace_min_per_100m: parseFloat(((dur / dist) * 100).toFixed(2)),
      stroke: form.stroke,
      perceived_effort: form.rpe,
      notes: form.notes,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Date */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Label>Date</Label>
        <input type="date" value={form.date} max={today}
          onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
          style={inputStyle(errors.date)}
        />
        <FieldError msg={errors.date} />
      </div>

      {/* Distance */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Label>Distance (metres)</Label>
        <input type="number" min="0" step="50" value={form.distance}
          onChange={e => { setForm(f => ({ ...f, distance: e.target.value })); setErrors(e2 => ({ ...e2, distance: '' })); }}
          onBlur={() => { if (!form.distance || Number(form.distance) <= 0) setErrors(e => ({ ...e, distance: 'Required' })); }}
          placeholder="1500"
          style={inputStyle(errors.distance)}
        />
        <FieldError msg={errors.distance} />
      </div>

      {/* Duration */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Label>Duration (minutes)</Label>
        <input type="number" min="0" step="1" value={form.duration}
          onChange={e => { setForm(f => ({ ...f, duration: e.target.value })); setErrors(e2 => ({ ...e2, duration: '' })); }}
          onBlur={() => { if (!form.duration || Number(form.duration) <= 0) setErrors(e => ({ ...e, duration: 'Required' })); }}
          placeholder="38"
          style={inputStyle(errors.duration)}
        />
        <FieldError msg={errors.duration} />
        {livePace && (
          <div style={{ background: '#38bdf815', border: '1px solid #38bdf840', borderRadius: 8, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: '#64748b' }}>Live pace:</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#38bdf8' }}>{formatPace(livePace)} /100m</span>
          </div>
        )}
      </div>

      {/* Stroke segmented control */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Label>Stroke</Label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {STROKES.map(stroke => {
            const active = form.stroke === stroke;
            return (
              <button key={stroke} onClick={() => setForm(f => ({ ...f, stroke }))} style={{
                padding: '7px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                background: active ? '#38bdf820' : '#242424',
                color: active ? '#38bdf8' : '#64748b',
                border: active ? '1px solid #38bdf850' : '1px solid #2e2e2e',
                textTransform: 'capitalize',
                transition: 'all 0.15s',
              }}>
                {stroke}
              </button>
            );
          })}
        </div>
      </div>

      {/* RPE */}
      <RPESlider value={form.rpe} onChange={v => setForm(f => ({ ...f, rpe: v }))} />

      {/* Notes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Label>Notes</Label>
        <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          placeholder="Drills, sets, how you felt..."
          rows={3}
          style={{ ...inputStyle(), resize: 'vertical', lineHeight: 1.5 }}
        />
      </div>

      <button onClick={handleSave} style={{
        background: '#38bdf8', color: '#0f0f0f', border: 'none', borderRadius: 8,
        padding: '13px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer',
        fontFamily: 'Inter, sans-serif',
      }}>
        Save Swim
      </button>
    </div>
  );
}
