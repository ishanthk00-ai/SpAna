import { useMemo } from 'react';
import { formatPace } from '../utils/pace';
import { gradeToNum } from '../utils/grades';
import { groupByWeek, getThisWeekSessions, getLastWeekSessions, calculateStreak } from '../utils/dates';

export function useStats(sessions) {
  return useMemo(() => {
    const runs = sessions.filter(s => s.type === 'run');
    const climbs = sessions.filter(s => s.type === 'climb');
    const swims = sessions.filter(s => s.type === 'swim');

    const thisWeek = getThisWeekSessions(sessions);
    const lastWeek = getLastWeekSessions(sessions);

    // This week stats
    const thisWeekCount = thisWeek.length;
    const lastWeekCount = lastWeek.length;
    const weekCountChange = lastWeekCount === 0 ? 100 : ((thisWeekCount - lastWeekCount) / lastWeekCount) * 100;

    const thisWeekRPE = thisWeek.length > 0
      ? thisWeek.reduce((s, x) => s + (x.perceived_effort || 0), 0) / thisWeek.length
      : 0;
    const lastWeekRPE = lastWeek.length > 0
      ? lastWeek.reduce((s, x) => s + (x.perceived_effort || 0), 0) / lastWeek.length
      : 0;
    const rpeChange = lastWeekRPE === 0 ? 0 : ((thisWeekRPE - lastWeekRPE) / lastWeekRPE) * 100;

    const streak = calculateStreak(sessions);

    // Run stats
    const totalRunKm = runs.reduce((s, r) => s + (r.distance_km || 0), 0);
    const bestRunPace = runs.length > 0
      ? Math.min(...runs.map(r => r.avg_pace_min_per_km || Infinity))
      : null;
    const avgRunRPE = runs.length > 0
      ? runs.reduce((s, r) => s + (r.perceived_effort || 0), 0) / runs.length
      : 0;

    // Climb stats
    const allProblems = climbs.flatMap(c => c.problems || []);
    const sentProblems = allProblems.filter(p => p.sent);
    const topGradeNum = sentProblems.length > 0
      ? Math.max(...sentProblems.map(p => gradeToNum(p.grade)))
      : -1;
    const topGrade = topGradeNum >= 0 ? `V${topGradeNum}` : '–';

    // Swim stats
    const totalSwimM = swims.reduce((s, w) => s + (w.distance_m || 0), 0);
    const bestSwimPace = swims.length > 0
      ? Math.min(...swims.map(w => w.avg_pace_min_per_100m || Infinity))
      : null;
    const avgSwimRPE = swims.length > 0
      ? swims.reduce((s, w) => s + (w.perceived_effort || 0), 0) / swims.length
      : 0;

    // Weekly grouped data for charts
    const weeklyData = groupByWeek(sessions);

    return {
      thisWeek: {
        count: thisWeekCount,
        countChange: weekCountChange,
        rpe: thisWeekRPE,
        rpeChange,
      },
      lastWeek: {
        count: lastWeekCount,
        rpe: lastWeekRPE,
      },
      streak,
      run: {
        total: runs.length,
        totalKm: totalRunKm,
        bestPace: bestRunPace,
        avgRPE: avgRunRPE,
        last: runs[runs.length - 1] || null,
      },
      climb: {
        total: climbs.length,
        topGrade,
        totalSent: sentProblems.length,
        totalAttempted: allProblems.length,
        last: climbs[climbs.length - 1] || null,
      },
      swim: {
        total: swims.length,
        totalM: totalSwimM,
        bestPace: bestSwimPace,
        avgRPE: avgSwimRPE,
        last: swims[swims.length - 1] || null,
      },
      weeklyData,
    };
  }, [sessions]);
}
