import React, { useState } from 'react';
import {
  Download, Upload, Trash2, AlertTriangle, RefreshCw,
  CheckCircle, XCircle, ChevronDown, ChevronUp, ExternalLink,
} from 'lucide-react';
import { StravaLogo } from '../components/StravaBadge';
import { formatDistanceToNow } from 'date-fns';

const SECTION = {
  background: '#1a1a1a',
  border: '1px solid #2e2e2e',
  borderRadius: 12,
  padding: '24px',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const INPUT_STYLE = {
  background: '#242424',
  border: '1px solid #2e2e2e',
  borderRadius: 8,
  color: '#f1f5f9',
  padding: '10px 14px',
  fontSize: 14,
  fontFamily: 'Inter, sans-serif',
  outline: 'none',
  width: '100%',
  maxWidth: 320,
  boxSizing: 'border-box',
};

function Label({ children }) {
  return (
    <label style={{ fontSize: 12, color: '#64748b', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
      {children}
    </label>
  );
}

function InputRow({ label, value, onChange, type = 'text', placeholder, maxWidth = 320 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <Label>{label}</Label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ ...INPUT_STYLE, maxWidth }}
      />
    </div>
  );
}

// ─── Strava Setup Instructions Accordion ─────────────────────────────────────

function StravaInstructions() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{
      border: '1px solid #2e2e2e',
      borderRadius: 8,
      overflow: 'hidden',
    }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: '#0f0f0f', border: 'none', padding: '12px 16px',
          cursor: 'pointer', color: '#94a3b8', fontSize: 13, fontWeight: 500,
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <span>How to set up your Strava app</span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && (
        <div style={{ background: '#111', padding: '16px', borderTop: '1px solid #2e2e2e' }}>
          <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10, color: '#94a3b8', fontSize: 13, lineHeight: 1.6 }}>
            <li>
              Go to{' '}
              <a href="https://www.strava.com/settings/api" target="_blank" rel="noopener noreferrer"
                style={{ color: '#38bdf8', textDecoration: 'none' }}>
                strava.com/settings/api
              </a>
            </li>
            <li>
              Create an app. Set <strong style={{ color: '#f1f5f9' }}>Authorization Callback Domain</strong> to:{' '}
              <code style={{ background: '#1a1a1a', padding: '1px 6px', borderRadius: 4, color: '#f97316', fontSize: 12 }}>localhost</code>
            </li>
            <li>Copy your <strong style={{ color: '#f1f5f9' }}>Client ID</strong> and <strong style={{ color: '#f1f5f9' }}>Client Secret</strong></li>
            <li>Paste them into the fields above and click <strong style={{ color: '#f1f5f9' }}>Connect Strava</strong></li>
          </ol>
        </div>
      )}
    </div>
  );
}

// ─── Strava Section ───────────────────────────────────────────────────────────

