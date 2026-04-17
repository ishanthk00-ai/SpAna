import React, { useEffect, useCallback, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ToastProvider, useToast } from './components/Toast';
import { useSessions } from './hooks/useSessions';
import { useStrava } from './hooks/useStrava';
import Dashboard from './pages/Dashboard';
import Running from './pages/Running';
import Swimming from './pages/Swimming';
import Climbing from './pages/Climbing';
import LogSession from './pages/LogSession';
import Settings from './pages/Settings';
import StravaCallback from './pages/StravaCallback';
import './index.css';

// ─── Inner app (has access to ToastContext) ───────────────────────────────────

function AppInner() {
  const showToast = useToast();
  const {
    sessions, addSession, updateSession, deleteSession, clearAll, importSessions,
  } = useSessions();

  const handleSessionsChange = useCallback(() => {
    try {
      const raw = localStorage.getItem('apex_sessions');
      const updated = raw ? JSON.parse(raw) : [];
      importSessions(updated);
    } catch { /* ignore */ }
  }, [importSessions]);

  const {
    isConnected, athleteName, lastSync, isSyncing,
    connect, sync, disconnect, refreshConnectionState,
  } = useStrava({
    showToast,
    onSessionsChange: handleSessionsChange,
  });

  // Auto-sync on mount if connected and last sync > 1 hour ago
  useEffect(() => {
    if (!isConnected || isSyncing) return;
    if (!lastSync) {
      sync();
      return;
    }
    const sinceLastSync = (Date.now() - new Date(lastSync).getTime()) / 1000;
    if (sinceLastSync > 3600) sync();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSaveSession = useCallback((data) => {
    addSession({ ...data, source: data.source || 'manual' });
    showToast('Session saved!', 'success');
  }, [addSession, showToast]);

  const handleDeleteSession = useCallback((id) => {
    deleteSession(id);
    showToast('Session deleted.', 'info');
  }, [deleteSession, showToast]);

  const stravaProps = {
    isConnected, athleteName, lastSync, isSyncing,
    connect, sync, disconnect, showToast,
  };

  return (
    <Layout>
      <Routes>
        <Route path="/"
          element={<Dashboard sessions={sessions} onEditSession={updateSession} onDeleteSession={handleDeleteSession} />}
        />
        <Route path="/run"
          element={<Running sessions={sessions} onEditSession={updateSession} onDeleteSession={handleDeleteSession} />}
        />
        <Route path="/swim"
          element={<Swimming sessions={sessions} onEditSession={updateSession} onDeleteSession={handleDeleteSession} />}
        />
        <Route path="/climb"
          element={<Climbing sessions={sessions} onEditSession={updateSession} onDeleteSession={handleDeleteSession} />}
        />
        <Route path="/log"
          element={<LogSession onSave={handleSaveSession} />}
        />
        <Route path="/settings"
          element={
            <Settings
              sessions={sessions}
              onClearAll={clearAll}
              onImport={importSessions}
              {...stravaProps}
            />
          }
        />
        <Route path="/strava-callback"
          element={<StravaCallback onConnected={refreshConnectionState} />}
        />
      </Routes>
    </Layout>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppInner />
      </ToastProvider>
    </BrowserRouter>
  );
}
