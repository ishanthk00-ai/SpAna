import { useState, useCallback, useRef } from 'react';
import {
  initiateOAuth,
  syncActivities,
  disconnectStrava,
  getStravaConnectionState,
  STRAVA_KEYS,
} from '../services/strava';

/**
 * React hook wrapping all Strava operations.
 * Reads and writes connection state from/to localStorage.
 */
export function useStrava({ onSessionsChange, showToast } = {}) {
  const getState = () => getStravaConnectionState();

  const [isConnected, setIsConnected] = useState(() => getState().isConnected);
  const [athleteName, setAthleteName] = useState(() => getState().athleteName);
  const [lastSync,    setLastSync]    = useState(() => getState().lastSync);
  const [isSyncing,   setIsSyncing]   = useState(false);
  const syncingRef = useRef(false);

  /** Save credentials and redirect to Strava OAuth */
  const connect = useCallback((clientId, clientSecret) => {
    localStorage.setItem(STRAVA_KEYS.clientId,     clientId.trim());
    localStorage.setItem(STRAVA_KEYS.clientSecret, clientSecret.trim());
    initiateOAuth(clientId.trim());
  }, []);

  /** After OAuth callback completes, refresh local state */
  const refreshConnectionState = useCallback(() => {
    const s = getState();
    setIsConnected(s.isConnected);
    setAthleteName(s.athleteName);
    setLastSync(s.lastSync);
  }, []);

  /** Pull new activities from Strava and merge into apex_sessions */
  const sync = useCallback(async () => {
    if (syncingRef.current) return;
    const { clientId, clientSecret } = getStravaConnectionState();
    if (!clientId || !clientSecret) return;

    syncingRef.current = true;
    setIsSyncing(true);
    try {
      const result = await syncActivities(clientId, clientSecret);
      const newLastSync = localStorage.getItem(STRAVA_KEYS.lastSync);
      setLastSync(newLastSync);

      // Notify parent to reload sessions from localStorage
      onSessionsChange?.();

      showToast?.(
        result.added > 0
          ? `✓ Strava synced — added ${result.added} new activit${result.added === 1 ? 'y' : 'ies'}`
          : "✓ Strava up to date — no new activities",
        result.added > 0 ? "success" : "info"
      );
    } catch (err) {
      const code = err?.code;
      if (code === 429) {
        showToast?.("Strava rate limit reached. Try again in 15 minutes.", "error");
      } else if (code === 401) {
        setIsConnected(false);
        showToast?.("Strava session expired. Please reconnect in Settings.", "error");
      } else {
        showToast?.(`Strava sync failed: ${err.message}`, "error");
      }
    } finally {
      syncingRef.current = false;
      setIsSyncing(false);
    }
  }, [onSessionsChange, showToast]);

  /** Remove all Strava tokens and credentials */
  const disconnect = useCallback(() => {
    disconnectStrava();
    setIsConnected(false);
    setAthleteName("");
    setLastSync(null);
    showToast?.("Disconnected from Strava.", "info");
  }, [showToast]);

  return {
    isConnected,
    athleteName,
    lastSync,
    isSyncing,
    connect,
    sync,
    disconnect,
    refreshConnectionState,
  };
}