function StravaSection({ isConnected, athleteName, lastSync, isSyncing, connect, sync, disconnect }) {
  const [clientId, setClientId]         = useState(localStorage.getItem('apex_strava_client_id') || '');
  const [clientSecret, setClientSecret] = useState(localStorage.getItem('apex_strava_client_secret') || '');

  const relLastSync = lastSync
    ? formatDistanceToNow(new Date(lastSync), { addSuffix: true })
    : null;

  if (isConnected) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Connected badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: '#14532d20', border: '1px solid #16a34a40',
          borderRadius: 10, padding: '14px 16px',
        }}>
          <StravaLogo size={32} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle size={14} color="#4ade80" />
              <span style={{ fontSize: 14, fontWeight: 700, color: '#4ade80' }}>Connected</span>
              {athleteName && <span style={{ fontSize: 13, color: '#94a3b8' }}>as {athleteName}</span>}
            </div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>
              {relLastSync ? `Last synced ${relLastSync}` : 'Not yet synced'}
            </div>
          </div>
          <button
            onClick={sync}
            disabled={isSyncing}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              background: 'rgba(252,100,22,0.15)', border: '1px solid rgba(252,100,22,0.4)',
              borderRadius: 8, padding: '8px 14px', color: '#fc6416',
              fontSize: 13, fontWeight: 600, cursor: isSyncing ? 'not-allowed' : 'pointer',
              fontFamily: 'Inter, sans-serif', opacity: isSyncing ? 0.7 : 1,
              transition: 'opacity 120ms',
            }}
          >
            <RefreshCw size={13} style={{ animation: isSyncing ? 'spin 1s linear infinite' : 'none' }} />
            {isSyncing ? 'Syncing…' : 'Sync Now'}
          </button>
        </div>

        <button
          onClick={disconnect}
          style={{
            background: 'none', border: 'none', color: '#475569',
            cursor: 'pointer', fontSize: 12, textAlign: 'left',
            fontFamily: 'Inter, sans-serif', padding: 0, width: 'fit-content',
            textDecoration: 'underline',
            transition: 'color 120ms',
          }}
          onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
          onMouseLeave={e => e.currentTarget.style.color = '#475569'}
        >
          Disconnect from Strava
        </button>

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Inputs */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 160, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Label>Client ID</Label>
          <input
            type="text"
            value={clientId}
            onChange={e => setClientId(e.target.value)}
            placeholder="123456"
            style={{ ...INPUT_STYLE, maxWidth: 'none' }}
          />
        </div>
        <div style={{ flex: 1, minWidth: 160, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Label>Client Secret</Label>
          <input
            type="password"
            value={clientSecret}
            onChange={e => setClientSecret(e.target.value)}
            placeholder="••••••••••••••••"
            style={{ ...INPUT_STYLE, maxWidth: 'none' }}
          />
        </div>
      </div>

      <p style={{ fontSize: 12, color: '#475569', margin: 0, lineHeight: 1.6 }}>
        🔒 Your credentials are <strong style={{ color: '#64748b' }}>only stored locally</strong> on this device and
        never sent anywhere except Strava's servers.
      </p>

      <button
        onClick={() => { if (clientId && clientSecret) connect(clientId, clientSecret); }}
        disabled={!clientId || !clientSecret}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: clientId && clientSecret ? '#fc6416' : '#2e2e2e',
          border: 'none', borderRadius: 8, padding: '11px 20px',
          color: clientId && clientSecret ? '#fff' : '#475569',
          fontSize: 14, fontWeight: 700, cursor: clientId && clientSecret ? 'pointer' : 'not-allowed',
          fontFamily: 'Inter, sans-serif', width: 'fit-content',
          transition: 'background 120ms',
        }}
      >
        <StravaLogo size={18} />
        Connect Strava
      </button>

      <StravaInstructions />
    </div>
  );
}

// ─── Main Settings Page ───────────────────────────────────────────────────────

