import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine
} from 'recharts';
import { StatCard } from '../components/ui/StatCard';
import { RPEBadge } from '../components/ui/RPEBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { SessionModal } from '../components/modals/SessionModal';
import { formatDate } from '../utils/dates';
import { gradeToNum, numToGrade, getAllGrades } from '../utils/grades';
import { groupByWeek, getLastNWeeks } from '../utils/dates';
import { format as dateFmt } from 'date-fns';

const COLOR = '#a78bfa';
const TOOLTIP_STYLE = {
  backgroundColor: '#1a1a1a',
  border: '1px solid #2e2e2e',
  borderRadius: 8,
  color: '#f1f5f9',
  fontSize: 12,
};
const CARD = {
  background: '#1a1a1a',
  border: '1px solid #2e2e2e',
  borderRadius: 12,
  padding: '24px',
};

export default function Climbing({ sessions, onEditSession, onDeleteSession }) {
  const [selectedSession, setSelectedSession] = useState(null);
  const navigate = useNavigate();

  const climbs = sessions.filter(s => s.type === 'climb');

  const allProblems = climbs.flatMap(c => c.problems || []);
  const sentProblems = allProblems.filter(p => p.sent);
  const topGradeNum = sentProblems.length > 0
    ? Math.max(...sentProblems.map(p => gradeToNum(p.grade)))
    : -1;
  const topGrade = topGradeNum >= 0 ? `V${topGradeNum}` : '–';

  // Grade progression over time
  const sortedClimbs = [...climbs].sort((a, b) => a.date.localeCompare(b.date));
  const progressionData = sortedClimbs.map(c => ({
    date: c.date,
    dateLabel: formatDate(c.date),
    gradeNum: c.top_grade_sent ? gradeToNum(c.top_grade_sent) : null,
    gradeLabel: c.top_grade_sent || '–',
  })).filter(d => d.gradeNum !== null);

  // Grade pyramid: count sent problems per grade
  const grades = getAllGrades();
  const pyramidData = grades.map(g => ({
    grade: g,
    sent: sentProblems.filter(p => p.grade === g).length,
  })).filter(d => d.sent > 0);

  // Weekly session count
  const weeks = getLastNWeeks(10);
  const weeklyGroups = groupByWeek(climbs);
  const weekMap = new Map(weeklyGroups.map(w => [dateFmt(w.weekStart, 'yyyy-MM-dd'), w]));
  const weeklyData = weeks.map(w => {
    const key = dateFmt(w, 'yyyy-MM-dd');
    const wg = weekMap.get(key);
    const count = wg ? wg.sessions.length : 0;
    const avgProblems = count > 0
      ? wg.sessions.reduce((s, c) => s + (c.problems || []).length, 0) / count
      : 0;
    return { week: dateFmt(w, 'MMM d'), sessions: count, avgProblems: parseFloat(avgProblems.toFixed(1)) };
  });

  if (climbs.length === 0) return <EmptyState sport="climb" onLog={() => navigate('/log')} />;

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>🧗 Climbing</h1>
        <p style={{ fontSize: 14, color: '#64748b' }}>Track your grade progression and session volume</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <StatCard label="Top Grade Ever" value={topGrade} color={COLOR} />
        <StatCard label="Total Sessions" value={climbs.length} />
        <StatCard label="Problems Sent" value={sentProblems.length} color={COLOR} />
        <StatCard label="Total Attempts" value={allProblems.length} />
      </div>

      {/* Grade progression */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Grade Progression</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 20 }}>Top grade sent per session over time</p>
        {progressionData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={progressionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" vertical={false} />
              <XAxis dataKey="dateLabel" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis
                domain={[0, 10]}
                tickFormatter={v => `V${v}`}
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false} tickLine={false}
                ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={(v, name, p) => [`V${v}`, 'Top Grade']}
                labelFormatter={(l) => l}
              />
              <Line
                type="monotone" dataKey="gradeNum" stroke={COLOR}
                strokeWidth={2} dot={{ fill: COLOR, r: 4 }} name="Grade"
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p style={{ color: '#64748b', textAlign: 'center', padding: '32px 0' }}>No grade data yet</p>
        )}
      </div>

      {/* Grade pyramid */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Grade Pyramid</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 20 }}>Total problems sent at each grade (all time)</p>
        {pyramidData.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={pyramidData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="grade" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#ffffff08' }} formatter={(v) => [v, 'Problems sent']} />
              <Bar dataKey="sent" fill={COLOR} radius={[0, 4, 4, 0]} name="Sent" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p style={{ color: '#64748b', textAlign: 'center', padding: '32px 0' }}>No sent problems logged</p>
        )}
      </div>

      {/* Session volume */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Session Volume</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 20 }}>Sessions per week over the last 10 weeks</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" vertical={false} />
            <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#ffffff08' }} />
            <Bar dataKey="sessions" fill={COLOR} radius={[4, 4, 0, 0]} name="Sessions" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Session table */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Session Log</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>Click any row for problem details · {climbs.length} sessions</p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #2e2e2e' }}>
                {['Date', 'Location', 'Top Grade', 'Sent/Tried', 'Duration', 'RPE', 'Notes'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...climbs].sort((a, b) => b.date.localeCompare(a.date)).map(c => {
                const sent = (c.problems || []).filter(p => p.sent).length;
                const total = (c.problems || []).length;
                return (
                  <tr key={c.id} onClick={() => setSelectedSession(c)} style={{ borderBottom: '1px solid #2e2e2e', cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#ffffff06'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>{formatDate(c.date)}</td>
                    <td style={{ padding: '10px 12px', color: '#64748b' }}>{c.location || '–'}</td>
                    <td style={{ padding: '10px 12px', color: COLOR, fontWeight: 700 }}>{c.top_grade_sent || '–'}</td>
                    <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>{sent}/{total}</td>
                    <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>{c.session_duration_min} min</td>
                    <td style={{ padding: '10px 12px' }}><RPEBadge value={c.perceived_effort} size="sm" /></td>
                    <td style={{ padding: '10px 12px', color: '#64748b', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.notes}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSession && <SessionModal session={selectedSession} onClose={() => setSelectedSession(null)} onEdit={onEditSession} onDelete={onDeleteSession} />}
    </div>
  );
}
