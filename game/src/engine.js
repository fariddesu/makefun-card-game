// Pure deterministic game state machine for COUNTERWEIGHT.

import { buildShuffledDeck, CARD_CATALOG, createRng, RIVALS, SUITS } from './cards.js';
import { chooseRivalPlays, pickTelegraphIndex } from './ai.js';

export const HAND_SIZE = 4;
export const MAX_ACTIONS = 2;
export const SCALE_LIMIT = 10;

function cloneCard(card, passedFrom = null) {
  return { ...card, passedFrom };
}

function drawUpToHand(deck, discard, hand, rng) {
  while (hand.length < HAND_SIZE) {
    if (deck.length === 0) {
      if (discard.length === 0) break;
      while (discard.length > 0) {
        deck.push(discard.pop());
      }
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = deck[i];
        deck[i] = deck[j];
        deck[j] = tmp;
      }
    }
    const next = deck.pop();
    if (!next) break;
    next.passedFrom = null;
    hand.push(next);
  }
}

export function createMatch(rivalIndex = 0, carryScore = 0, seed = 7) {
  const rng = createRng(seed + rivalIndex * 101);
  const rival = RIVALS[rivalIndex] ?? RIVALS[0];
  const deck = buildShuffledDeck(rng);
  const playerHand = [];
  const rivalHand = [];
  drawUpToHand(deck, [], playerHand, rng);
  drawUpToHand(deck, [], rivalHand, rng);

  const state = {
    phase: 'play', // 'title' | 'play' | 'rival_clear' | 'win' | 'loss'
    seed,
    rng,
    rivalIndex,
    rival,
    round: 1,
    totalRounds: 1,
    score: carryScore,
    playerHp: 20,
    playerMaxHp: 20,
    playerShield: 0,
    rivalHp: rival.maxHp,
    rivalMaxHp: rival.maxHp,
    rivalShield: 0,
    scale: rival.startScale, // -10 (loss) .. +10 (win)
    deck,
    discard: [],
    playerHand,
    rivalHand,
    stagedIndices: [],
    rivalTelegraphIndex: 0,
    lastLog: `${rival.name} leaps onto the Big-Top seesaw! Stage 1-2 cards; unplayed cards pass to Rival!`,
    endReason: '',
    passedCountLastTurn: 0,
  };
  state.rivalTelegraphIndex = pickTelegraphIndex(state.rivalHand, state);
  return state;
}

export function createTitleGame(seed = 7) {
  const state = createMatch(0, 0, seed);
  state.phase = 'title';
  return state;
}

export function getStagedCost(state) {
  return state.stagedIndices.reduce((sum, idx) => sum + (state.playerHand[idx]?.cost ?? 0), 0);
}

export function toggleStageCard(state, index) {
  if (state.phase !== 'play') return { ok: false, reason: 'not-playing' };
  if (index < 0 || index >= state.playerHand.length) return { ok: false, reason: 'invalid' };
  const existingPos = state.stagedIndices.indexOf(index);
  if (existingPos !== -1) {
    state.stagedIndices.splice(existingPos, 1);
    return { ok: true, action: 'unstaged' };
  }
  const card = state.playerHand[index];
  const currentCost = getStagedCost(state);
  if (currentCost + card.cost > MAX_ACTIONS) {
    return { ok: false, reason: 'actions-full' };
  }
  state.stagedIndices.push(index);
  return { ok: true, action: 'staged' };
}

export function previewStagedOutcome(state) {
  const stagedCards = state.stagedIndices.map((idx) => state.playerHand[idx]).filter(Boolean);
  let weight = 0;
  let damage = 0;
  let heal = 0;
  let shield = 0;
  for (const c of stagedCards) {
    weight += c.weight;
    damage += c.damage;
    heal += c.heal;
    shield += c.shield;
  }
  let comboLabel = '';
  if (stagedCards.length === 2) {
    if (stagedCards[0].suit === stagedCards[1].suit) {
      weight += 1;
      shield += 1;
      comboLabel = 'ACT MATCH: +1 Tilt, +1 Shield';
    } else {
      damage += 2;
      comboLabel = 'DOUBLE ACT: +2 Bonus DMG';
    }
  }
  const projectedScale = Math.max(-SCALE_LIMIT, Math.min(SCALE_LIMIT, state.scale + weight));
  const unplayedCount = Math.max(0, state.playerHand.length - stagedCards.length);
  return {
    stagedCards,
    usedCost: getStagedCost(state),
    weight,
    damage,
    heal,
    shield,
    comboLabel,
    projectedScale,
    unplayedCount,
    willCollapseWin: state.scale + weight >= SCALE_LIMIT,
    willLethalWin: state.rivalHp - damage <= 0,
  };
}