export default function Settings({
  sessions, onClearAll, onImport, showToast,
  isConnected, athleteName, lastSync, isSyncing,
  connect, sync, disconnect,
}) {
  const [name, setName]               = useState(localStorage.getItem('apex_athlete_name') || '');
  const [weight, setWeight]           = useState(localStorage.getItem('apex_weight') || '');
  const [weightUnit, setWeightUnit]   = useState(localStorage.getItem('apex_weight_unit') || 'kg');
  const [targetRunPace, setTargetRunPace]   = useState(localStorage.getItem('apex_target_run_pace') || '');
  const [targetWeeklyKm, setTargetWeeklyKm] = useState(localStorage.getItem('apex_target_weekly_km') || '');
  const [targetWeeklyM, setTargetWeeklyM]   = useState(localStorage.getItem('apex_target_weekly_swim_m') || '');
  const [confirmClear, setConfirmClear]     = useState(false);

  const save = (key, val) => localStorage.setItem(key, val);

  const handleExport = () => {
    const data = { sessions, athlete_name: name, exported_at: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apex-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast?.('Data exported successfully!', 'success');
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        const imported = data.sessions || data;
        if (!Array.isArray(imported)) throw new Error('Invalid format');
        onImport(imported);
        showToast?.(`Imported ${imported.length} sessions`, 'success');
      } catch {
        showToast?.('Import failed: invalid JSON format', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>Settings</h1>
        <p style={{ fontSize: 14, color: '#64748b' }}>Athlete profile, Strava connection, and data management</p>
      </div>

      {/* ── Strava Connection ── */}
      <div style={SECTION}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <StravaLogo size={24} />
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', margin: 0 }}>Strava Connection</h2>
        </div>
        <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>
          Automatically import Run and Swim activities from your Strava account.
          Climbing stays manual — Strava does not support it.
        </p>
        <StravaSection
          isConnected={isConnected}
          athleteName={athleteName}
          lastSync={lastSync}
          isSyncing={isSyncing}
          connect={connect}
          sync={sync}
          disconnect={disconnect}
        />
      </div>

      {/* ── Athlete Profile ── */}
      <div style={SECTION}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>Athlete Profile</h2>
        <InputRow
          label="Name"
          value={name}
          onChange={v => { setName(v); save('apex_athlete_name', v); }}
          placeholder="Your name"
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Label>Weight</Label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="number"
              value={weight}
              onChange={e => { setWeight(e.target.value); save('apex_weight', e.target.value); }}
              placeholder="70"
              style={{ ...INPUT_STYLE, maxWidth: 120 }}
            />
            <div style={{ display: 'flex', border: '1px solid #2e2e2e', borderRadius: 8, overflow: 'hidden' }}>
              {['kg', 'lbs'].map(unit => (
                <button key={unit} onClick={() => { setWeightUnit(unit); save('apex_weight_unit', unit); }} style={{
                  padding: '10px 16px', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                  background: weightUnit === unit ? '#242424' : 'transparent',
                  color: weightUnit === unit ? '#f1f5f9' : '#64748b',
                  border: 'none',
                }}>{unit}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Training Targets ── */}
      <div style={SECTION}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>Training Targets</h2>
        <p style={{ fontSize: 13, color: '#64748b' }}>These show as reference lines on your sport charts</p>
        <InputRow
          label="Target Run Pace (min/km, e.g. 5.5)"
          value={targetRunPace}
          onChange={v => { setTargetRunPace(v); save('apex_target_run_pace', v); }}
          type="number"
          placeholder="5.5"
        />
        <InputRow
          label="Target Weekly Run Distance (km)"
          value={targetWeeklyKm}
          onChange={v => { setTargetWeeklyKm(v); save('apex_target_weekly_km', v); }}
          type="number"
          placeholder="30"
        />
        <InputRow
          label="Target Weekly Swim Distance (metres)"
          value={targetWeeklyM}
          onChange={v => { setTargetWeeklyM(v); save('apex_target_weekly_swim_m', v); }}
          type="number"
          placeholder="5000"
        />
      </div>

      {/* ── Data Management ── */}
      <div style={SECTION}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>Data Management</h2>
        <p style={{ fontSize: 13, color: '#64748b' }}>
          All data is stored locally in your browser — {sessions.length} sessions total
        </p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button onClick={handleExport} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: '#242424', border: '1px solid #2e2e2e', borderRadius: 8,
            padding: '10px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            color: '#f1f5f9', fontFamily: 'Inter, sans-serif',
          }}>
            <Download size={15} /> Export JSON
          </button>

          <label style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: '#242424', border: '1px solid #2e2e2e', borderRadius: 8,
            padding: '10px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            color: '#f1f5f9', fontFamily: 'Inter, sans-serif',
          }}>
            <Upload size={15} /> Import JSON
            <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
          </label>
        </div>

        <div style={{ height: 1, background: '#2e2e2e' }} />

        {!confirmClear ? (
          <button onClick={() => setConfirmClear(true)} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: '#ef444415', border: '1px solid #ef444440', borderRadius: 8,
            padding: '10px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            color: '#ef4444', fontFamily: 'Inter, sans-serif', alignSelf: 'flex-start',
          }}>
            <Trash2 size={15} /> Clear All Data
          </button>
        ) : (
          <div style={{ background: '#ef444410', border: '1px solid #ef444440', borderRadius: 10, padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={16} color="#ef4444" />
              <span style={{ fontSize: 14, fontWeight: 600, color: '#ef4444' }}>
                This will delete all {sessions.length} sessions. This cannot be undone.
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => { onClearAll(); setConfirmClear(false); showToast?.('All data cleared', 'success'); }} style={{
                background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8,
                padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              }}>
                Yes, Delete Everything
              </button>
              <button onClick={() => setConfirmClear(false)} style={{
                background: '#242424', border: '1px solid #2e2e2e', borderRadius: 8,
                padding: '9px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer', color: '#f1f5f9', fontFamily: 'Inter, sans-serif',
              }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
