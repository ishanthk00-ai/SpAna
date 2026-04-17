import { startOfWeek, format, parseISO, differenceInCalendarDays, subDays, isValid } from 'date-fns';

/**
 * Group sessions by ISO week start (Monday)
 * Returns array of { weekStart: Date, sessions: [] }
 */
export function groupByWeek(sessions) {
  const map = new Map();
  sessions.forEach(s => {
    const d = parseISO(s.date);
    if (!isValid(d)) return;
    const week = startOfWeek(d, { weekStartsOn: 1 });
    const key = format(week, 'yyyy-MM-dd');
    if (!map.has(key)) map.set(key, { weekStart: week, sessions: [] });
    map.get(key).sessions.push(s);
  });
  return Array.from(map.values()).sort((a, b) => a.weekStart - b.weekStart);
}

/**
 * Get last N weeks as array of week-start dates (newest last)
 */
export function getLastNWeeks(n = 8) {
  const result = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = subDays(today, i * 7);
    result.push(startOfWeek(d, { weekStartsOn: 1 }));
  }
  return result;
}

/**
 * Calculate current streak: consecutive calendar days with >= 1 session
 * Counts backward from today
 */
export function calculateStreak(sessions) {
  if (!sessions || sessions.length === 0) return 0;
  const sessionDates = new Set(sessions.map(s => s.date));
  let streak = 0;
  let current = new Date();
  // Check if today or yesterday has a session to start streak
  const todayStr = format(current, 'yyyy-MM-dd');
  const yestStr = format(subDays(current, 1), 'yyyy-MM-dd');
  if (!sessionDates.has(todayStr) && !sessionDates.has(yestStr)) return 0;
  if (!sessionDates.has(todayStr)) current = subDays(current, 1);

  while (true) {
    const dateStr = format(current, 'yyyy-MM-dd');
    if (sessionDates.has(dateStr)) {
      streak++;
      current = subDays(current, 1);
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Format date string "2025-04-14" to "Apr 14"
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = parseISO(dateStr);
  if (!isValid(d)) return dateStr;
  return format(d, 'MMM d');
}

/**
 * Format date string to "Apr 14, 2025" if year differs from current
 */
export function formatDateFull(dateStr) {
  if (!dateStr) return '';
  const d = parseISO(dateStr);
  if (!isValid(d)) return dateStr;
  const currentYear = new Date().getFullYear();
  if (d.getFullYear() !== currentYear) return format(d, 'MMM d, yyyy');
  return format(d, 'MMM d');
}

/**
 * Get sessions from the current week (Mon-Sun)
 */
export function getThisWeekSessions(sessions) {
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  return sessions.filter(s => {
    const d = parseISO(s.date);
    return isValid(d) && d >= weekStart;
  });
}

/**
 * Get sessions from last week
 */
export function getLastWeekSessions(sessions) {
  const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const lastWeekStart = subDays(thisWeekStart, 7);
  return sessions.filter(s => {
    const d = parseISO(s.date);
    return isValid(d) && d >= lastWeekStart && d < thisWeekStart;
  });
}