export function resolveTurn(state) {
  if (state.phase !== 'play') return state;
  if (state.stagedIndices.length === 0) {
    state.lastLog = 'Stage at least 1 card before locking your turn!';
    return state;
  }

  const preview = previewStagedOutcome(state);
  const stagedSet = new Set(state.stagedIndices);
  const playerPlayed = [];
  const playerKept = [];
  state.playerHand.forEach((card, idx) => {
    if (stagedSet.has(idx)) playerPlayed.push(card);
    else playerKept.push(card);
  });

  // 1. Apply Player cards
  state.playerShield = preview.shield;
  state.playerHp = Math.min(state.playerMaxHp, state.playerHp + preview.heal);
  const dmgToRival = Math.max(0, preview.damage - state.rivalShield);
  state.rivalShield = Math.max(0, state.rivalShield - preview.damage);
  state.rivalHp = Math.max(0, state.rivalHp - dmgToRival);
  state.scale = Math.max(-SCALE_LIMIT, Math.min(SCALE_LIMIT, state.scale + preview.weight));
  state.score += preview.weight * 35 + dmgToRival * 40 + (preview.comboLabel ? 60 : 0);

  for (const c of playerPlayed) state.discard.push(cloneCard(c, null));

  // Check immediate win before Rival acts
  if (state.scale >= SCALE_LIMIT || state.rivalHp <= 0) {
    return finishRivalVictory(state, state.scale >= SCALE_LIMIT ? 'RIVAL LAUNCHED (+10/10)' : 'RIVAL HP DEPLETED (0/20)');
  }

  // 2. Apply Rival cards
  const rivalPlayIndices = chooseRivalPlays(state);
  const rivalSet = new Set(rivalPlayIndices);
  const rivalPlayed = [];
  const rivalKept = [];
  state.rivalHand.forEach((card, idx) => {
    if (rivalSet.has(idx)) rivalPlayed.push(card);
    else rivalKept.push(card);
  });

  let rWeight = 0;
  let rDamage = 0;
  let rHeal = 0;
  let rShield = 0;
  for (const c of rivalPlayed) {
    rWeight += c.weight;
    rDamage += c.damage;
    rHeal += c.heal;
    rShield += c.shield;
    state.discard.push(cloneCard(c, null));
  }
  if (rivalPlayed.length === 2) {
    if (rivalPlayed[0].suit === rivalPlayed[1].suit) {
      rWeight += 1;
      rShield += 1;
    } else {
      rDamage += 2;
    }
  }

  state.rivalShield = rShield;
  state.rivalHp = Math.min(state.rivalMaxHp, state.rivalHp + rHeal);
  const dmgToPlayer = Math.max(0, rDamage - state.playerShield);
  state.playerShield = Math.max(0, state.playerShield - rDamage);
  state.playerHp = Math.max(0, state.playerHp - dmgToPlayer);
  state.scale = Math.max(-SCALE_LIMIT, Math.min(SCALE_LIMIT, state.scale - rWeight));

  if (state.scale <= -SCALE_LIMIT || state.playerHp <= 0) {
    state.phase = 'loss';
    state.endReason = state.scale <= -SCALE_LIMIT ? 'YOU LAUNCHED (-10/10)' : 'PLAYER HP DEPLETED (0/20)';
    state.lastLog = `${state.rival.name} played ${rivalPlayed.map((c) => c.name).join(' + ')} and launched you off the plank!`;
    state.stagedIndices = [];
    return state;
  }

  // 3. Core Hook Exchange: Unplayed cards pass to the opposite hand!
  const nextPlayerHand = rivalKept.map((c) => cloneCard(c, 'rival')).slice(0, HAND_SIZE);
  const nextRivalHand = playerKept.map((c) => cloneCard(c, 'player')).slice(0, HAND_SIZE);
  drawUpToHand(state.deck, state.discard, nextPlayerHand, state.rng);
  drawUpToHand(state.deck, state.discard, nextRivalHand, state.rng);

  state.playerHand = nextPlayerHand;
  state.rivalHand = nextRivalHand;
  state.stagedIndices = [];
  state.round += 1;
  state.totalRounds += 1;
  state.passedCountLastTurn = playerKept.length;
  state.rivalTelegraphIndex = pickTelegraphIndex(state.rivalHand, state);

  const pNames = playerPlayed.map((c) => c.name).join(' + ');
  const rNames = rivalPlayed.map((c) => c.name).join(' + ');
  state.lastLog = `You played ${pNames}; ${playerKept.length} unplayed passed to Rival. Rival played ${rNames} (${dmgToPlayer} dmg, -${rWeight} tilt).`;
  return state;
}

