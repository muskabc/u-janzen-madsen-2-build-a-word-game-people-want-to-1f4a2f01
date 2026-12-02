// Scoring rules for Vowel Void, in one place so the numbers on screen always
// match the numbers the game actually awards.

export const POINTS = {
  correctLetter: 100, // per letter typed right, before the streak multiplier
  wrongLetter: -25, // per wrong keypress
  hint: -50, // reveal the next missing letter
  timeBonusPerSecond: 5, // awarded for each second left when a word is finished
  wordSeconds: 30, // the clock each word gets
};

/** The score multiplier a streak of correct letters has earned. */
export function multiplierForStreak(streak) {
  if (streak >= 8) return 3;
  if (streak >= 4) return 2;
  return 1;
}

/** The letter grade for a finished game's score. */
export function gradeForScore(score) {
  if (score >= 4500) return 'S';
  if (score >= 3500) return 'A';
  if (score >= 2500) return 'B';
  if (score >= 1500) return 'C';
  return 'D';
}

/** A one-line verdict shown under the grade on the end screen. */
export function verdictForGrade(grade) {
  if (grade === 'S') return 'The void bows to you.';
  if (grade === 'A') return 'The void went hungry.';
  if (grade === 'B') return 'The void nibbled, but you held.';
  if (grade === 'C') return 'The void ate well today.';
  return 'The void feasted. Rematch?';
}
