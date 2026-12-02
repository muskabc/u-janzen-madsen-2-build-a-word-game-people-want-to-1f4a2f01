// Vowel Void — entry point. Deals a game, wires input, runs the clock, and
// repaints after every change. With ?shot=start|play|end&seed=N in the address
// it stages that exact scene instead (the clock frozen), which is how the
// screenshots in screenshots/ were taken: real play, posed by the same rules.

import { PHASE_PLAY, PHASE_REVEAL, advanceAfterReveal, createGame, tickClock } from './state.js';
import { renderGame } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = Number(params.get('seed'));
const seed = Number.isInteger(seedParam) && seedParam > 0 ? seedParam : Math.floor(Math.random() * 1_000_000_000);

const game = createGame(seed);
const repaint = () => renderGame(game);

/** A fresh game in the same object, so the wired listeners keep working. */
function restart() {
  Object.assign(game, createGame(Math.floor(Math.random() * 1_000_000_000)));
  repaint();
}

if (shot) {
  stageShot(game, shot);
  repaint();
} else {
  bindInput(game, repaint, restart);
  repaint();
  // The heartbeat: drain the clock while playing, linger on each reveal.
  let revealSeconds = 0;
  setInterval(() => {
    if (game.phase === PHASE_PLAY) {
      tickClock(game, 0.1);
      repaint();
    } else if (game.phase === PHASE_REVEAL) {
      revealSeconds += 0.1;
      if (revealSeconds >= 1.6) {
        revealSeconds = 0;
        advanceAfterReveal(game);
        repaint();
      }
    } else {
      revealSeconds = 0;
    }
  }, 100);
}
