import React from 'react';
import { getAllGrades } from '../../utils/grades';

export function GradeSelect({ value, onChange, style }) {
  const grades = getAllGrades();
  return (
    <select
      value={value || 'V0'}
      onChange={e => onChange(e.target.value)}
      style={{
        background: '#242424',
        border: '1px solid #2e2e2e',
        borderRadius: 8,
        color: '#f1f5f9',
        padding: '6px 10px',
        fontSize: 13,
        fontFamily: 'Inter, sans-serif',
        cursor: 'pointer',
        outline: 'none',
        ...style,
      }}
    >
      {grades.map(g => (
        <option key={g} value={g}>{g}</option>
      ))}
    </select>
  );
}
