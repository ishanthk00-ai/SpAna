// Pace computation utilities

/**
 * Format decimal minutes to M:SS string
 * e.g. 5.25 -> "5:15"
 */
export function formatPace(minPerUnit) {
  if (!minPerUnit || isNaN(minPerUnit) || !isFinite(minPerUnit)) return '–';
  const mins = Math.floor(minPerUnit);
  const secs = Math.round((minPerUnit - mins) * 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Compute pace from distance (km) and duration (min)
 */
export function computeRunPace(distanceKm, durationMin) {
  if (!distanceKm || !durationMin || distanceKm === 0) return null;
  return durationMin / distanceKm;
}

/**
 * Compute swim pace per 100m from distance (m) and duration (min)
 */
export function computeSwimPace(distanceM, durationMin) {
  if (!distanceM || !durationMin || distanceM === 0) return null;
  return (durationMin / distanceM) * 100;
}

/**
 * Parse "M:SS" string to decimal minutes
 */
export function parsePace(str) {
  if (!str || !str.includes(':')) return null;
  const [m, s] = str.split(':');
  return parseInt(m) + parseInt(s) / 60;
}

/**
 * Compute rolling average of an array of {date, value} objects
 * Returns array of {date, value} with rolling average applied
 */
export function rollingAverage(data, windowDays = 7) {
  if (!data || data.length === 0) return [];
  return data.map((point, i) => {
    const pointDate = new Date(point.date);
    const windowStart = new Date(pointDate);
    windowStart.setDate(windowStart.getDate() - windowDays + 1);
    const windowData = data.filter(d => {
      const d_ = new Date(d.date);
      return d_ >= windowStart && d_ <= pointDate;
    });
    const avg = windowData.reduce((s, d) => s + d.value, 0) / windowData.length;
    return { date: point.date, value: avg };
  });
}
