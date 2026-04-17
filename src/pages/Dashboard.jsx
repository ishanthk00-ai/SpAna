import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format as dateFmt, startOfWeek } from 'date-fns';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';
import { StatCard } from '../components/ui/StatCard';
import { SportBadge, SportDot } from '../components/ui/SportBadge';
import { RPEBadge } from '../components/ui/RPEBadge';
import { StravaBadge } from '../components/StravaBadge';
import { SessionModal } from '../components/modals/SessionModal';
import { formatDate, getLastNWeeks, groupByWeek } from '../utils/dates';
import { formatPace } from '../utils/pace';
import { useStats } from '../hooks/useStats';

const CARD_STYLE = {
  background: '#1a1a1a',
  border: '1px solid #2e2e2e',
  borderRadius: 12,
  padding: '20px 24px',
};

const TOOLTIP_STYLE = {
  backgroundColor: '#1a1a1a',
  border: '1px solid #2e2e2e',
  borderRadius: 8,
  color: '#f1f5f9',
  fontSize: 12,
};

function SportMiniCard({ type, color, lastSession, metric, sparkData }) {
  return (
    <div style={{ ...CARD_STYLE, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <SportBadge type={type} size="md" />
        <span style={{ fontSize: 11, color: '#64748b' }}>
          {lastSession ? formatDate(lastSession.date) : 'No sessions'}
        </span>
      </div>
      {lastSession ? (
        <div style={{ fontSize: 20, fontWeight: 700, color }}>{metric}</div>
      ) : (
        <div style={{ fontSize: 14, color: '#64748b' }}>No sessions yet</div>
      )}
      {sparkData?.length > 1 && (
        <ResponsiveContainer width="100%" height={50}>
          <LineChart data={sparkData}>
            <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

function SessionRow({ session, onClick }) {
  let metric = '';
  if (session.type === 'run') {
    metric = `${session.distance_km?.toFixed(1)} km · ${formatPace(session.avg_pace_min_per_km)} /km`;
  } else if (session.type === 'climb') {
    metric = `${session.top_grade_sent || '–'} top · ${(session.problems || []).filter(p => p.sent).length} sent`;
  } else if (session.type === 'swim') {
    metric = `${session.distance_m} m · ${formatPace(session.avg_pace_min_per_100m)} /100m`;
  }

  return (
    <div onClick={() => onClick(session)} style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0',
      borderBottom: '1px solid #2e2e2e', cursor: 'pointer',
      transition: 'background 0.15s',
    }}
      onMouseEnter={e => e.currentTarget.style.background = '#ffffff08'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <SportDot type={session.type} size={9} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 70 }}>
        <span style={{ fontSize: 13, color: '#64748b' }}>{formatDate(session.date)}</span>
        {session.source === 'strava' && <StravaBadge />}
      </div>
      <span style={{ fontSize: 13, color: '#f1f5f9', flex: 1 }}>{metric}</span>
      {session.perceived_effort != null
        ? <RPEBadge value={session.perceived_effort} size="sm" />
        : <span style={{ fontSize: 12, color: '#334155' }}>—</span>
      }
    </div>
  );
}

export default function Dashboard({ sessions, onEditSession, onDeleteSession }) {
  const [selectedSession, setSelectedSession] = useState(null);
  const stats = useStats(sessions);
  const navigate = useNavigate();

  const weeks = getLastNWeeks(8);
  const weeklyGroups = groupByWeek(sessions);
  const weekMap = new Map(weeklyGroups.map(w => [dateFmt(w.weekStart, 'yyyy-MM-dd'), w.sessions]));

  const weekBarData = weeks.map(w => {
    const key = dateFmt(w, 'yyyy-MM-dd');
    const ws = weekMap.get(key) || [];
    return {
      week:  dateFmt(w, 'MMM d'),
      run:   ws.filter(s => s.type === 'run').length,
      climb: ws.filter(s => s.type === 'climb').length,
      swim:  ws.filter(s => s.type === 'swim').length,
    };
  });

  const lastRuns   = sessions.filter(s => s.type === 'run').slice(-7);
  const lastClimbs = sessions.filter(s => s.type === 'climb').slice(-7);
  const lastSwims  = sessions.filter(s => s.type === 'swim').slice(-7);

  const runSpark   = lastRuns.map(s => ({ date: s.date, value: s.distance_km }));
  const climbSpark = lastClimbs.map(s => ({ date: s.date, value: s.top_grade_sent ? parseInt(s.top_grade_sent.slice(1)) : 0 }));
  const swimSpark  = lastSwims.map(s => ({ date: s.date, value: s.distance_m / 100 }));

  const recentSessions = [...sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>Dashboard</h1>
        <p style={{ fontSize: 14, color: '#64748b' }}>Overview of your training across all sports</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <StatCard label="Sessions This Week" value={stats.thisWeek.count}  trend={stats.thisWeek.countChange} trendLabel="vs last week" />
        <StatCard label="Avg RPE This Week"  value={stats.thisWeek.rpe ? stats.thisWeek.rpe.toFixed(1) : '–'} trend={stats.thisWeek.rpeChange} trendLabel="vs last week" />
        <StatCard label="Training Streak"   value={`${stats.streak}d`} color="#f97316" />
        <StatCard label="Total Sessions"    value={sessions.length} />
      </div>

      {/* Sport mini cards */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <SportMiniCard
          type="run" color="#f97316"
          lastSession={stats.run.last}
          metric={stats.run.last ? `${stats.run.last.distance_km?.toFixed(1)} km · ${formatPace(stats.run.last.avg_pace_min_per_km)} /km` : ''}
          sparkData={runSpark}
        />
        <SportMiniCard
          type="climb" color="#a78bfa"
          lastSession={stats.climb.last}
          metric={stats.climb.last ? `Top: ${stats.climb.last.top_grade_sent || '–'}` : ''}
          sparkData={climbSpark}
        />
        <SportMiniCard
          type="swim" color="#38bdf8"
          lastSession={stats.swim.last}
          metric={stats.swim.last ? `${stats.swim.last.distance_m} m · ${formatPace(stats.swim.last.avg_pace_min_per_100m)} /100m` : ''}
          sparkData={swimSpark}
        />
      </div>

      {/* Recent sessions */}
      <div style={CARD_STYLE}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Recent Sessions</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>Click any row for details · Orange <strong style={{ color: '#fc6416' }}>S</strong> = from Strava</p>
        {recentSessions.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: 14, textAlign: 'center', padding: '32px 0' }}>
            No sessions yet.{' '}
            <button onClick={() => navigate('/log')} style={{ background: 'none', border: 'none', color: '#f97316', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600 }}>
              Log your first →
            </button>
          </p>
        ) : (
          recentSessions.map(s => (
            <SessionRow key={s.id} session={s} onClick={setSelectedSession} />
          ))
        )}
      </div>

      {/* Weekly load chart */}
      <div style={CARD_STYLE}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Weekly Load</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 20 }}>Sessions by sport over the last 8 weeks</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={weekBarData} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" vertical={false} />
            <XAxis dataKey="week"  tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#ffffff08' }} />
            <Bar dataKey="run"   stackId="a" fill="#f97316" name="Run"   radius={[0, 0, 0, 0]} />
            <Bar dataKey="climb" stackId="a" fill="#a78bfa" name="Climb" radius={[0, 0, 0, 0]} />
            <Bar dataKey="swim"  stackId="a" fill="#38bdf8" name="Swim"  radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div style={{ display: 'flex', gap: 16, marginTop: 8, justifyContent: 'center' }}>
          {[['run', '#f97316', 'Run'], ['climb', '#a78bfa', 'Climb'], ['swim', '#38bdf8', 'Swim']].map(([type, color, label]) => (
            <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
              <span style={{ fontSize: 12, color: '#64748b' }}>{label}</span>
            </div>
          ))}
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
