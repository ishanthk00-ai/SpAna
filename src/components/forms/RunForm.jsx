import React, { useState, useCallback } from 'react';
import { format } from 'date-fns';
import { RPESlider } from '../ui/RPESlider';
import { formatPace, computeRunPace } from '../../utils/pace';
import { v4 as uuidv4 } from 'uuid';

const ALL_TAGS = ['easy', 'tempo', 'intervals', 'long run', 'race', 'morning', 'evening'];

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
    transition: 'border-color 0.15s',
  };
}

function Label({ children }) {
  return <label style={{ fontSize: 12, color: '#64748b', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{children}</label>;
}

function FieldError({ msg }) {
  if (!msg) return null;
  return <span style={{ fontSize: 12, color: '#ef4444' }}>{msg}</span>;
}

export function RunForm({ onSave }) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const [form, setForm] = useState({
    date: today,
    distance: '',
    durationMin: '',
    durationSec: '00',
    rpe: 6,
    tags: [],
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const totalMinutes = Number(form.durationMin || 0) + Number(form.durationSec || 0) / 60;
  const livePace = computeRunPace(Number(form.distance), totalMinutes);

  const validate = () => {
    const errs = {};
    if (!form.date) errs.date = 'Date is required';
    if (!form.distance || Number(form.distance) <= 0) errs.distance = 'Enter a valid distance';
    if (!form.durationMin || Number(form.durationMin) <= 0) errs.duration = 'Enter a valid duration';
    return errs;
  };

  const toggleTag = (tag) => {
    setForm(f => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag],
    }));
  };

  const handleSave = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    const dist = Number(form.distance);
    const dur = totalMinutes;
    onSave({
      id: uuidv4(),
      type: 'run',
      date: form.date,
      distance_km: dist,
      duration_min: parseFloat(dur.toFixed(2)),
      avg_pace_min_per_km: parseFloat((dur / dist).toFixed(2)),
      perceived_effort: form.rpe,
      tags: form.tags,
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
          onBlur={() => { if (!form.date) setErrors(e => ({ ...e, date: 'Date required' })); }}
          style={inputStyle(errors.date)}
        />
        <FieldError msg={errors.date} />
      </div>

      {/* Distance */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Label>Distance (km)</Label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={() => setForm(f => ({ ...f, distance: Math.max(0, Number(f.distance) - 0.5).toFixed(1) }))}
            style={{ background: '#242424', border: '1px solid #2e2e2e', borderRadius: 8, padding: '10px 14px', color: '#f1f5f9', cursor: 'pointer', fontSize: 16 }}>–</button>
          <input type="number" step="0.1" min="0" value={form.distance}
            onChange={e => { setForm(f => ({ ...f, distance: e.target.value })); setErrors(e2 => ({ ...e2, distance: '' })); }}
            onBlur={() => { if (!form.distance || Number(form.distance) <= 0) setErrors(e => ({ ...e, distance: 'Required' })); }}
            placeholder="6.2"
            style={{ ...inputStyle(errors.distance), textAlign: 'center', flex: 1 }}
          />
          <button onClick={() => setForm(f => ({ ...f, distance: (Number(f.distance) + 0.5).toFixed(1) }))}
            style={{ background: '#242424', border: '1px solid #2e2e2e', borderRadius: 8, padding: '10px 14px', color: '#f1f5f9', cursor: 'pointer', fontSize: 16 }}>+</button>
        </div>
        <FieldError msg={errors.distance} />
      </div>

      {/* Duration */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Label>Duration</Label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <input type="number" min="0" value={form.durationMin}
              onChange={e => { setForm(f => ({ ...f, durationMin: e.target.value })); setErrors(e2 => ({ ...e2, duration: '' })); }}
              placeholder="32"
              style={inputStyle(errors.duration)}
            />
            <span style={{ fontSize: 11, color: '#64748b', textAlign: 'center' }}>min</span>
          </div>
          <span style={{ color: '#64748b', fontSize: 18 }}>:</span>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <input type="number" min="0" max="59" value={form.durationSec}
              onChange={e => setForm(f => ({ ...f, durationSec: e.target.value }))}
              placeholder="00"
              style={inputStyle()}
            />
            <span style={{ fontSize: 11, color: '#64748b', textAlign: 'center' }}>sec</span>
          </div>
        </div>
        <FieldError msg={errors.duration} />
        {livePace && (
          <div style={{ background: '#f9731615', border: '1px solid #f9731640', borderRadius: 8, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: '#64748b' }}>Live pace:</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#f97316' }}>{formatPace(livePace)} /km</span>
          </div>
        )}
      </div>

      {/* RPE */}
      <RPESlider value={form.rpe} onChange={v => setForm(f => ({ ...f, rpe: v }))} />

      {/* Tags */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Label>Tags</Label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ALL_TAGS.map(tag => {
            const active = form.tags.includes(tag);
            return (
              <button key={tag} onClick={() => toggleTag(tag)} style={{
                padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                background: active ? '#f9731620' : '#242424',
                color: active ? '#f97316' : '#64748b',
                border: active ? '1px solid #f9731650' : '1px solid #2e2e2e',
                transition: 'all 0.15s',
              }}>{tag}</button>
            );
          })}
        </div>
      </div>

      {/* Notes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Label>Notes</Label>
        <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          placeholder="How did it feel?"
          rows={3}
          style={{ ...inputStyle(), resize: 'vertical', lineHeight: 1.5 }}
        />
      </div>

      <button onClick={handleSave} style={{
        background: '#f97316', color: '#0f0f0f', border: 'none', borderRadius: 8,
        padding: '13px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer',
        fontFamily: 'Inter, sans-serif', marginTop: 4,
      }}>
        Save Run
      </button>
    </div>
  );
}
