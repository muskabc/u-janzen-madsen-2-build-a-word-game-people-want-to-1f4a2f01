// The game state machine for Vowel Void: title, playing a word, the brief reveal
// after a word ends, and the final tally. Rendering and input live elsewhere;
// every rule that changes the score or the phase is decided here.

import { dealWords } from './words.js';
import { blankPositions, voidLabel, voidLevelForRound } from './voids.js';
import { POINTS, multiplierForStreak } from './score.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_REVEAL = 'reveal';
export const PHASE_OVER = 'over';

export const ROUNDS_PER_GAME = 10;

/** A fresh game at the title screen, words dealt from `seed`. */
export function createGame(seed) {
  return {
    phase: PHASE_TITLE,
    seed,
    deck: dealWords(seed, ROUNDS_PER_GAME),
    round: 0, // 1-based once play starts
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    correctKeys: 0,
    wrongKeys: 0,
    word: null, // the current { word, clue }
    blanks: [], // sorted positions the void ate
    filled: new Map(), // position -> letter the player put there
    nextBlank: 0, // index into blanks: the slot the next keypress aims at
    level: 1,
    label: '',
    secondsLeft: POINTS.wordSeconds,
    feedback: '', // last event, shown under the word
    lastEvent: null, // { kind, position } for one-shot animations
    revealText: '',
  };
}

/** Move from the title screen into round 1. */
export function startGame(game) {
  game.round = 1;
  beginRound(game);
  return game;
}

/** Set up the current round's word: deal it, let the void eat, reset the clock. */
export function beginRound(game) {
  const entry = game.deck[game.round - 1];
  game.word = entry;
  game.level = voidLevelForRound(game.round);
  game.label = voidLabel(entry.word, game.level);
  game.blanks = [...blankPositions(entry.word, game.level)].sort((a, b) => a - b);
  game.filled = new Map();
  game.nextBlank = 0;
  game.secondsLeft = POINTS.wordSeconds;
  game.feedback = '';
  game.lastEvent = null;
  game.phase = PHASE_PLAY;
}

/** The letter the player must type next, or null when the word is whole. */
export function expectedLetter(game) {
  if (game.nextBlank >= game.blanks.length) return null;
  return game.word.word[game.blanks[game.nextBlank]];
}

function addScore(game, delta) {
  game.score = Math.max(0, game.score + delta);
}

/**
 * One keypress of `letter` during play. Right letters land in their slot with
 * points and streak; wrong ones cost points and break the streak. Returns the
 * event kind so the renderer can animate: 'correct', 'wrong', 'solved' or null.
 */
export function typeLetter(game, letter) {
  if (game.phase !== PHASE_PLAY) return null;
  const want = expectedLetter(game);
  if (want === null) return null;
  const ch = letter.toUpperCase();
  if (ch === want) {
    const position = game.blanks[game.nextBlank];
    game.filled.set(position, ch);
    game.nextBlank += 1;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.correctKeys += 1;
    const gained = POINTS.correctLetter * multiplierForStreak(game.streak);
    addScore(game, gained);
    game.feedback = `+${gained}`;
    game.lastEvent = { kind: 'correct', position };
    if (game.nextBlank >= game.blanks.length) {
      finishWord(game, true);
      return 'solved';
    }
    return 'correct';
  }
  game.wrongKeys += 1;
  game.streak = 0;
  addScore(game, POINTS.wrongLetter);
  game.feedback = `${POINTS.wrongLetter} — not ${ch}`;
  game.lastEvent = { kind: 'wrong', position: game.blanks[game.nextBlank] };
  return 'wrong';
}

/** Spend points to reveal the next missing letter. Returns false when none is left. */
export function useHint(game) {
  if (game.phase !== PHASE_PLAY) return false;
  const want = expectedLetter(game);
  if (want === null) return false;
  const position = game.blanks[game.nextBlank];
  game.filled.set(position, want);
  game.nextBlank += 1;
  addScore(game, POINTS.hint);
  game.feedback = `Hint: ${want} (${POINTS.hint})`;
  game.lastEvent = { kind: 'hint', position };
  if (game.nextBlank >= game.blanks.length) finishWord(game, true);
  return true;
}

/** Give up on the current word: no bonus, streak gone, the answer is revealed. */
export function skipWord(game) {
  if (game.phase !== PHASE_PLAY) return;
  game.streak = 0;
  finishWord(game, false);
}

/** The clock ran out on the current word. */
export function timeOut(game) {
  if (game.phase !== PHASE_PLAY) return;
  game.streak = 0;
  finishWord(game, false);
}

/** Close out a word: bank the time bonus when solved, then show the reveal. */
function finishWord(game, solvedIt) {
  if (solvedIt) {
    game.solved += 1;
    const bonus = Math.ceil(game.secondsLeft) * POINTS.timeBonusPerSecond;
    addScore(game, bonus);
    game.revealText = `Solved! Time bonus +${bonus}`;
  } else {
    game.revealText = `The word was ${game.word.word}`;
  }
  // Fill every slot so the reveal shows the whole word.
  for (const position of game.blanks) game.filled.set(position, game.word.word[position]);
  game.phase = PHASE_REVEAL;
}

/** After the reveal: next round, or the final tally when the deck is done. */
export function advanceAfterReveal(game) {
  if (game.phase !== PHASE_REVEAL) return;
  if (game.round >= ROUNDS_PER_GAME) {
    game.phase = PHASE_OVER;
    return;
  }
  game.round += 1;
  beginRound(game);
}

/** Tick the clock down by `dt` seconds; returns true when time just ran out. */
export function tickClock(game, dt) {
  if (game.phase !== PHASE_PLAY) return false;
  game.secondsLeft = Math.max(0, game.secondsLeft - dt);
  if (game.secondsLeft <= 0) {
    timeOut(game);
    return true;
  }
  return false;
}

/** Typing accuracy over the whole game, 0..1 (1 before any keypress). */
export function accuracy(game) {
  const total = game.correctKeys + game.wrongKeys;
  return total === 0 ? 1 : game.correctKeys / total;
}
