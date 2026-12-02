// Screenshot scenes behind ?shot=start|play|end. Each one plays the real state
// machine forward — typing real letters through typeLetter — so the frame is
// exactly what a player's game looks like, and the same seed always deals the
// same words, so the same frame comes back every time.

import { PHASE_PLAY, advanceAfterReveal, expectedLetter, skipWord, startGame, timeOut, typeLetter, useHint } from './state.js';

/** Type the letters that solve the current word, with `secondsLeft` on the clock. */
function solveCurrentWord(game, secondsLeft) {
  game.secondsLeft = secondsLeft;
  while (game.phase === PHASE_PLAY) {
    const want = expectedLetter(game);
    if (want === null) break;
    typeLetter(game, want);
  }
}

/** Type `count` correct letters of the current word, then stop mid-word. */
function typeSomeLetters(game, count) {
  for (let i = 0; i < count && game.phase === PHASE_PLAY; i += 1) {
    const want = expectedLetter(game);
    if (want === null) break;
    typeLetter(game, want);
  }
}

/** A wrong letter for the current slot: any letter that is not the wanted one. */
function wrongLetterFor(game) {
  const want = expectedLetter(game);
  return want === 'Q' ? 'Z' : 'Q';
}

/**
 * Set `game` to the named scene. start: the title screen with the rules.
 * play: round 3 under way, two letters fed, streak alive, clock at 21s.
 * end: a full game played out — 8 solved, 1 skipped, 1 timed out — at the tally.
 */
export function stageShot(game, name) {
  if (name !== 'play' && name !== 'end') return game; // start: title, untouched
  startGame(game);
  if (name === 'play') {
    solveCurrentWord(game, 18);
    advanceAfterReveal(game);
    solveCurrentWord(game, 14);
    advanceAfterReveal(game);
    typeSomeLetters(game, 2);
    game.secondsLeft = 21;
    return game;
  }
  // end: play the whole game with a few human blemishes for honest statistics.
  for (let round = 1; round <= 10; round += 1) {
    if (round === 2 || round === 7) typeLetter(game, wrongLetterFor(game));
    if (round === 5) skipWord(game);
    else if (round === 8) timeOut(game);
    else {
      if (round === 9) useHint(game);
      solveCurrentWord(game, 9 + round);
    }
    advanceAfterReveal(game);
  }
  return game;
}