function finishRivalVictory(state, reason) {
  state.score += 300 + state.playerHp * 15;
  state.stagedIndices = [];
  if (state.rivalIndex >= RIVALS.length - 1) {
    state.phase = 'win';
    state.endReason = reason;
    state.lastLog = `All 3 Rivals defeated! ${reason}.`;
  } else {
    state.phase = 'rival_clear';
    state.endReason = reason;
    state.lastLog = `${state.rival.name} defeated (${reason})! Advance to next Rival.`;
  }
  return state;
}

export function advanceToNextRival(state) {
  const nextIdx = state.rivalIndex + 1;
  const carriedTotalRounds = state.totalRounds;
  const next = createMatch(nextIdx, state.score, state.seed);
  next.totalRounds = carriedTotalRounds + 1;
  return next;
}

function findCard(id) {
  return cloneCard(CARD_CATALOG.find((c) => c.id === id) ?? CARD_CATALOG[0], null);
}

/** Deterministic state presets matching Phase 0 planned screenshots and real card definitions. */
export function createShotPreset(shot, seed = 7) {
  if (shot === 'title') return createTitleGame(seed);

  if (shot === 'crisis') {
    const state = createMatch(1, 840, seed);
    state.phase = 'play';
    state.round = 4;
    state.totalRounds = 4;
    state.playerHp = 11;
    state.rivalHp = 7;
    state.playerShield = 2;
    state.rivalShield = 0;
    state.scale = 7;
    state.playerHand = [
      findCard('ir-7'), // Anvil: 2 ACT, +3 Scale, 3 DMG -> pushes +7 to +10 COLLAPSE!
      findCard('sp-3'), // Arc Coil: 1 ACT, +2 Scale, 3 DMG
      findCard('va-5'), // Damper: 1 ACT, +0 Scale, +2 HP, +3 SHD
      findCard('ir-2'), // Ingot: 1 ACT, +3 Scale (passed danger!)
    ];
    state.playerHand[1].passedFrom = 'rival';
    state.rivalHand = [
      findCard('ir-4'),
      findCard('sp-2'),
      findCard('va-3'),
      findCard('sp-3'), // Telegraphed face-up
    ];
    state.rivalHand[0].passedFrom = 'player';
    state.rivalHand[2].passedFrom = 'player';
    state.rivalTelegraphIndex = 3;
    state.stagedIndices = [0]; // Staged Jumbo Barbell (+3 -> +10 Rival Launched!)
    state.lastLog = 'Staged Jumbo Barbell (+3 Tilt): Tilt hits +10 RIVAL LAUNCHED! Remaining 3 cards pass to Ringmaster.';
    return state;
  }

  if (shot === 'win') {
    const state = createMatch(2, 1420, seed);
    state.phase = 'win';
    state.round = 6;
    state.totalRounds = 14;
    state.playerHp = 14;
    state.rivalHp = 0;
    state.scale = 10;
    state.endReason = 'RIVAL LAUNCHED (+10/10)';
    state.lastLog = 'Flying Trapeze Ace launched sky-high! All 3 Rivals defeated in 6 rounds.';
    return state;
  }

  if (shot === 'loss') {
    const state = createMatch(1, 680, seed);
    state.phase = 'loss';
    state.round = 5;
    state.totalRounds = 9;
    state.playerHp = 0;
    state.rivalHp = 9;
    state.scale = -10;
    state.endReason = 'YOU LAUNCHED (-10/10)';
    state.lastLog = 'Your passed Titan Weight slammed the plank and launched you to -10/10!';
    return state;
  }

  return createTitleGame(seed);
}

export { SUITS };
