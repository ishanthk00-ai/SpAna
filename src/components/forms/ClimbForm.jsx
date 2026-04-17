import React, { useState } from 'react';
import { format } from 'date-fns';
import { Plus, Trash2 } from 'lucide-react';
import { RPESlider } from '../ui/RPESlider';
import { GradeSelect } from '../ui/GradeSelect';
import { computeTopGrade } from '../../utils/grades';
import { v4 as uuidv4 } from 'uuid';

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

export function ClimbForm({ onSave }) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const [form, setForm] = useState({
    date: today,
    location: '',
    duration: '',
    rpe: 7,
    notes: '',
  });
  const [problems, setProblems] = useState([
    { id: uuidv4(), grade: 'V2', attempts: 3, sent: true },
  ]);
  const [errors, setErrors] = useState({});

  const addProblem = () => {
    setProblems(prev => [...prev, { id: uuidv4(), grade: 'V1', attempts: 1, sent: false }]);
  };

  const updateProblem = (id, key, val) => {
    setProblems(prev => prev.map(p => p.id === id ? { ...p, [key]: val } : p));
  };

  const removeProblem = (id) => {
    setProblems(prev => prev.filter(p => p.id !== id));
  };

  const validate = () => {
    const errs = {};
    if (!form.date) errs.date = 'Date required';
    if (!form.duration || Number(form.duration) <= 0) errs.duration = 'Enter session duration';
    if (problems.length === 0) errs.problems = 'Add at least one problem';
    return errs;
  };

  const handleSave = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    const topGrade = computeTopGrade(problems);
    onSave({
      id: uuidv4(),
      type: 'climb',
      date: form.date,
      location: form.location || 'Unknown',
      problems: problems.map(({ id, ...rest }) => rest),
      top_grade_sent: topGrade,
      session_duration_min: Number(form.duration),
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

      {/* Location */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Label>Location</Label>
        <input type="text" value={form.location}
          onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
          placeholder="Sourland Mountain, Local Gym..."
          style={inputStyle()}
        />
      </div>

      {/* Duration */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Label>Session Duration (minutes)</Label>
        <input type="number" min="0" value={form.duration}
          onChange={e => { setForm(f => ({ ...f, duration: e.target.value })); setErrors(e2 => ({ ...e2, duration: '' })); }}
          placeholder="90"
          style={inputStyle(errors.duration)}
        />
        <FieldError msg={errors.duration} />
      </div>

      {/* Problems */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Label>Problems</Label>
          <button onClick={addProblem} style={{
            display: 'flex', alignItems: 'center', gap: 5,
            background: '#a78bfa20', color: '#a78bfa', border: '1px solid #a78bfa40',
            borderRadius: 7, padding: '5px 12px', fontSize: 12, fontWeight: 600,
            cursor: 'pointer', fontFamily: 'Inter, sans-serif',
          }}>
            <Plus size={13} /> Add Problem
          </button>
        </div>
        <FieldError msg={errors.problems} />
        {problems.map(p => (
          <div key={p.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: '#0f0f0f', border: '1px solid #2e2e2e',
            borderRadius: 10, padding: '10px 14px',
          }}>
            <GradeSelect value={p.grade} onChange={v => updateProblem(p.id, 'grade', v)} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
              <span style={{ fontSize: 12, color: '#64748b' }}>Attempts:</span>
              <button onClick={() => updateProblem(p.id, 'attempts', Math.max(1, p.attempts - 1))}
                style={{ background: '#242424', border: '1px solid #2e2e2e', borderRadius: 5, padding: '2px 8px', color: '#f1f5f9', cursor: 'pointer' }}>–</button>
              <span style={{ minWidth: 24, textAlign: 'center', fontSize: 14, fontWeight: 600, color: '#f1f5f9' }}>{p.attempts}</span>
              <button onClick={() => updateProblem(p.id, 'attempts', p.attempts + 1)}
                style={{ background: '#242424', border: '1px solid #2e2e2e', borderRadius: 5, padding: '2px 8px', color: '#f1f5f9', cursor: 'pointer' }}>+</button>
            </div>
            <button onClick={() => updateProblem(p.id, 'sent', !p.sent)} style={{
              background: p.sent ? '#22c55e20' : '#242424',
              color: p.sent ? '#22c55e' : '#64748b',
              border: p.sent ? '1px solid #22c55e50' : '1px solid #2e2e2e',
              borderRadius: 6, padding: '5px 10px', fontSize: 12, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }}>
              {p.sent ? 'Sent ✓' : 'Project'}
            </button>
            <button onClick={() => removeProblem(p.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: 4 }}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* RPE */}
      <RPESlider value={form.rpe} onChange={v => setForm(f => ({ ...f, rpe: v }))} />

      {/* Notes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Label>Notes</Label>
        <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          placeholder="Projects, breakthroughs, technique notes..."
          rows={3}
          style={{ ...inputStyle(), resize: 'vertical', lineHeight: 1.5 }}
        />
      </div>

      <button onClick={handleSave} style={{
        background: '#a78bfa', color: '#0f0f0f', border: 'none', borderRadius: 8,
        padding: '13px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer',
        fontFamily: 'Inter, sans-serif',
      }}>
        Save Climb
      </button>
    </div>
  );
}
