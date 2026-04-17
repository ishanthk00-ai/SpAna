import React, { useState } from 'react';
import {
  X, ExternalLink, Edit3, Trash2, Heart,
  TrendingUp, Mountain, Activity, Waves,
} from 'lucide-react';
import { formatDate } from '../utils/dates';
import { formatPace } from '../utils/pace';
import { SportBadge } from './ui/SportBadge';
import { StravaBadge } from './StravaBadge';

// ─── Modal wrapper ────────────────────────────────────────────────────────────

export function SessionModal({ session, onClose, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!session) return null;

  const isStrava = session.source === 'strava';

  function handleDelete() {
    if (confirmDelete) {
      onDelete(session.id);
      onClose();
    } else {
      setConfirmDelete(true);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.7)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#1a1a1a',
          border: '1px solid #2e2e2e',
          borderRadius: 16,
          width: '100%',
          maxWidth: 520,
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          padding: '20px 20px 16px',
          borderBottom: '1px solid #2e2e2e',
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <SportBadge type={session.type} />
              {isStrava && <StravaBadge />}
            </div>
            <div style={{ fontWeight: 700, fontSize: 17, color: '#f1f5f9', lineHeight: 1.3 }}>
              {session.name || sessionTitle(session)}
            </div>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
              {formatDate(session.date)} • {session.date}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#64748b', display: 'flex', alignItems: 'center',
              borderRadius: 6, padding: 4,
              transition: 'color 120ms',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px' }}>
          {/* Strava link */}
          {isStrava && session.strava_id && (
            <a
              href={`https://www.strava.com/activities/${session.strava_id}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                color: '#fc6416',
                textDecoration: 'none',
                marginBottom: 16,
                border: '1px solid rgba(252,100,22,0.3)',
                borderRadius: 6,
                padding: '5px 10px',
                background: 'rgba(252,100,22,0.08)',
                fontWeight: 500,
              }}
            >
              <ExternalLink size={12} />
              View on Strava
            </a>
          )}

          {/* Stats grid */}
          {session.type === 'run'   && <RunStats   session={session} />}
          {session.type === 'swim'  && <SwimStats  session={session} />}
          {session.type === 'climb' && <ClimbStats session={session} />}

          {/* Notes */}
          {session.notes && (
            <div style={{ marginTop: 16 }}>
              <Label>Notes</Label>
              <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>
                {session.notes}
              </p>
            </div>
          )}

          {/* Tags */}
          {session.tags?.length > 0 && (
            <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {session.tags.map(tag => (
                <span key={tag} style={{
                  fontSize: 11, color: '#64748b',
                  border: '1px solid #2e2e2e',
                  borderRadius: 4, padding: '2px 7px', fontWeight: 500,
                }}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{
          padding: '14px 20px',
          borderTop: '1px solid #2e2e2e',
          display: 'flex',
          gap: 8,
          justifyContent: 'flex-end',
          alignItems: 'center',
        }}>
          {isStrava ? (
            <>
              <span style={{ fontSize: 12, color: '#475569', marginRight: 'auto' }}>
                Imported from Strava · read-only
              </span>
              <a
                href={`https://www.strava.com/activities/${session.strava_id}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: 12, color: '#fc6416',
                  textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5,
                  border: '1px solid rgba(252,100,22,0.3)',
                  borderRadius: 6, padding: '6px 12px',
                  background: 'rgba(252,100,22,0.08)',
                  fontWeight: 500,
                }}
              >
                <ExternalLink size={12} /> Edit on Strava
              </a>
            </>
          ) : (
            <>
              <button
                onClick={() => { setConfirmDelete(false); onClose(); }}
                style={{
                  background: 'none', border: '1px solid #2e2e2e',
                  borderRadius: 8, padding: '7px 16px',
                  fontSize: 13, color: '#94a3b8', cursor: 'pointer',
                }}
              >
                Close
              </button>
              <button
                onClick={handleDelete}
                style={{
                  background: confirmDelete ? '#450a0a' : 'none',
                  border: `1px solid ${confirmDelete ? '#dc2626' : '#2e2e2e'}`,
                  borderRadius: 8, padding: '7px 14px',
                  fontSize: 13,
                  color: confirmDelete ? '#f87171' : '#64748b',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 5,
                }}
              >
                <Trash2 size={13} />
                {confirmDelete ? 'Confirm Delete' : 'Delete'}
              </button>
              <button
                onClick={() => { onEdit(session); onClose(); }}
                style={{
                  background: 'rgba(249,115,22,0.1)',
                  border: '1px solid rgba(249,115,22,0.3)',
                  borderRadius: 8, padding: '7px 14px',
                  fontSize: 13, color: '#f97316', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 5,
                  fontWeight: 500,
                }}
              >
                <Edit3 size={13} />
                Edit
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Sport stat sections ──────────────────────────────────────────────────────

function RunStats({ session }) {
  return (
    <div>
      <Grid>
        <Stat label="Distance"   value={session.distance_km != null ? `${session.distance_km} km` : '—'} />
        <Stat label="Duration"   value={session.duration_min != null ? `${session.duration_min} min` : '—'} />
        <Stat label="Avg Pace"   value={session.avg_pace_min_per_km ? formatPace(session.avg_pace_min_per_km) + ' /km' : '—'} />
        <Stat label="Effort (RPE)" value={session.perceived_effort != null ? `${session.perceived_effort}/10` : '—'} />
      </Grid>

      {/* Strava-only fields */}
      {(session.avg_heartrate || session.max_heartrate || session.elevation_gain_m != null) && (
        <div style={{ marginTop: 14 }}>
          <Label>Strava Data</Label>
          <Grid>
            {session.avg_heartrate   && <Stat label="Avg HR"     value={`${Math.round(session.avg_heartrate)} bpm`} icon={<Heart size={12} color="#f87171" />} />}
            {session.max_heartrate   && <Stat label="Max HR"     value={`${Math.round(session.max_heartrate)} bpm`} icon={<Heart size={12} color="#f87171" />} />}
            {session.elevation_gain_m != null && <Stat label="Elevation" value={`${session.elevation_gain_m} m`} icon={<TrendingUp size={12} color="#94a3b8" />} />}
          </Grid>
        </div>
      )}
    </div>
  );
}

function SwimStats({ session }) {
  return (
    <div>
      <Grid>
        <Stat label="Distance"     value={session.distance_m != null ? `${session.distance_m} m` : '—'} />
        <Stat label="Duration"     value={session.duration_min != null ? `${session.duration_min} min` : '—'} />
        <Stat label="Pace /100m"   value={session.avg_pace_min_per_100m ? formatPace(session.avg_pace_min_per_100m) + ' /100m' : '—'} />
        <Stat label="Stroke"       value={session.stroke || '—'} />
        <Stat label="Effort (RPE)" value={session.perceived_effort != null ? `${session.perceived_effort}/10` : '—'} />
      </Grid>
      {session.avg_heartrate && (
        <div style={{ marginTop: 14 }}>
          <Label>Strava Data</Label>
          <Grid>
            <Stat label="Avg HR" value={`${Math.round(session.avg_heartrate)} bpm`} icon={<Heart size={12} color="#f87171" />} />
          </Grid>
        </div>
      )}
    </div>
  );
}

function ClimbStats({ session }) {
  const sent = (session.problems || []).filter(p => p.sent);
  return (
    <div>
      <Grid>
        <Stat label="Duration"   value={session.session_duration_min ? `${session.session_duration_min} min` : '—'} />
        <Stat label="Location"   value={session.location || '—'} />
        <Stat label="Top Grade"  value={session.top_grade_sent || '—'} />
        <Stat label="Problems"   value={session.problems?.length != null ? `${sent.length}/${session.problems.length} sent` : '—'} />
        <Stat label="Effort (RPE)" value={session.perceived_effort != null ? `${session.perceived_effort}/10` : '—'} />
      </Grid>
      {session.problems?.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <Label>Problems</Label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {session.problems.map((p, i) => (
              <span key={i} style={{
                fontSize: 11, fontWeight: 600,
                padding: '3px 8px', borderRadius: 5,
                background: p.sent ? 'rgba(167,139,250,0.15)' : 'rgba(100,116,139,0.1)',
                color: p.sent ? '#a78bfa' : '#475569',
                border: `1px solid ${p.sent ? 'rgba(167,139,250,0.3)' : '#2e2e2e'}`,
              }}>
                {p.grade} {!p.sent && '(proj)'}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Grid({ children }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
      gap: 10,
    }}>
      {children}
    </div>
  );
}

function Stat({ label, value, icon }) {
  return (
    <div style={{
      background: '#0f0f0f',
      border: '1px solid #2e2e2e',
      borderRadius: 8,
      padding: '10px 12px',
    }}>
      <div style={{
        fontSize: 10, color: '#475569',
        fontWeight: 600, textTransform: 'uppercase',
        letterSpacing: '0.05em', marginBottom: 4,
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        {icon}{label}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>
        {value}
      </div>
    </div>
  );
}

function Label({ children }) {
  return (
    <div style={{
      fontSize: 11, color: '#475569',
      fontWeight: 600, textTransform: 'uppercase',
      letterSpacing: '0.06em', marginBottom: 8,
    }}>
      {children}
    </div>
  );
}

function sessionTitle(s) {
  if (s.type === 'run')   return `${s.distance_km} km Run`;
  if (s.type === 'swim')  return `${s.distance_m}m Swim`;
  if (s.type === 'climb') return `Climbing · ${s.top_grade_sent || 'Session'}`;
  return 'Session';
}
