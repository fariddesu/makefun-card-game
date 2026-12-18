// Rival AI decision-making and face-up telegraph selection for COUNTERWEIGHT.

const MAX_ACTIONS = 2;

function scorePlaySet(cards, state, rivalProfile) {
  let weightSum = 0;
  let damageSum = 0;
  let healSum = 0;
  let shieldSum = 0;
  for (const card of cards) {
    weightSum += card.weight * rivalProfile.strongmanBias;
    damageSum += card.damage * rivalProfile.cannonBias;
    healSum += card.heal;
    shieldSum += card.shield;
  }
  if (cards.length === 2) {
    if (cards[0].suit === cards[1].suit) {
      weightSum += 1;
      shieldSum += 1;
    } else {
      damageSum += 2;
    }
  }
  const projectedScale = state.scale - weightSum;
  const collapseBonus = projectedScale <= -10 ? 100 : 0;
  const lethalBonus = state.playerHp - damageSum <= 0 ? 90 : 0;
  const urgency = state.scale >= 5 ? weightSum * 2.2 : 0;
  const healWeight = state.rivalHp <= 9 ? healSum * 1.8 : healSum * 0.6;
  return collapseBonus + lethalBonus + urgency + weightSum * 2.1 + damageSum * 1.6 + healWeight + shieldSum * 0.8;
}

/** Pick the rival's optimal 1-2 card play within 2 ACT, anchored by the telegraphed card when possible. */
export function chooseRivalPlays(state) {
  const hand = state.rivalHand;
  if (hand.length === 0) return [];
  const rivalProfile = state.rival;
  const anchorIdx = Math.min(state.rivalTelegraphIndex, hand.length - 1);
  const candidates = [];

  for (let i = 0; i < hand.length; i++) {
    if (hand[i].cost <= MAX_ACTIONS) candidates.push([i]);
    for (let j = i + 1; j < hand.length; j++) {
      if (hand[i].cost + hand[j].cost <= MAX_ACTIONS) candidates.push([i, j]);
    }
  }
  if (candidates.length === 0) return [0];

  // Prefer combinations that include the face-up telegraphed card so the player can read and counter it.
  let best = candidates[0];
  let bestScore = -Infinity;
  for (const combo of candidates) {
    const includesAnchor = combo.includes(anchorIdx) ? 4.5 : 0;
    const score = scorePlaySet(combo.map((idx) => hand[idx]), state, rivalProfile) + includesAnchor;
    if (score > bestScore) {
      bestScore = score;
      best = combo;
    }
  }
  return best;
}

/** Choose which card in the rival's 4-card hand is revealed face-up as next turn's telegraphed intent. */
export function pickTelegraphIndex(hand, state) {
  if (hand.length === 0) return 0;
  let bestIdx = 0;
  let bestImpact = -Infinity;
  for (let i = 0; i < hand.length; i++) {
    const card = hand[i];
    const impact = card.weight * 2 + card.damage * 1.5 + (state.scale >= 4 ? card.weight : 0);
    if (impact > bestImpact) {
      bestImpact = impact;
      bestIdx = i;
    }
  }
  return bestIdx;
}
