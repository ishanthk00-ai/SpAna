import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell, Legend
} from 'recharts';
import { StatCard } from '../components/ui/StatCard';
import { RPEBadge } from '../components/ui/RPEBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { StravaBadge } from '../components/StravaBadge';
import { SessionModal } from '../components/modals/SessionModal';
import { formatDate } from '../utils/dates';
import { formatPace, rollingAverage } from '../utils/pace';
import { groupByWeek, getLastNWeeks } from '../utils/dates';
import { format as dateFmt } from 'date-fns';

const COLOR = '#38bdf8';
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

const STROKE_COLORS = {
  freestyle: '#38bdf8',
  backstroke: '#818cf8',
  breaststroke: '#34d399',
  mixed: '#fbbf24',
};

function PaceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div style={TOOLTIP_STYLE}>
      <div style={{ fontWeight: 600 }}>{d?.dateLabel}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {formatPace(p.value)} /100m
        </div>
      ))}
      {d?.distance && <div style={{ color: '#64748b' }}>Distance: {d.distance} m</div>}
    </div>
  );
}

export default function Swimming({ sessions, onEditSession, onDeleteSession }) {
  const [selectedSession, setSelectedSession] = useState(null);
  const navigate = useNavigate();

  const swims = sessions.filter(s => s.type === 'swim');

  const totalM = swims.reduce((s, w) => s + (w.distance_m || 0), 0);
  const bestPace = swims.length > 0 ? Math.min(...swims.map(w => w.avg_pace_min_per_100m || Infinity)) : null;
  const avgRPE = swims.length > 0 ? swims.reduce((s, w) => s + (w.perceived_effort || 0), 0) / swims.length : 0;

  const targetWeeklyM = parseFloat(localStorage.getItem('apex_target_weekly_swim_m') || '0') || null;

  // Pace trend
  const sortedSwims = [...swims].sort((a, b) => a.date.localeCompare(b.date));
  const paceData = sortedSwims.map(s => ({
    date: s.date,
    dateLabel: formatDate(s.date),
    value: s.avg_pace_min_per_100m,
    distance: s.distance_m,
  }));
  const rollingData = rollingAverage(paceData);
  const combinedPaceData = paceData.map((d, i) => ({ ...d, rolling: rollingData[i]?.value }));

  // Weekly volume
  const weeks = getLastNWeeks(10);
  const weeklyGroups = groupByWeek(swims);
  const weekMap = new Map(weeklyGroups.map(w => [dateFmt(w.weekStart, 'yyyy-MM-dd'), w]));
  const weeklyMData = weeks.map(w => {
    const key = dateFmt(w, 'yyyy-MM-dd');
    const wg = weekMap.get(key);
    const m = wg ? wg.sessions.reduce((s, sw) => s + (sw.distance_m || 0), 0) : 0;
    return { week: dateFmt(w, 'MMM d'), metres: m };
  });

  // Stroke breakdown
  const strokeCounts = swims.reduce((acc, s) => {
    const stroke = s.stroke || 'freestyle';
    acc[stroke] = (acc[stroke] || 0) + 1;
    return acc;
  }, {});
  const strokeData = Object.entries(strokeCounts).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    color: STROKE_COLORS[name] || COLOR,
  }));

  if (swims.length === 0) return <EmptyState sport="swim" onLog={() => navigate('/log')} />;

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>🏊 Swimming</h1>
        <p style={{ fontSize: 14, color: '#64748b' }}>Pace tracking and volume across all swim sessions</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <StatCard label="Total Distance" value={`${(totalM / 1000).toFixed(1)} km`} color={COLOR} />
        <StatCard label="Total Sessions" value={swims.length} />
        <StatCard label="Best /100m Pace" value={bestPace ? `${formatPace(bestPace)} /100m` : '–'} color={COLOR} />
        <StatCard label="Avg RPE" value={avgRPE ? avgRPE.toFixed(1) : '–'} />
      </div>

      {/* Pace trend */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Pace Trend</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 20 }}>Lower is faster · Dashed line is 7-day rolling average</p>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={combinedPaceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" vertical={false} />
            <XAxis dataKey="dateLabel" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis reversed tickFormatter={v => formatPace(v)} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
            <Tooltip content={<PaceTooltip />} />
            <Line type="monotone" dataKey="value" stroke={COLOR} strokeWidth={1.5} dot={{ fill: COLOR, r: 3 }} name="Pace" />
            <Line type="monotone" dataKey="rolling" stroke={COLOR} strokeWidth={2.5} strokeDasharray="6 3" dot={false} name="7d avg" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Weekly volume */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Weekly Volume</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 20 }}>Metres per week · Last 10 weeks</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weeklyMData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" vertical={false} />
            <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} unit=" m" />
            {targetWeeklyM && <ReferenceLine y={targetWeeklyM} stroke={COLOR} strokeDasharray="4 4" label={{ value: 'Target', fill: COLOR, fontSize: 11 }} />}
            <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#ffffff08' }} formatter={(v) => [`${v} m`, 'Distance']} />
            <Bar dataKey="metres" fill={COLOR} radius={[4, 4, 0, 0]} name="Distance" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Stroke breakdown */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Stroke Breakdown</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 20 }}>Sessions by stroke type</p>
        {strokeData.length > 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 32, flexWrap: 'wrap' }}>
            <ResponsiveContainer width={200} height={200}>
              <PieChart>
                <Pie data={strokeData} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name">
                  {strokeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v, name) => [v, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {strokeData.map(s => (
                <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 12, height: 12, borderRadius: 3, background: s.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: '#f1f5f9', fontWeight: 500 }}>{s.name}</span>
                  <span style={{ fontSize: 13, color: '#64748b' }}>{s.value} session{s.value !== 1 ? 's' : ''}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p style={{ color: '#64748b', textAlign: 'center', padding: '32px 0' }}>No stroke data</p>
        )}
      </div>

      {/* Session table */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Session Log</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>Click any row for details · {swims.length} sessions</p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #2e2e2e' }}>
                {['Date', 'Distance', 'Pace /100m', 'Stroke', 'Duration', 'RPE', 'Notes'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...swims].sort((a, b) => b.date.localeCompare(a.date)).map(s => (
                <tr key={s.id} onClick={() => setSelectedSession(s)} style={{ borderBottom: '1px solid #2e2e2e', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#ffffff06'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {formatDate(s.date)}
                      {s.source === 'strava' && <StravaBadge />}
                    </div>
                  </td>
                  <td style={{ padding: '10px 12px', color: COLOR, fontWeight: 600 }}>{s.distance_m} m</td>
                  <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>{formatPace(s.avg_pace_min_per_100m)}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ background: `${STROKE_COLORS[s.stroke] || COLOR}20`, color: STROKE_COLORS[s.stroke] || COLOR, border: `1px solid ${STROKE_COLORS[s.stroke] || COLOR}40`, borderRadius: 6, padding: '2px 8px', fontSize: 11, fontWeight: 500, textTransform: 'capitalize' }}>
                      {s.stroke || 'freestyle'}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>{s.duration_min} min</td>
                  <td style={{ padding: '10px 12px' }}>
                    {s.perceived_effort != null
                      ? <RPEBadge value={s.perceived_effort} size="sm" />
                      : <span style={{ color: '#334155' }}>—</span>}
                  </td>
                  <td style={{ padding: '10px 12px', color: '#64748b', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSession && <SessionModal session={selectedSession} onClose={() => setSelectedSession(null)} onEdit={onEditSession} onDelete={onDeleteSession} />}
    </div>
  );
}
