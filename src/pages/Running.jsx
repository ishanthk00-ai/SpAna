import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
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

const COLOR = '#f97316';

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

function PaceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div style={TOOLTIP_STYLE}>
      <div style={{ fontWeight: 600 }}>{d?.dateLabel}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {formatPace(p.value)} /km
        </div>
      ))}
      {d?.distance && <div style={{ color: '#64748b' }}>Distance: {d.distance} km</div>}
    </div>
  );
}

function formatPaceAxis(val) { return formatPace(val); }

export default function Running({ sessions, onEditSession, onDeleteSession }) {
  const [selectedSession, setSelectedSession] = useState(null);
  const [filterTag, setFilterTag]   = useState(null);
  const [sortKey, setSortKey]       = useState('date');
  const [sortDir, setSortDir]       = useState('desc');
  const navigate = useNavigate();

  const runs = sessions.filter(s => s.type === 'run');

  const targetPace     = parseFloat(localStorage.getItem('apex_target_run_pace') || '0') || null;
  const targetWeeklyKm = parseFloat(localStorage.getItem('apex_target_weekly_km') || '0') || null;

  const totalKm = runs.reduce((s, r) => s + (r.distance_km || 0), 0);
  const bestPace = runs.length > 0 ? Math.min(...runs.map(r => r.avg_pace_min_per_km || Infinity)) : null;
  const avgRPE   = runs.length > 0 ? runs.reduce((s, r) => s + (r.perceived_effort || 0), 0) / runs.length : 0;

  const sortedRuns = [...runs].sort((a, b) => a.date.localeCompare(b.date));
  const paceData = sortedRuns.map(r => ({
    date: r.date, dateLabel: formatDate(r.date),
    value: r.avg_pace_min_per_km, distance: r.distance_km?.toFixed(1),
  }));
  const rollingData = rollingAverage(paceData);
  const combinedPaceData = paceData.map((d, i) => ({ ...d, rolling: rollingData[i]?.value }));

  const weeks = getLastNWeeks(10);
  const weeklyGroups = groupByWeek(runs);
  const weekMap = new Map(weeklyGroups.map(w => [dateFmt(w.weekStart, 'yyyy-MM-dd'), w]));
  const weeklyKmData = weeks.map(w => {
    const key = dateFmt(w, 'yyyy-MM-dd');
    const wg = weekMap.get(key);
    const km = wg ? wg.sessions.reduce((s, r) => s + (r.distance_km || 0), 0) : 0;
    return { week: dateFmt(w, 'MMM d'), km: parseFloat(km.toFixed(1)) };
  });

  const rpeDistribution = Array.from({ length: 10 }, (_, i) => ({
    rpe: i + 1,
    count: runs.filter(r => r.perceived_effort === i + 1).length,
  }));

  const allTags = [...new Set(runs.flatMap(r => r.tags || []))];
  const filteredRuns = filterTag ? runs.filter(r => (r.tags || []).includes(filterTag)) : runs;
  const sortedTableRuns = [...filteredRuns].sort((a, b) => {
    let av = a[sortKey], bv = b[sortKey];
    if (typeof av === 'string') return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    return sortDir === 'asc' ? av - bv : bv - av;
  });

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  if (runs.length === 0) {
    return <EmptyState sport="run" onLog={() => navigate('/log')} />;
  }

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>🏃 Running</h1>
        <p style={{ fontSize: 14, color: '#64748b' }}>All your running sessions and progress</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <StatCard label="Total Distance" value={`${totalKm.toFixed(1)} km`} color={COLOR} />
        <StatCard label="Total Sessions" value={runs.length} />
        <StatCard label="Best Pace"      value={bestPace ? `${formatPace(bestPace)} /km` : '–'} color={COLOR} />
        <StatCard label="Avg RPE"        value={avgRPE ? avgRPE.toFixed(1) : '–'} />
      </div>

      {/* Pace trend */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Pace Trend</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 20 }}>Lower is faster · Orange dots are raw sessions, dashed line is 7-day rolling avg</p>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={combinedPaceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" vertical={false} />
            <XAxis dataKey="dateLabel" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis reversed tickFormatter={formatPaceAxis} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
            {targetPace && <ReferenceLine y={targetPace} stroke="#f97316" strokeDasharray="4 4" label={{ value: 'Target', fill: '#f97316', fontSize: 11 }} />}
            <Tooltip content={<PaceTooltip />} />
            <Line type="monotone" dataKey="value"   stroke={COLOR} strokeWidth={1.5} dot={{ fill: COLOR, r: 3 }} name="Pace" />
            <Line type="monotone" dataKey="rolling" stroke={COLOR} strokeWidth={2.5} strokeDasharray="6 3" dot={false} name="7d avg" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Weekly distance */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Weekly Distance</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 20 }}>Kilometres per week · Last 10 weeks</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weeklyKmData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" vertical={false} />
            <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} unit=" km" />
            {targetWeeklyKm && <ReferenceLine y={targetWeeklyKm} stroke="#f97316" strokeDasharray="4 4" label={{ value: 'Target', fill: '#f97316', fontSize: 11 }} />}
            <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#ffffff08' }} formatter={v => [`${v} km`, 'Distance']} />
            <Bar dataKey="km" fill={COLOR} radius={[4, 4, 0, 0]} name="Distance" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* RPE distribution */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>RPE Distribution</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 20 }}>Training intensity across all sessions</p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={rpeDistribution}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" vertical={false} />
            <XAxis dataKey="rpe" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#ffffff08' }} formatter={v => [v, 'Sessions']} />
            <Bar dataKey="count" fill={COLOR} radius={[4, 4, 0, 0]} name="Sessions" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Session table */}
      <div style={CARD}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Session Log</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>
          Click any row for details · {filteredRuns.length} sessions
          {filteredRuns.some(r => r.source === 'strava') && (
            <span style={{ marginLeft: 8 }}>· <StravaBadge style={{ verticalAlign: 'middle' }} /> = imported from Strava</span>
          )}
        </p>

        {allTags.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
            <button onClick={() => setFilterTag(null)} style={{
              padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              background: !filterTag ? '#f9731620' : '#242424',
              color: !filterTag ? '#f97316' : '#64748b',
              border: !filterTag ? '1px solid #f9731650' : '1px solid #2e2e2e',
            }}>All</button>
            {allTags.map(tag => (
              <button key={tag} onClick={() => setFilterTag(filterTag === tag ? null : tag)} style={{
                padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                background: filterTag === tag ? '#f9731620' : '#242424',
                color: filterTag === tag ? '#f97316' : '#64748b',
                border: filterTag === tag ? '1px solid #f9731650' : '1px solid #2e2e2e',
              }}>{tag}</button>
            ))}
          </div>
        )}

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #2e2e2e' }}>
                {[['date', 'Date'], ['distance_km', 'Distance'], ['avg_pace_min_per_km', 'Pace'], ['duration_min', 'Duration'], ['perceived_effort', 'RPE']].map(([key, label]) => (
                  <th key={key} onClick={() => toggleSort(key)} style={{
                    textAlign: 'left', padding: '8px 12px', color: '#64748b',
                    fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em',
                    cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none',
                  }}>
                    {label} {sortKey === key ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </th>
                ))}
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Tags</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Notes</th>
              </tr>
            </thead>
            <tbody>
              {sortedTableRuns.map(r => (
                <tr key={r.id}
                  onClick={() => setSelectedSession(r)}
                  style={{ borderBottom: '1px solid #2e2e2e', cursor: 'pointer', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#ffffff06'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {formatDate(r.date)}
                      {r.source === 'strava' && <StravaBadge />}
                    </div>
                  </td>
                  <td style={{ padding: '10px 12px', color: COLOR, fontWeight: 600 }}>{r.distance_km?.toFixed(1)} km</td>
                  <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>{formatPace(r.avg_pace_min_per_km)} /km</td>
                  <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>{r.duration_min?.toFixed(0)} min</td>
                  <td style={{ padding: '10px 12px' }}>
                    {r.perceived_effort != null
                      ? <RPEBadge value={r.perceived_effort} size="sm" />
                      : <span style={{ color: '#334155' }}>—</span>}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {(r.tags || []).filter(t => t !== 'strava').map(t => (
                        <span key={t} style={{ background: '#f9731615', color: '#f97316', border: '1px solid #f9731630', borderRadius: 4, padding: '1px 6px', fontSize: 10 }}>{t}</span>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#64748b', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSession && (
        <SessionModal
          session={selectedSession}
          onClose={() => setSelectedSession(null)}
          onEdit={onEditSession}
          onDelete={onDeleteSession}
        />
      )}
    </div>
  );
}
