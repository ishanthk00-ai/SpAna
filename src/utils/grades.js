// V-grade mapping utilities

const GRADES = ['V0', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8', 'V9', 'V10'];

export function gradeToNum(grade) {
  const idx = GRADES.indexOf(grade);
  return idx === -1 ? 0 : idx;
}

export function numToGrade(num) {
  if (num < 0) return 'V0';
  if (num >= GRADES.length) return 'V10';
  return GRADES[num];
}

export function getAllGrades() {
  return GRADES;
}

/**
 * Get highest grade sent from a problems array
 */
export function computeTopGrade(problems) {
  if (!problems || problems.length === 0) return 'V0';
  const sentProblems = problems.filter(p => p.sent);
  if (sentProblems.length === 0) return null;
  const maxNum = Math.max(...sentProblems.map(p => gradeToNum(p.grade)));
  return numToGrade(maxNum);
}
