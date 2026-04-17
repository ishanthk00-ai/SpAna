// ⚠ Personal use only.
// Never deploy this publicly without a backend token proxy.

const STRAVA_BASE = "https://www.strava.com/api/v3";
const AUTH_URL    = "https://www.strava.com/oauth/authorize";
const TOKEN_URL   = "https://www.strava.com/oauth/token";

const STORAGE_KEYS = {
  clientId:     "apex_strava_client_id",
  clientSecret: "apex_strava_client_secret",
  accessToken:  "apex_strava_access_token",
  refreshToken: "apex_strava_refresh_token",
  expiresAt:    "apex_strava_token_expires_at",
  athleteId:    "apex_strava_athlete_id",
  athleteName:  "apex_strava_athlete_name",
  lastSync:     "apex_strava_last_sync",
};

// ─── OAuth ────────────────────────────────────────────────────────────────────

/**
 * Redirect the user to Strava's OAuth authorization page.
 */
export function initiateOAuth(clientId) {
  const params = new URLSearchParams({
    client_id:     clientId,
    redirect_uri:  import.meta.env.VITE_REDIRECT_URI ?? "http://localhost:5173/strava-callback",
    response_type: "code",
    scope:         "activity:read_all",
  });
  window.location.href = `${AUTH_URL}?${params.toString()}`;
}

/**
 * Exchange an authorization code for tokens and persist them.
 * Returns { success: true } or { success: false, error }.
 */
export async function handleOAuthCallback(code, clientId, clientSecret) {
  try {
    const res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id:     clientId,
        client_secret: clientSecret,
        code,
        grant_type:    "authorization_code",
      }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { success: false, error: body.message || `HTTP ${res.status}` };
    }

    const data = await res.json();
    localStorage.setItem(STORAGE_KEYS.accessToken,  data.access_token);
    localStorage.setItem(STORAGE_KEYS.refreshToken,  data.refresh_token);
    localStorage.setItem(STORAGE_KEYS.expiresAt,     String(data.expires_at));
    localStorage.setItem(STORAGE_KEYS.athleteId,     String(data.athlete?.id ?? ""));
    localStorage.setItem(
      STORAGE_KEYS.athleteName,
      [data.athlete?.firstname, data.athlete?.lastname].filter(Boolean).join(" ") || "Athlete"
    );
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ─── Token management ─────────────────────────────────────────────────────────

/**
 * Refresh the access token if it's expiring within 5 minutes.
 * Returns a valid access token string, or throws on failure.
 */
export async function refreshTokenIfNeeded(clientId, clientSecret) {
  const accessToken  = localStorage.getItem(STORAGE_KEYS.accessToken);
  const refreshToken = localStorage.getItem(STORAGE_KEYS.refreshToken);
  const expiresAt    = parseInt(localStorage.getItem(STORAGE_KEYS.expiresAt) || "0", 10);

  if (!accessToken || !refreshToken) throw new Error("Not connected to Strava.");

  const needsRefresh = expiresAt < Math.floor(Date.now() / 1000) + 300;
  if (!needsRefresh) return accessToken;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id:     clientId,
      client_secret: clientSecret,
      grant_type:    "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (res.status === 401) {
    _autoDisconnect();
    throw Object.assign(new Error("Strava session expired. Please reconnect."), { code: 401 });
  }
  if (!res.ok) throw new Error(`Token refresh failed: HTTP ${res.status}`);

  const data = await res.json();
  localStorage.setItem(STORAGE_KEYS.accessToken,  data.access_token);
  localStorage.setItem(STORAGE_KEYS.refreshToken,  data.refresh_token);
  localStorage.setItem(STORAGE_KEYS.expiresAt,     String(data.expires_at));
  return data.access_token;
}

// ─── Activity fetching ────────────────────────────────────────────────────────

/**
 * Fetch all activities after a given Unix timestamp.
 * Paginates automatically until Strava returns an empty page.
 */
export async function fetchActivities(clientId, clientSecret, afterTimestamp = 0) {
  const token = await refreshTokenIfNeeded(clientId, clientSecret);
  const all = [];
  let page = 1;

  while (true) {
    const url = new URL(`${STRAVA_BASE}/athlete/activities`);
    url.searchParams.set("after",    String(afterTimestamp));
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page",     String(page));

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.status === 429) {
      throw Object.assign(
        new Error("Strava rate limit reached. Try again in 15 minutes."),
        { code: 429 }
      );
    }
    if (res.status === 401) {
      _autoDisconnect();
      throw Object.assign(
        new Error("Strava session expired. Please reconnect."),
        { code: 401 }
      );
    }
    if (!res.ok) throw new Error(`Strava API error: HTTP ${res.status}`);

    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
    page++;
  }

  return all;
}

