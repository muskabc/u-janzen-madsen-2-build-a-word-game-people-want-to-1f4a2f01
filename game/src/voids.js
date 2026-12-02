// The void: which letters of a word get eaten, round by round.
// The void grows as the game goes on — that escalation is the game's twist:
//   level 1 (rounds 1-2):  the vowels are gone
//   level 2 (rounds 3-4):  the vowels and the word's commonest consonant are gone
//   level 3 (rounds 5-6):  every second letter is gone
//   level 4 (rounds 7-8):  only the first and last letters survive
//   level 5 (rounds 9-10): only the first letter survives — the clue does the work

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/** The void level for a 1-based round number, 1 (gentle) to 5 (merciless). */
export function voidLevelForRound(round) {
  if (round <= 2) return 1;
  if (round <= 4) return 2;
  if (round <= 6) return 3;
  if (round <= 8) return 4;
  return 5;
}

/** The consonant that appears most often in `word` (first one wins a tie), or null. */
export function commonestConsonant(word) {
  const counts = new Map();
  let best = null;
  let bestCount = 0;
  for (const ch of word) {
    if (VOWELS.has(ch)) continue;
    const n = (counts.get(ch) ?? 0) + 1;
    counts.set(ch, n);
    if (n > bestCount) {
      best = ch;
      bestCount = n;
    }
  }
  return best;
}

/**
 * The set of letter positions the void eats from `word` at `level`.
 * Always leaves at least one letter standing and eats at least one.
 */
export function blankPositions(word, level) {
  const blanks = new Set();
  const last = word.length - 1;
  if (level === 1) {
    for (let i = 0; i < word.length; i += 1) if (VOWELS.has(word[i])) blanks.add(i);
  } else if (level === 2) {
    const extra = commonestConsonant(word);
    for (let i = 0; i < word.length; i += 1) {
      if (VOWELS.has(word[i]) || word[i] === extra) blanks.add(i);
    }
  } else if (level === 3) {
    for (let i = 1; i < word.length; i += 2) blanks.add(i);
  } else if (level === 4) {
    for (let i = 1; i < last; i += 1) blanks.add(i);
  } else {
    for (let i = 1; i < word.length; i += 1) blanks.add(i);
  }
  if (blanks.size === 0) blanks.add(last);
  if (blanks.size === word.length) blanks.delete(0);
  return blanks;
}

/** The short on-screen name of what the void ate, e.g. "vowels + T". */
export function voidLabel(word, level) {
  if (level === 1) return 'the vowels';
  if (level === 2) return `the vowels + ${commonestConsonant(word) ?? '?'}`;
  if (level === 3) return 'every second letter';
  if (level === 4) return 'all but first & last';
  return 'all but the first letter';
}
