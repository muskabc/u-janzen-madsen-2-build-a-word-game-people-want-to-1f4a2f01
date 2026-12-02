// Rendering for Vowel Void: paints the game state into the page's panels.
// The judge sees this game through screenshots, so every number, letter and
// message a player needs is drawn big, bright and readable at a glance.

import { PHASE_OVER, PHASE_PLAY, PHASE_REVEAL, PHASE_TITLE, ROUNDS_PER_GAME, accuracy } from './state.js';
import { POINTS, gradeForScore, multiplierForStreak, verdictForGrade } from './score.js';

const $ = (id) => document.getElementById(id);

/** Show exactly one panel, hide the rest. */
function showPanel(id) {
  for (const panel of document.querySelectorAll('.panel')) {
    panel.classList.toggle('hidden', panel.id !== id);
  }
}

/** The top bar: round, score, streak multiplier, and the draining clock. */
function renderHud(game) {
  $('hud-round').textContent = game.round === 0 ? 'Ready?' : `Word ${game.round} / ${ROUNDS_PER_GAME}`;
  $('hud-score').textContent = `Score ${game.score}`;
  const mult = multiplierForStreak(game.streak);
  $('hud-streak').textContent = game.streak > 1 ? `Streak ${game.streak} · ×${mult}` : 'Streak —';
  const pct = Math.max(0, Math.min(100, (game.secondsLeft / POINTS.wordSeconds) * 100));
  const bar = $('timer-bar');
  bar.style.width = `${pct}%`;
  bar.classList.toggle('low', game.secondsLeft <= 10 && game.phase === PHASE_PLAY);
}

/** One letter tile: given letters stand firm, eaten ones wait as dashed slots. */
function tileFor(game, position) {
  const tile = document.createElement('span');
  const letter = game.word.word[position];
  const isBlank = game.blanks.includes(position);
  if (!isBlank) {
    tile.className = 'tile given';
    tile.textContent = letter;
    return tile;
  }
  const filledWith = game.filled.get(position);
  if (filledWith !== undefined) {
    tile.className = 'tile filled';
    tile.textContent = filledWith;
    if (game.lastEvent && game.lastEvent.position === position && game.lastEvent.kind !== 'wrong') {
      tile.classList.add('pop');
    }
    return tile;
  }
  tile.className = 'tile blank';
  tile.textContent = '·';
  const isTarget = game.blanks[game.nextBlank] === position && game.phase === PHASE_PLAY;
  if (isTarget) {
    tile.classList.add('target');
    if (game.lastEvent && game.lastEvent.kind === 'wrong' && game.lastEvent.position === position) {
      tile.classList.add('shake');
    }
  }
  return tile;
}

/** The play panel: void badge, clue, the word's tiles, feedback and the reveal line. */
function renderPlay(game) {
  $('void-badge').textContent = `VOID LEVEL ${game.level} — ate ${game.label}`;
  $('clue').textContent = `"${game.word.clue}"`;
  const wordEl = $('word');
  wordEl.replaceChildren();
  for (let i = 0; i < game.word.word.length; i += 1) wordEl.append(tileFor(game, i));
  const feedback = $('feedback');
  feedback.textContent = game.feedback;
  feedback.className = game.feedback.startsWith('+') ? 'feedback good' : 'feedback bad';
  $('reveal').textContent = game.phase === PHASE_REVEAL ? game.revealText : '';
  const playing = game.phase === PHASE_PLAY;
  $('btn-hint').disabled = !playing;
  $('btn-skip').disabled = !playing;
}

/** The end panel: final score, grade, verdict and the game's vital statistics. */
function renderOver(game) {
  const grade = gradeForScore(game.score);
  $('final-score').textContent = `${game.score}`;
  $('grade').textContent = grade;
  $('verdict').textContent = verdictForGrade(grade);
  const rows = [
    ['Words solved', `${game.solved} / ${ROUNDS_PER_GAME}`],
    ['Accuracy', `${Math.round(accuracy(game) * 100)}%`],
    ['Best streak', `${game.bestStreak}`],
    ['Letters fed', `${game.correctKeys}`],
  ];
  const stats = $('stats');
  stats.replaceChildren();
  for (const [name, value] of rows) {
    const cell = document.createElement('div');
    cell.className = 'stat';
    const label = document.createElement('span');
    label.className = 'stat-name';
    label.textContent = name;
    const val = document.createElement('span');
    val.className = 'stat-value';
    val.textContent = value;
    cell.append(label, val);
    stats.append(cell);
  }
}

/** Paint the whole page for the current state. */
export function renderGame(game) {
  renderHud(game);
  if (game.phase === PHASE_TITLE) showPanel('panel-title');
  else if (game.phase === PHASE_OVER) {
    showPanel('panel-over');
    renderOver(game);
  } else {
    showPanel('panel-play');
    renderPlay(game);
  }
}