// ─── Activity mapping ─────────────────────────────────────────────────────────

/**
 * Map a raw Strava activity to an Apex session object.
 * Returns null for unsupported activity types.
 */
export function mapStravaActivity(activity) {
  const type = activity.type || activity.sport_type || "";

  if (type === "Run") {
    return {
      id:                  "strava_" + activity.id,
      type:                "run",
      source:              "strava",
      strava_id:           activity.id,
      date:                activity.start_date_local.slice(0, 10),
      distance_km:         +(activity.distance / 1000).toFixed(2),
      duration_min:        +(activity.moving_time / 60).toFixed(1),
      avg_pace_min_per_km: activity.moving_time / 60 / (activity.distance / 1000),
      perceived_effort:    activity.perceived_exertion ?? null,
      avg_heartrate:       activity.average_heartrate ?? null,
      max_heartrate:       activity.max_heartrate ?? null,
      elevation_gain_m:    activity.total_elevation_gain ?? null,
      name:                activity.name,
      notes:               activity.description ?? "",
      tags:                ["strava"],
    };
  }

  if (type === "Swim") {
    return {
      id:                   "strava_" + activity.id,
      type:                 "swim",
      source:               "strava",
      strava_id:            activity.id,
      date:                 activity.start_date_local.slice(0, 10),
      distance_m:           activity.distance,
      duration_min:         +(activity.moving_time / 60).toFixed(1),
      avg_pace_min_per_100m: (activity.moving_time / 60) / (activity.distance / 100),
      stroke:               "freestyle", // Strava doesn't return stroke; default to freestyle
      perceived_effort:     activity.perceived_exertion ?? null,
      avg_heartrate:        activity.average_heartrate ?? null,
      name:                 activity.name,
      notes:                activity.description ?? "",
      tags:                 ["strava"],
    };
  }

  return null; // Ignore all other types (Ride, Hike, etc.)
}

// ─── Full sync ────────────────────────────────────────────────────────────────

/**
 * Sync Strava activities into apex_sessions.
 * Incremental if apex_strava_last_sync is set; full sync otherwise.
 * Returns { added: N, skipped: M }.
 */
export async function syncActivities(clientId, clientSecret) {
  const lastSyncISO = localStorage.getItem(STORAGE_KEYS.lastSync);
  const afterTimestamp = lastSyncISO
    ? Math.floor(new Date(lastSyncISO).getTime() / 1000)
    : 0;

  const raw = await fetchActivities(clientId, clientSecret, afterTimestamp);
  const mapped = raw.map(mapStravaActivity).filter(Boolean);

  // Load existing sessions
  let sessions = [];
  try {
    const stored = localStorage.getItem("apex_sessions");
    sessions = stored ? JSON.parse(stored) : [];
  } catch { sessions = []; }

  const existingIds = new Set(sessions.map(s => s.id));
  let added = 0, skipped = 0;

  for (const session of mapped) {
    if (existingIds.has(session.id)) {
      skipped++;
    } else {
      sessions.push(session);
      existingIds.add(session.id);
      added++;
    }
  }

  if (added > 0) {
    sessions.sort((a, b) => a.date.localeCompare(b.date));
    localStorage.setItem("apex_sessions", JSON.stringify(sessions));
  }

  localStorage.setItem(STORAGE_KEYS.lastSync, new Date().toISOString());
  return { added, skipped };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function _autoDisconnect() {
  Object.values(STORAGE_KEYS).forEach(key => {
    if (key !== STORAGE_KEYS.clientId && key !== STORAGE_KEYS.clientSecret) {
      localStorage.removeItem(key);
    }
  });
}

export function getStravaConnectionState() {
  return {
    isConnected:  !!localStorage.getItem(STORAGE_KEYS.accessToken),
    athleteName:  localStorage.getItem(STORAGE_KEYS.athleteName) || "",
    lastSync:     localStorage.getItem(STORAGE_KEYS.lastSync) || null,
    clientId:     localStorage.getItem(STORAGE_KEYS.clientId) || "",
    clientSecret: localStorage.getItem(STORAGE_KEYS.clientSecret) || "",
  };
}

export function disconnectStrava() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}

export { STORAGE_KEYS as STRAVA_KEYS };
