import React, { useEffect, useState } from 'react';
import {
  X, MapPin, Clock, Zap, FileText, Tag, Dumbbell,
  ExternalLink, Heart, TrendingUp, Edit3, Trash2,
} from 'lucide-react';
import { SportBadge } from '../ui/SportBadge';
import { RPEBadge } from '../ui/RPEBadge';
import { StravaBadge } from '../StravaBadge';
import { formatDate } from '../../utils/dates';
import { formatPace } from '../../utils/pace';

function InfoRow({ icon: Icon, label, value }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <Icon size={14} color="#64748b" style={{ marginTop: 2, flexShrink: 0 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <span style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
        <span style={{ fontSize: 14, color: '#f1f5f9', fontWeight: 500 }}>{value}</span>
      </div>
    </div>
  );
}

function RunDetail({ session }) {
  const isStrava = session.source === 'strava';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <InfoRow icon={Zap}   label="Distance" value={`${session.distance_km?.toFixed(1)} km`} />
        <InfoRow icon={Clock} label="Duration" value={`${session.duration_min} min`} />
        <InfoRow icon={Zap}   label="Avg Pace" value={`${formatPace(session.avg_pace_min_per_km)} /km`} />
        <InfoRow icon={Zap}   label="RPE"      value={session.perceived_effort != null ? <RPEBadge value={session.perceived_effort} /> : '—'} />
      </div>

      {/* Strava-only heartrate / elevation */}
      {isStrava && (session.avg_heartrate || session.max_heartrate || session.elevation_gain_m != null) && (
        <div style={{ borderTop: '1px solid #2e2e2e', paddingTop: 14 }}>
          <div style={{ fontSize: 11, color: '#fc6416', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
            Strava Data
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {session.avg_heartrate   != null && <InfoRow icon={Heart}     label="Avg HR"       value={`${Math.round(session.avg_heartrate)} bpm`} />}
            {session.max_heartrate   != null && <InfoRow icon={Heart}     label="Max HR"       value={`${Math.round(session.max_heartrate)} bpm`} />}
            {session.elevation_gain_m != null && <InfoRow icon={TrendingUp} label="Elevation" value={`${session.elevation_gain_m} m`} />}
          </div>
        </div>
      )}

      {session.tags?.length > 0 && (
        <InfoRow icon={Tag} label="Tags" value={
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
            {session.tags.map(t => (
              <span key={t} style={{ background: '#f9731620', color: '#f97316', border: '1px solid #f9731640', borderRadius: 6, padding: '2px 8px', fontSize: 11, fontWeight: 500 }}>{t}</span>
            ))}
          </div>
        } />
      )}
    </div>
  );
}

function ClimbDetail({ session }) {
  const sentCount = (session.problems || []).filter(p => p.sent).length;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <InfoRow icon={MapPin} label="Location" value={session.location} />
        <InfoRow icon={Clock}  label="Duration" value={session.session_duration_min ? `${session.session_duration_min} min` : '—'} />
        <InfoRow icon={Zap}    label="Top Grade" value={session.top_grade_sent || '–'} />
        <InfoRow icon={Zap}    label="RPE"       value={session.perceived_effort != null ? <RPEBadge value={session.perceived_effort} /> : '—'} />
      </div>
      {session.problems?.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <Dumbbell size={13} color="#64748b" />
            <span style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Problems ({sentCount}/{session.problems.length} sent)
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {session.problems.map((p, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px',
                background: '#0f0f0f', borderRadius: 8, border: '1px solid #2e2e2e',
              }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: '#a78bfa', minWidth: 28 }}>{p.grade}</span>
                <span style={{ fontSize: 12, color: '#64748b' }}>{p.attempts} attempt{p.attempts !== 1 ? 's' : ''}</span>
                <span style={{
                  marginLeft: 'auto', fontSize: 11, fontWeight: 600,
                  color: p.sent ? '#22c55e' : '#ef4444',
                  background: p.sent ? '#22c55e15' : '#ef444415',
                  padding: '2px 8px', borderRadius: 4,
                }}>
                  {p.sent ? 'Sent' : 'Project'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SwimDetail({ session }) {
  const isStrava = session.source === 'strava';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <InfoRow icon={Zap}   label="Distance"  value={`${session.distance_m} m`} />
        <InfoRow icon={Clock} label="Duration"  value={`${session.duration_min} min`} />
        <InfoRow icon={Zap}   label="Pace /100m" value={`${formatPace(session.avg_pace_min_per_100m)} /100m`} />
        <InfoRow icon={Zap}   label="Stroke"    value={session.stroke ? session.stroke.charAt(0).toUpperCase() + session.stroke.slice(1) : '—'} />
        <InfoRow icon={Zap}   label="RPE"       value={session.perceived_effort != null ? <RPEBadge value={session.perceived_effort} /> : '—'} />
      </div>
      {isStrava && session.avg_heartrate != null && (
        <div style={{ borderTop: '1px solid #2e2e2e', paddingTop: 12 }}>
          <div style={{ fontSize: 11, color: '#fc6416', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
            Strava Data
          </div>
          <InfoRow icon={Heart} label="Avg HR" value={`${Math.round(session.avg_heartrate)} bpm`} />
        </div>
      )}
    </div>
  );
}

export function SessionModal({ session, onClose, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isStrava = session?.source === 'strava';

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!session) return null;

  function handleDelete() {
    if (confirmDelete) {
      onDelete?.(session.id);
      onClose();
    } else {
      setConfirmDelete(true);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
        zIndex: 1000, display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: 16,
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#1a1a1a', border: '1px solid #2e2e2e',
          borderRadius: 16, padding: 28, width: '100%',
          maxWidth: 520, maxHeight: '85vh', overflowY: 'auto',
          display: 'flex', flexDirection: 'column', gap: 20,
          animation: 'fadeIn 0.15s ease',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SportBadge type={session.type} size="lg" />
              {isStrava && <StravaBadge />}
            </div>
            <span style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9' }}>
              {session.name || `${formatDate(session.date)} Session`}
            </span>
            <span style={{ fontSize: 13, color: '#64748b' }}>{session.date}</span>
          </div>
          <button
            onClick={onClose}
            style={{ background: '#242424', border: '1px solid #2e2e2e', borderRadius: 8, padding: 8, cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Strava activity link */}
        {isStrava && session.strava_id && (
          <a
            href={`https://www.strava.com/activities/${session.strava_id}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12,
              color: '#fc6416', textDecoration: 'none',
              border: '1px solid rgba(252,100,22,0.3)', borderRadius: 6,
              padding: '5px 10px', background: 'rgba(252,100,22,0.08)',
              fontWeight: 500, width: 'fit-content',
            }}
          >
            <ExternalLink size={12} /> View on Strava
          </a>
        )}

        <div style={{ height: 1, background: '#2e2e2e' }} />

        {session.type === 'run'   && <RunDetail   session={session} />}
        {session.type === 'climb' && <ClimbDetail session={session} />}
        {session.type === 'swim'  && <SwimDetail  session={session} />}

        {session.notes && (
          <>
            <div style={{ height: 1, background: '#2e2e2e' }} />
            <InfoRow icon={FileText} label="Notes" value={session.notes} />
          </>
        )}

        {/* Action row */}
        <div style={{ height: 1, background: '#2e2e2e' }} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
          {isStrava ? (
            <>
              <span style={{ fontSize: 11, color: '#475569', marginRight: 'auto' }}>
                Imported from Strava · read-only
              </span>
              <a
                href={`https://www.strava.com/activities/${session.strava_id}`}
                target="_blank" rel="noopener noreferrer"
                style={{
                  fontSize: 12, color: '#fc6416', textDecoration: 'none',
                  display: 'flex', alignItems: 'center', gap: 5,
                  border: '1px solid rgba(252,100,22,0.3)', borderRadius: 6,
                  padding: '7px 12px', background: 'rgba(252,100,22,0.08)', fontWeight: 500,
                }}
              >
                <ExternalLink size={12} /> Edit on Strava
              </a>
            </>
          ) : (
            <>
              <button
                onClick={onClose}
                style={{ background: 'none', border: '1px solid #2e2e2e', borderRadius: 8, padding: '7px 14px', fontSize: 13, color: '#94a3b8', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}
              >
                Close
              </button>
              {onDelete && (
                <button
                  onClick={handleDelete}
                  style={{
                    background: confirmDelete ? '#450a0a' : 'none',
                    border: `1px solid ${confirmDelete ? '#dc2626' : '#2e2e2e'}`,
                    borderRadius: 8, padding: '7px 12px', fontSize: 13,
                    color: confirmDelete ? '#f87171' : '#64748b',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  <Trash2 size={13} />{confirmDelete ? 'Confirm?' : 'Delete'}
                </button>
              )}
              {onEdit && (
                <button
                  onClick={() => { onEdit(session); onClose(); }}
                  style={{
                    background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.3)',
                    borderRadius: 8, padding: '7px 14px', fontSize: 13, color: '#f97316',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                    fontFamily: 'Inter, sans-serif', fontWeight: 500,
                  }}
                >
                  <Edit3 size={13} /> Edit
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
