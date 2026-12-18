// Boot, input wiring, and deterministic ?shot= preset runner for COUNTERWEIGHT.

import {
  advanceToNextRival,
  createMatch,
  createShotPreset,
  createTitleGame,
  resolveTurn,
  toggleStageCard,
} from './engine.js';
import { renderTable } from './render.js';
import {
  playCardSelect,
  playDefeatThud,
  playPassCards,
  playScaleClack,
  playVictoryChime,
  toggleMute,
} from './sound.js';

const appEl = document.getElementById('app');
const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedParam = Number(params.get('seed')) || 7;

let gameState = shotParam
  ? createShotPreset(shotParam, seedParam)
  : createTitleGame(seedParam);

let showRulesModal = false;

function render() {
  renderTable(appEl, gameState, showRulesModal);
  wireDomEvents();
}

function handleStartGame() {
  playCardSelect();
  gameState = createMatch(0, 0, seedParam);
  showRulesModal = false;
  render();
}

function handleStageIndex(idx) {
  const res = toggleStageCard(gameState, idx);
  if (res.ok) {
    playCardSelect();
    render();
  }
}

function handleLockTurn() {
  if (gameState.phase !== 'play' || gameState.stagedIndices.length === 0) return;
  resolveTurn(gameState);
  if (gameState.phase === 'win' || gameState.phase === 'rival_clear') {
    playVictoryChime();
  } else if (gameState.phase === 'loss') {
    playDefeatThud();
  } else {
    playScaleClack(gameState.scale);
    playPassCards();
  }
  render();
}

function handleNextRival() {
  if (gameState.phase !== 'rival_clear') return;
  playCardSelect();
  gameState = advanceToNextRival(gameState);
  render();
}

function wireDomEvents() {
  const btnStart = document.getElementById('btn-start');
  if (btnStart) btnStart.addEventListener('click', handleStartGame);

  const btnRestartEnd = document.getElementById('btn-restart-end');
  if (btnRestartEnd) btnRestartEnd.addEventListener('click', handleStartGame);

  const btnRestart = document.getElementById('btn-restart');
  if (btnRestart) btnRestart.addEventListener('click', handleStartGame);

  const btnNextRival = document.getElementById('btn-next-rival');
  if (btnNextRival) btnNextRival.addEventListener('click', handleNextRival);

  const btnLock = document.getElementById('btn-lock');
  if (btnLock) btnLock.addEventListener('click', handleLockTurn);

  const btnMute = document.getElementById('btn-mute');
  if (btnMute) {
    btnMute.addEventListener('click', () => {
      toggleMute();
      render();
    });
  }

  const btnRules = document.getElementById('btn-rules');
  if (btnRules) {
    btnRules.addEventListener('click', () => {
      showRulesModal = !showRulesModal;
      render();
    });
  }

  const btnCloseRules = document.getElementById('btn-close-rules');
  if (btnCloseRules) {
    btnCloseRules.addEventListener('click', () => {
      showRulesModal = false;
      render();
    });
  }

  document.querySelectorAll('[data-card-index]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number(el.getAttribute('data-card-index'));
      handleStageIndex(idx);
    });
  });
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') {
    if (gameState.phase === 'play') {
      showRulesModal = !showRulesModal;
      render();
    }
    return;
  }
  if (key === 'escape' && showRulesModal) {
    showRulesModal = false;
    render();
    return;
  }
  if (key === 'r') {
    handleStartGame();
    return;
  }
  if (gameState.phase === 'title' && (key === 'enter' || key === ' ')) {
    event.preventDefault();
    handleStartGame();
    return;
  }
  if (gameState.phase === 'rival_clear' && (key === 'enter' || key === ' ')) {
    event.preventDefault();
    handleNextRival();
    return;
  }
  if ((gameState.phase === 'win' || gameState.phase === 'loss') && (key === 'enter' || key === ' ')) {
    event.preventDefault();
    handleStartGame();
    return;
  }
  if (gameState.phase === 'play' && !showRulesModal) {
    if (['1', '2', '3', '4'].includes(key)) {
      handleStageIndex(Number(key) - 1);
      return;
    }
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      handleLockTurn();
    }
  }
});

render();
