import { v4 as uuidv4 } from 'uuid';
import { computeRunPace, computeSwimPace } from './pace';
import { computeTopGrade } from './grades';

// Helper to get a random float between min and max
function rand(min, max) {
  return Math.random() * (max - min) + min;
}

// Helper to get a random int
function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

// Helper: pick random element from array
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Helper: add days to a date
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function toISO(date) {
  return date.toISOString().split('T')[0];
}

const runTags = ['easy', 'tempo', 'intervals', 'long run', 'morning', 'evening'];
const runNotes = [
  'Felt strong today',
  'Easy aerobic, good form',
  'Legs a bit heavy',
  'Great weather, enjoyed it',
  'Hard effort, happy with pace',
  'Recovery run',
  'Breathing well, comfortable',
  'Pushed on last 2km',
  'Morning run before school',
  'Trail detour added some distance',
];

const climbLocations = ['Sourland Mountain', 'The Cliffs Gym', 'Delaware Water Gap', 'Local Gym', 'Red Rock Canyon'];
const climbNotes = [
  'Worked the crimpy project',
  'Good warm-up, strong finish',
  'Forearms pumped',
  'Nailed the crux sequence',
  'Tried to flash the V3, no luck',
  'Smooth movement today',
  'Campus board warm-up then problems',
  'Focused on footwork',
  'New problem sets, exciting!',
  'Rest day project attempts only',
];

const swimNotes = [
  'Recovery swim',
  'Technique drills',
  'Good distance session',
  'Focused on breathing rhythm',
  'Mixed strokes to loosen up',
  'Pushed pace on last 400m',
  'Easy laps, light effort',
  'Fast intervals today',
  'Morning session, felt fresh',
];

const strokes = ['freestyle', 'backstroke', 'breaststroke', 'mixed'];

/**
 * Generate realistic seed data for Jan–Mar 2025
 */
export function generateSeedData() {
  const sessions = [];
  const start = new Date('2025-01-06'); // First Monday of Jan 2025
  const end = new Date('2025-03-31');

  let current = new Date(start);
  let weekCount = 0;

  while (current <= end) {
    // Each week: ~3 runs, ~2 climbs, ~1-2 swims
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(current, i));

    // Runs: Mon/Wed/Fri or some variation
    const runDays = [0, 2, 4]; // Mon, Wed, Fri
    runDays.forEach(dayIdx => {
      if (weekDays[dayIdx] > end) return;
      const distance = parseFloat(rand(4, 12).toFixed(1));
      // Progression: pace improves slightly over time
      const basePace = 6.0 - weekCount * 0.03;
      const pace = parseFloat((basePace + rand(-0.5, 0.5)).toFixed(2));
      const duration = parseFloat((distance * Math.max(pace, 4.3)).toFixed(1));
      const rpe = randInt(5, 9);
      const tags = [pick(runTags), ...(Math.random() > 0.5 ? [pick(runTags)] : [])].filter((v, i, a) => a.indexOf(v) === i);

      sessions.push({
        id: uuidv4(),
        type: 'run',
        date: toISO(weekDays[dayIdx]),
        distance_km: distance,
        duration_min: duration,
        avg_pace_min_per_km: parseFloat((duration / distance).toFixed(2)),
        perceived_effort: rpe,
        notes: pick(runNotes),
        tags,
      });
    });

    // Climbs: Tue and Thu
    const climbDays = [1, 3];
    climbDays.forEach((dayIdx, ci) => {
      if (ci === 1 && Math.random() > 0.75) return; // Skip second climb ~25% of weeks
      if (weekDays[dayIdx] > end) return;

      // Grade progression: start V1-V2, end V3-V4
      const maxGradeNum = Math.min(4, Math.floor(1 + weekCount / 5));
      const problems = [];
      const problemCount = randInt(4, 8);
      for (let p = 0; p < problemCount; p++) {
        const gradeNum = randInt(0, maxGradeNum);
        const grade = `V${gradeNum}`;
        const attempts = randInt(1, 8);
        const sent = gradeNum <= maxGradeNum - 1 ? true : Math.random() > 0.4;
        problems.push({ grade, attempts, sent });
      }

      const sentProblems = problems.filter(p => p.sent);
      const topGrade = sentProblems.length > 0
        ? `V${Math.max(...sentProblems.map(p => parseInt(p.grade.slice(1))))}`
        : null;

      sessions.push({
        id: uuidv4(),
        type: 'climb',
        date: toISO(weekDays[dayIdx]),
        location: pick(climbLocations),
        problems,
        top_grade_sent: topGrade,
        session_duration_min: randInt(60, 120),
        perceived_effort: randInt(6, 9),
        notes: pick(climbNotes),
      });
    });

    // Swims: Sat (and sometimes Sun)
    const swimDayIdx = 5;
    if (weekDays[swimDayIdx] <= end) {
      const distanceM = randInt(800, 2000);
      const duration = parseFloat(rand(20, 55).toFixed(1));
      const pace = parseFloat(((duration / distanceM) * 100).toFixed(2));

      sessions.push({
        id: uuidv4(),
        type: 'swim',
        date: toISO(weekDays[swimDayIdx]),
        distance_m: distanceM,
        duration_min: duration,
        avg_pace_min_per_100m: pace,
        stroke: pick(strokes),
        perceived_effort: randInt(5, 8),
        notes: pick(swimNotes),
      });

      // Sometimes add Sunday swim too
      if (Math.random() > 0.6 && weekDays[6] <= end) {
        const d2 = randInt(600, 1400);
        const dur2 = parseFloat(rand(18, 40).toFixed(1));
        sessions.push({
          id: uuidv4(),
          type: 'swim',
          date: toISO(weekDays[6]),
          distance_m: d2,
          duration_min: dur2,
          avg_pace_min_per_100m: parseFloat(((dur2 / d2) * 100).toFixed(2)),
          stroke: pick(strokes),
          perceived_effort: randInt(4, 7),
          notes: pick(swimNotes),
        });
      }
    }

    weekCount++;
    current = addDays(current, 7);
  }

  return sessions.sort((a, b) => a.date.localeCompare(b.date));
}
