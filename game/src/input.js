// Input for Vowel Void: the keyboard feeds letters to the void, the mouse
// works the buttons. Every action funnels through the state machine, then
// asks for a repaint, so what the player sees is always the true state.

import { PHASE_OVER, PHASE_PLAY, PHASE_TITLE, skipWord, startGame, typeLetter, useHint } from './state.js';

/** Wire keyboard and buttons to `game`; `repaint` redraws after each action. */
export function bindInput(game, repaint, restart) {
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (game.phase === PHASE_TITLE && (event.key === 'Enter' || event.key === ' ')) {
      startGame(game);
      repaint();
      return;
    }
    if (game.phase === PHASE_OVER && event.key === 'Enter') {
      restart();
      return;
    }
    if (game.phase !== PHASE_PLAY) return;
    if (/^[a-zA-Z]$/.test(event.key)) {
      typeLetter(game, event.key);
      repaint();
    }
  });

  document.getElementById('btn-start').addEventListener('click', () => {
    if (game.phase === PHASE_TITLE) {
      startGame(game);
      repaint();
    }
  });
  document.getElementById('btn-hint').addEventListener('click', () => {
    useHint(game);
    repaint();
  });
  document.getElementById('btn-skip').addEventListener('click', () => {
    skipWord(game);
    repaint();
  });
  document.getElementById('btn-again').addEventListener('click', restart);
}
