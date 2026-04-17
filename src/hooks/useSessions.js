import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { generateSeedData } from '../utils/seed';

const STORAGE_KEY = 'apex_sessions';
const SEEDED_KEY = 'apex_seeded';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(sessions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error('Failed to save sessions:', e);
  }
}

function initSessions() {
  const alreadySeeded = localStorage.getItem(SEEDED_KEY);
  const existing = loadFromStorage();
  if (!alreadySeeded && existing.length === 0) {
    const seed = generateSeedData();
    saveToStorage(seed);
    localStorage.setItem(SEEDED_KEY, 'true');
    return seed;
  }
  return existing;
}

export function useSessions() {
  const [sessions, setSessions] = useState(() => initSessions());

  const addSession = useCallback((sessionData) => {
    const newSession = { ...sessionData, id: sessionData.id || uuidv4() };
    setSessions(prev => {
      const updated = [...prev, newSession].sort((a, b) => a.date.localeCompare(b.date));
      saveToStorage(updated);
      return updated;
    });
    return newSession;
  }, []);

  const updateSession = useCallback((id, updates) => {
    setSessions(prev => {
      const updated = prev.map(s => s.id === id ? { ...s, ...updates } : s);
      saveToStorage(updated);
      return updated;
    });
  }, []);

  const deleteSession = useCallback((id) => {
    setSessions(prev => {
      const updated = prev.filter(s => s.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => {
    setSessions([]);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SEEDED_KEY);
  }, []);

  const importSessions = useCallback((newSessions) => {
    setSessions(prev => {
      const existingIds = new Set(prev.map(s => s.id));
      const merged = [...prev, ...newSessions.filter(s => !existingIds.has(s.id))];
      merged.sort((a, b) => a.date.localeCompare(b.date));
      saveToStorage(merged);
      return merged;
    });
  }, []);

  const getByType = useCallback((type) => {
    return sessions.filter(s => s.type === type);
  }, [sessions]);

  return {
    sessions,
    runs: sessions.filter(s => s.type === 'run'),
    climbs: sessions.filter(s => s.type === 'climb'),
    swims: sessions.filter(s => s.type === 'swim'),
    addSession,
    updateSession,
    deleteSession,
    clearAll,
    importSessions,
    getByType,
  };
}
