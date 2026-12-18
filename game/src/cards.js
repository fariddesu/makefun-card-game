// Card catalog, circus suit definitions, rival profiles, and deterministic PRNG for SEESAW SHOWDOWN.

export const SUITS = {
  strongman: {
    id: 'strongman',
    label: 'STRONGMAN',
    color: '#D62828',
    tint: '#FDEAEA',
    shape: 'barbell',
    role: 'Heavy Tilt Weight',
  },
  cannon: {
    id: 'cannon',
    label: 'CANNON',
    color: '#D9820B',
    tint: '#FEF4DC',
    shape: 'cannon',
    role: 'Direct Blast & Tilt',
  },
  net: {
    id: 'net',
    label: 'SAFETY NET',
    color: '#0F8B8D',
    tint: '#E4F7F7',
    shape: 'net',
    role: 'Heal & Brace',
  },
};

// 24 distinct weighted circus cards (8 per suit) — exact same stats & costs as v1.
export const CARD_CATALOG = [
  // STRONGMAN (8 cards) — Heavy seesaw tilt pushers, dangerous to pass!
  { id: 'ir-1', name: 'Kettlebell', suit: 'strongman', cost: 1, weight: 2, damage: 1, heal: 0, shield: 0 },
  { id: 'ir-2', name: 'Iron Barbell', suit: 'strongman', cost: 1, weight: 3, damage: 0, heal: 0, shield: 0 },
  { id: 'ir-3', name: 'Bicep Slam', suit: 'strongman', cost: 1, weight: 2, damage: 2, heal: 0, shield: 0 },
  { id: 'ir-4', name: 'Dumbbell Drop', suit: 'strongman', cost: 1, weight: 3, damage: 1, heal: 0, shield: 0 },
  { id: 'ir-5', name: 'Strong Stance', suit: 'strongman', cost: 1, weight: 2, damage: 0, heal: 0, shield: 2 },
  { id: 'ir-6', name: 'Heavy Lift', suit: 'strongman', cost: 2, weight: 4, damage: 2, heal: 0, shield: 0 },
  { id: 'ir-7', name: 'Jumbo Barbell', suit: 'strongman', cost: 2, weight: 3, damage: 3, heal: 0, shield: 0 },
  { id: 'ir-8', name: 'Titan Weight', suit: 'strongman', cost: 2, weight: 5, damage: 0, heal: 0, shield: 0 },

  // CANNON (8 cards) — Direct HP blasts + seesaw tilt
  { id: 'sp-1', name: 'Pop Shot', suit: 'cannon', cost: 1, weight: 1, damage: 2, heal: 0, shield: 0 },
  { id: 'sp-2', name: 'Fuse Blast', suit: 'cannon', cost: 1, weight: 1, damage: 3, heal: 0, shield: 0 },
  { id: 'sp-3', name: 'Brass Cannon', suit: 'cannon', cost: 1, weight: 2, damage: 3, heal: 0, shield: 0 },
  { id: 'sp-4', name: 'Confetti Boom', suit: 'cannon', cost: 1, weight: 2, damage: 2, heal: 0, shield: 0 },
  { id: 'sp-5', name: 'Showstopper', suit: 'cannon', cost: 1, weight: 1, damage: 2, heal: 1, shield: 0 },
  { id: 'sp-6', name: 'Trick Shot', suit: 'cannon', cost: 1, weight: 0, damage: 4, heal: 0, shield: 0 },
  { id: 'sp-7', name: 'Mega Salvo', suit: 'cannon', cost: 2, weight: 2, damage: 5, heal: 0, shield: 0 },
  { id: 'sp-8', name: 'Grand Finale', suit: 'cannon', cost: 2, weight: 3, damage: 4, heal: 0, shield: 0 },

  // SAFETY NET (8 cards) — Sustain, shield, and controlled counter-tilt
  { id: 'va-1', name: 'Rope Catch', suit: 'net', cost: 1, weight: 1, damage: 0, heal: 2, shield: 1 },
  { id: 'va-2', name: 'Trapeze Bar', suit: 'net', cost: 1, weight: 1, damage: 1, heal: 0, shield: 3 },
  { id: 'va-3', name: 'Tumble Roll', suit: 'net', cost: 1, weight: 2, damage: 0, heal: 2, shield: 0 },
  { id: 'va-4', name: 'Springboard', suit: 'net', cost: 1, weight: 1, damage: 1, heal: 2, shield: 0 },
  { id: 'va-5', name: 'Safety Mesh', suit: 'net', cost: 1, weight: 0, damage: 0, heal: 2, shield: 3 },
  { id: 'va-6', name: 'Vault Pad', suit: 'net', cost: 1, weight: 2, damage: 0, heal: 1, shield: 2 },
  { id: 'va-7', name: 'Big-Top Net', suit: 'net', cost: 2, weight: 2, damage: 0, heal: 4, shield: 3 },
  { id: 'va-8', name: 'Spotter Crew', suit: 'net', cost: 2, weight: 3, damage: 1, heal: 3, shield: 2 },
];

export const RIVALS = [
  {
    index: 1,
    id: 'clown',
    name: 'Rookie Clown',
    title: 'Rival 1/3 · Heavy Strongman Act',
    maxHp: 20,
    startScale: 0,
    strongmanBias: 1.3,
    cannonBias: 0.9,
  },
  {
    index: 2,
    id: 'ringmaster',
    name: 'Ringmaster',
    title: 'Rival 2/3 · Cannon Tactician',
    maxHp: 20,
    startScale: -1,
    strongmanBias: 1.1,
    cannonBias: 1.35,
  },
  {
    index: 3,
    id: 'trapeze',
    name: 'Flying Trapeze Ace',
    title: 'Rival 3/3 · Big-Top Champion',
    maxHp: 20,
    startScale: -2,
    strongmanBias: 1.35,
    cannonBias: 1.35,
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
