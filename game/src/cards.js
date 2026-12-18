// Card catalog, suit definitions, rival profiles, and deterministic PRNG for COUNTERWEIGHT.

export const SUITS = {
  iron: {
    id: 'iron',
    label: 'IRON',
    color: '#D9381E',
    tint: '#FDECE8',
    shape: 'square',
    role: 'Heavy Scale Shift',
  },
  spark: {
    id: 'spark',
    label: 'SPARK',
    color: '#C88A12',
    tint: '#FDF5DF',
    shape: 'bolt',
    role: 'Direct Strike & Shift',
  },
  valve: {
    id: 'valve',
    label: 'VALVE',
    color: '#1B56C6',
    tint: '#E8F0FD',
    shape: 'ring',
    role: 'Heal & Brace',
  },
};

// 24 distinct weighted cards (8 per suit) with 1 ACT or 2 ACT cost.
export const CARD_CATALOG = [
  // IRON (8 cards) — Heavy scale pushers, dangerous to pass!
  { id: 'ir-1', name: 'Rivet', suit: 'iron', cost: 1, weight: 2, damage: 1, heal: 0, shield: 0 },
  { id: 'ir-2', name: 'Ingot', suit: 'iron', cost: 1, weight: 3, damage: 0, heal: 0, shield: 0 },
  { id: 'ir-3', name: 'Piston', suit: 'iron', cost: 1, weight: 2, damage: 2, heal: 0, shield: 0 },
  { id: 'ir-4', name: 'Plummet', suit: 'iron', cost: 1, weight: 3, damage: 1, heal: 0, shield: 0 },
  { id: 'ir-5', name: 'Counterbar', suit: 'iron', cost: 1, weight: 2, damage: 0, heal: 0, shield: 2 },
  { id: 'ir-6', name: 'Flywheel', suit: 'iron', cost: 2, weight: 4, damage: 2, heal: 0, shield: 0 },
  { id: 'ir-7', name: 'Anvil', suit: 'iron', cost: 2, weight: 3, damage: 3, heal: 0, shield: 0 },
  { id: 'ir-8', name: 'Deadweight', suit: 'iron', cost: 2, weight: 5, damage: 0, heal: 0, shield: 0 },

  // SPARK (8 cards) — Fast direct HP pressure + moderate scale tilt
  { id: 'sp-1', name: 'Relay', suit: 'spark', cost: 1, weight: 1, damage: 2, heal: 0, shield: 0 },
  { id: 'sp-2', name: 'Snapper', suit: 'spark', cost: 1, weight: 1, damage: 3, heal: 0, shield: 0 },
  { id: 'sp-3', name: 'Arc Coil', suit: 'spark', cost: 1, weight: 2, damage: 3, heal: 0, shield: 0 },
  { id: 'sp-4', name: 'Fuse', suit: 'spark', cost: 1, weight: 2, damage: 2, heal: 0, shield: 0 },
  { id: 'sp-5', name: 'Sparkplug', suit: 'spark', cost: 1, weight: 1, damage: 2, heal: 1, shield: 0 },
  { id: 'sp-6', name: 'Tripwire', suit: 'spark', cost: 1, weight: 0, damage: 4, heal: 0, shield: 0 },
  { id: 'sp-7', name: 'Capacitor', suit: 'spark', cost: 2, weight: 2, damage: 5, heal: 0, shield: 0 },
  { id: 'sp-8', name: 'Dynamo', suit: 'spark', cost: 2, weight: 3, damage: 4, heal: 0, shield: 0 },

  // VALVE (8 cards) — Sustain, shield, and controlled counter-weight
  { id: 'va-1', name: 'Gasket', suit: 'valve', cost: 1, weight: 1, damage: 0, heal: 2, shield: 1 },
  { id: 'va-2', name: 'Latch', suit: 'valve', cost: 1, weight: 1, damage: 1, heal: 0, shield: 3 },
  { id: 'va-3', name: 'Bleeder', suit: 'valve', cost: 1, weight: 2, damage: 0, heal: 2, shield: 0 },
  { id: 'va-4', name: 'Gauge', suit: 'valve', cost: 1, weight: 1, damage: 1, heal: 2, shield: 0 },
  { id: 'va-5', name: 'Damper', suit: 'valve', cost: 1, weight: 0, damage: 0, heal: 2, shield: 3 },
  { id: 'va-6', name: 'Spring', suit: 'valve', cost: 1, weight: 2, damage: 0, heal: 1, shield: 2 },
  { id: 'va-7', name: 'Baffle', suit: 'valve', cost: 2, weight: 2, damage: 0, heal: 4, shield: 3 },
  { id: 'va-8', name: 'Governor', suit: 'valve', cost: 2, weight: 3, damage: 1, heal: 3, shield: 2 },
];

export const RIVALS = [
  {
    index: 1,
    name: 'Brass Apprentice',
    title: 'Rival 1/3 · Heavy Iron Learner',
    maxHp: 20,
    startScale: 0,
    ironBias: 1.3,
    sparkBias: 0.9,
  },
  {
    index: 2,
    name: 'Clockmaker',
    title: 'Rival 2/3 · Precision Striker',
    maxHp: 20,
    startScale: -1,
    ironBias: 1.1,
    sparkBias: 1.35,
  },
  {
    index: 3,
    name: 'Grand Assayer',
    title: 'Rival 3/3 · Master of Counterweights',
    maxHp: 20,
    startScale: -2,
    ironBias: 1.35,
    sparkBias: 1.35,
  },
];

export function createRng(seed) {
  let s = (Number(seed) || 7) >>> 0;
  return function nextRandom() {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildShuffledDeck(rng) {
  const deck = CARD_CATALOG.map((card) => ({
    ...card,
    uid: card.id,
    passedFrom: null,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}
