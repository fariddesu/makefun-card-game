// Illustrated Big-Top Circus DOM & SVG renderer for SEESAW SHOWDOWN.

import { SUITS } from './cards.js';
import { MAX_ACTIONS, previewStagedOutcome, SCALE_LIMIT } from './engine.js';
import { isMuted } from './sound.js';

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Colorful triangular bunting flags stretched across top corners of the big-top tent. */
function renderBuntingBanner() {
  const colors = ['#D62828', '#F4A900', '#0F8B8D', '#FFFDF7', '#D62828', '#F4A900', '#0F8B8D'];
  let flags = '';
  for (let i = 0; i < 24; i++) {
    const x = i * 54;
    const fill = colors[i % colors.length];
    flags += `<polygon points="${x},0 ${x + 50},0 ${x + 25},20" fill="${fill}" stroke="#1B1410" stroke-width="2"/>`;
  }
  return `<svg class="bunting-strip" viewBox="0 0 1280 24" preserveAspectRatio="none" aria-hidden="true">${flags}</svg>`;
}

/** Small suit badge icon in card header. */
export function suitBadgeSvg(suitKey, size = 16) {
  if (suitKey === 'strongman') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="6" width="5" height="12" rx="1.5" fill="#FFFDF7" stroke="#1B1410" stroke-width="2"/>
      <rect x="17" y="6" width="5" height="12" rx="1.5" fill="#FFFDF7" stroke="#1B1410" stroke-width="2"/>
      <rect x="7" y="10" width="10" height="4" fill="#FFE082" stroke="#1B1410" stroke-width="1.6"/>
    </svg>`;
  }
  if (suitKey === 'cannon') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4,15 L15,6 L20,10 L10,19 Z" fill="#1B1410"/>
      <circle cx="9" cy="18" r="4" fill="#FFFDF7" stroke="#1B1410" stroke-width="2"/>
      <polygon points="18,4 20,2 22,5 20,7" fill="#D62828"/>
    </svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="3" fill="#FFFDF7" stroke="#1B1410" stroke-width="2"/>
    <path d="M5,8 L19,16 M19,8 L5,16 M12,5 L12,19" stroke="#0F8B8D" stroke-width="2"/>
  </svg>`;
}

/** Large illustrated card emblem (barbell, cannon, or safety net). */
export function cardArtSvg(suitKey, compact = false) {
  const w = compact ? 54 : 74;
  const h = compact ? 34 : 46;
  if (suitKey === 'strongman') {
    return `<svg width="${w}" height="${h}" viewBox="0 0 90 54" aria-hidden="true">
      <ellipse cx="45" cy="48" rx="34" ry="4.5" fill="#EAD7B0"/>
      <rect x="22" y="23" width="46" height="8" rx="3" fill="#E09F1F" stroke="#1B1410" stroke-width="2.6"/>
      <rect x="5" y="12" width="11" height="30" rx="3" fill="#D62828" stroke="#1B1410" stroke-width="2.6"/>
      <rect x="16" y="7" width="11" height="40" rx="3" fill="#2B211B" stroke="#1B1410" stroke-width="2.6"/>
      <rect x="63" y="7" width="11" height="40" rx="3" fill="#2B211B" stroke="#1B1410" stroke-width="2.6"/>
      <rect x="74" y="12" width="11" height="30" rx="3" fill="#D62828" stroke="#1B1410" stroke-width="2.6"/>
      <line x1="20" y1="12" x2="20" y2="26" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="67" y1="12" x2="67" y2="26" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  }
  if (suitKey === 'cannon') {
    return `<svg width="${w}" height="${h}" viewBox="0 0 90 54" aria-hidden="true">
      <ellipse cx="42" cy="48" rx="32" ry="4.5" fill="#EAD7B0"/>
      <g transform="rotate(-18 36 32)">
        <path d="M12,24 L62,17 L64,34 L14,38 Z" fill="#2B211B" stroke="#1B1410" stroke-width="2.6"/>
        <rect x="24" y="20" width="7" height="17" fill="#E09F1F" stroke="#1B1410" stroke-width="2"/>
        <rect x="46" y="18" width="7" height="17" fill="#E09F1F" stroke="#1B1410" stroke-width="2"/>
      </g>
      <circle cx="32" cy="37" r="11" fill="#E09F1F" stroke="#1B1410" stroke-width="2.6"/>
      <circle cx="32" cy="37" r="4" fill="#FFFDF7" stroke="#1B1410" stroke-width="2"/>
      <polygon points="67,14 75,6 76,15 86,13 78,21 85,28 74,25 69,31 69,22 61,18" fill="#D62828" stroke="#1B1410" stroke-width="1.8"/>
      <circle cx="74" cy="18" r="4.5" fill="#FFE082"/>
    </svg>`;
  }
  return `<svg width="${w}" height="${h}" viewBox="0 0 90 54" aria-hidden="true">
    <ellipse cx="45" cy="48" rx="36" ry="4.5" fill="#EAD7B0"/>
    <rect x="9" y="8" width="7" height="39" rx="2.5" fill="#D62828" stroke="#1B1410" stroke-width="2.4"/>
    <rect x="74" y="8" width="7" height="39" rx="2.5" fill="#D62828" stroke="#1B1410" stroke-width="2.4"/>
    <path d="M16,14 Q45,28 74,14 L74,36 Q45,46 16,36 Z" fill="#0F8B8D" stroke="#1B1410" stroke-width="2.6"/>
    <path d="M22,18 L36,38 M34,20 L48,40 M46,21 L60,39 M58,19 L70,36 M68,18 L54,39 M56,21 L42,40 M44,21 L30,39 M32,19 L20,35" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round"/>
    <circle cx="12.5" cy="8" r="4" fill="#E09F1F" stroke="#1B1410" stroke-width="2"/>
    <circle cx="77.5" cy="8" r="4" fill="#E09F1F" stroke="#1B1410" stroke-width="2"/>
  </svg>`;
}

/** Small illustrated character portrait for player & rivals (used on panels & rival cards). */
function characterFaceSvg(kind, size = 34) {
  if (kind === 'player') {
    // Headliner acrobat with golden headband & red collar
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="25" r="14" fill="#FFDAB9" stroke="#1B1410" stroke-width="2.5"/>
      <path d="M11,20 Q24,9 37,20 L37,15 Q24,5 11,15 Z" fill="#D62828" stroke="#1B1410" stroke-width="2"/>
      <rect x="12" y="16" width="24" height="4.5" fill="#E09F1F" stroke="#1B1410" stroke-width="1.6"/>
      <circle cx="19" cy="25" r="2.2" fill="#1B1410"/>
      <circle cx="29" cy="25" r="2.2" fill="#1B1410"/>
      <path d="M18,31 Q24,36 30,31" fill="none" stroke="#1B1410" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`;
  }
  if (kind === 'clown') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="10" cy="21" r="6" fill="#D62828" stroke="#1B1410" stroke-width="2"/>
      <circle cx="38" cy="21" r="6" fill="#D62828" stroke="#1B1410" stroke-width="2"/>
      <circle cx="24" cy="25" r="13.5" fill="#FFFDF7" stroke="#1B1410" stroke-width="2.4"/>
      <circle cx="19" cy="22" r="2.2" fill="#1B1410"/>
      <circle cx="29" cy="22" r="2.2" fill="#1B1410"/>
      <circle cx="24" cy="27" r="4" fill="#D62828" stroke="#1B1410" stroke-width="1.8"/>
      <path d="M17,32 Q24,37 31,32" fill="none" stroke="#1B1410" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  }
  if (kind === 'ringmaster') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <rect x="14" y="4" width="20" height="12" rx="2" fill="#1B1410"/>
      <rect x="14" y="12" width="20" height="3.5" fill="#D62828"/>
      <rect x="9" y="15" width="30" height="3.5" rx="1.5" fill="#1B1410"/>
      <circle cx="24" cy="28" r="12.5" fill="#FCD3B1" stroke="#1B1410" stroke-width="2.4"/>
      <circle cx="19.5" cy="25.5" r="2" fill="#1B1410"/>
      <circle cx="28.5" cy="25.5" r="2" fill="#1B1410"/>
      <path d="M15,31 Q20,28 24,31 Q28,28 33,31" fill="none" stroke="#1B1410" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }
  // Flying Trapeze Ace: teal domino mask & gold feather plume
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24,4 Q33,7 28,15 Q22,12 24,4 Z" fill="#E09F1F" stroke="#1B1410" stroke-width="2"/>
    <circle cx="24" cy="26" r="13" fill="#FFDAB9" stroke="#1B1410" stroke-width="2.4"/>
    <path d="M12,22 Q24,18 36,22 L35,28 Q24,25 13,28 Z" fill="#0F8B8D" stroke="#1B1410" stroke-width="2"/>
    <circle cx="19" cy="24.5" r="2" fill="#FFFDF7"/>
    <circle cx="29" cy="24.5" r="2" fill="#FFFDF7"/>
    <path d="M19,33 Q24,36 29,33" fill="none" stroke="#1B1410" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`;
}

/** Giant illustrated Big-Top Seesaw centerpiece with acrobats, weights, spotlights, and launch arcs. */
function renderBigTopSeesawSvg(tilt, previewTilt, rivalKind = 'ringmaster', mode = 'play') {
  // Positive tilt (+10 = RIVAL LAUNCHED): Player left end goes DOWN (heavy), Rival right end shoots UP!
  const angle = Math.max(-13, Math.min(13, -tilt * 1.3));
  const playerBlocks = Math.max(1, Math.min(4, Math.round(Math.max(0, tilt) / 2.5) + 1));
  const rivalBlocks = Math.max(1, Math.min(4, Math.round(Math.max(0, -tilt) / 2.5) + 1));

  const renderStackedWeights = (count, cx, fill) => {
    let out = '';
    for (let i = 0; i < count; i++) {
      const y = -18 - i * 10;
      out += `<rect x="${cx - 19}" y="${y}" width="38" height="9" rx="2.5" fill="${fill}" stroke="#1B1410" stroke-width="2.2"/>`;
      out += `<line x1="${cx - 13}" y1="${y + 4.5}" x2="${cx + 13}" y2="${y + 4.5}" stroke="#FFE082" stroke-width="1.6"/>`;
    }
    return out;
  };

  // Standing acrobat figure positioned relative to plank top (y = -8), or mid-air launched outside plank
  const renderAcrobat = (x, y, suitColor, accentColor, spin = 0) => `
      <g transform="translate(${x}, ${y}) rotate(${spin})">
        <!-- Legs -->
        <line x1="-5" y1="-2" x2="-9" y2="-16" stroke="#1B1410" stroke-width="4" stroke-linecap="round"/>
        <line x1="5" y1="-2" x2="9" y2="-16" stroke="#1B1410" stroke-width="4" stroke-linecap="round"/>
        <!-- Circus tunic body -->
        <polygon points="-10,-15 10,-15 13,-34 -13,-34" fill="${suitColor}" stroke="#1B1410" stroke-width="2.4"/>
        <line x1="-11" y1="-24" x2="11" y2="-24" stroke="${accentColor}" stroke-width="3"/>
        <!-- Raised arms -->
        <line x1="-12" y1="-32" x2="-22" y2="-45" stroke="#1B1410" stroke-width="3.6" stroke-linecap="round"/>
        <line x1="12" y1="-32" x2="22" y2="-45" stroke="#1B1410" stroke-width="3.6" stroke-linecap="round"/>
        <!-- Head -->
        <circle cx="0" cy="-44" r="10.5" fill="#FFDAB9" stroke="#1B1410" stroke-width="2.4"/>
        ${suitColor === '#0F8B8D' ? `<rect x="-8" y="-58" width="16" height="8" rx="1.5" fill="#1B1410"/><rect x="-11" y="-52" width="22" height="3" fill="#D62828"/>` : `<rect x="-10" y="-50" width="20" height="4" fill="#E09F1F" stroke="#1B1410" stroke-width="1.5"/>`}
        <circle cx="-3.5" cy="-44" r="1.7" fill="#1B1410"/>
        <circle cx="3.5" cy="-44" r="1.7" fill="#1B1410"/>
      </g>`;

  // Celebratory confetti + geometric burst shapes for win mode, motion arcs for loss mode
  const winConfetti = mode === 'win' ? `
    <g aria-hidden="true">
      <rect x="64" y="18" width="14" height="8" rx="2" fill="#D62828" transform="rotate(-24 64 18)" stroke="#1B1410" stroke-width="1.5"/>
      <rect x="148" y="32" width="14" height="8" rx="2" fill="#0F8B8D" transform="rotate(30 148 32)" stroke="#1B1410" stroke-width="1.5"/>
      <rect x="230" y="14" width="12" height="8" rx="2" fill="#E09F1F" transform="rotate(-14 230 14)" stroke="#1B1410" stroke-width="1.5"/>
      <rect x="498" y="16" width="14" height="8" rx="2" fill="#D62828" transform="rotate(22 498 16)" stroke="#1B1410" stroke-width="1.5"/>
      <rect x="688" y="102" width="14" height="8" rx="2" fill="#0F8B8D" transform="rotate(-28 688 102)" stroke="#1B1410" stroke-width="1.5"/>
      <rect x="540" y="34" width="13" height="8" rx="2" fill="#E09F1F" transform="rotate(18 540 34)" stroke="#1B1410" stroke-width="1.5"/>
      <polygon points="108,22 112,31 122,31 114,37 117,46 108,40 99,46 102,37 94,31 104,31" fill="#F4A900" stroke="#1B1410" stroke-width="1.8"/>
      <polygon points="562,14 566,23 576,23 568,29 571,38 562,32 553,38 556,29 548,23 558,23" fill="#F4A900" stroke="#1B1410" stroke-width="1.8"/>
      <polygon points="694,20 697,27 704,27 698,31 700,38 694,34 688,38 690,31 684,27 691,27" fill="#D62828" stroke="#1B1410" stroke-width="1.6"/>
      <path d="M565,58 Q610,20 644,58" fill="none" stroke="#D62828" stroke-width="3.6" stroke-dasharray="9 5" stroke-linecap="round"/>
      <path d="M582,70 Q620,38 648,72" fill="none" stroke="#E09F1F" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>
      <circle cx="190" cy="54" r="5" fill="#D62828"/>
      <circle cx="520" cy="50" r="5" fill="#0F8B8D"/>
    </g>` : '';

  const lossMotion = mode === 'loss' ? `
    <g aria-hidden="true">
      <path d="M188,62 Q144,20 112,58" fill="none" stroke="#D62828" stroke-width="4" stroke-dasharray="9 5" stroke-linecap="round"/>
      <path d="M174,74 Q136,40 108,74" fill="none" stroke="#E09F1F" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>
      <polygon points="68,24 72,32 80,32 74,37 76,45 68,40 60,45 62,37 56,32 64,32" fill="#E09F1F" stroke="#1B1410" stroke-width="1.8"/>
      <polygon points="184,18 187,25 194,25 188,29 190,36 184,32 178,36 180,29 174,25 181,25" fill="#D62828" stroke="#1B1410" stroke-width="1.6"/>
    </g>` : '';

  const projectionLabel = previewTilt !== tilt
    ? `<rect x="282" y="6" width="196" height="24" rx="12" fill="#D62828" stroke="#1B1410" stroke-width="2.2"/>
       <text x="380" y="22.5" text-anchor="middle" font-size="13" font-weight="900" fill="#FFFDF7">PROJECTED: ${previewTilt >= 0 ? '+' : ''}${previewTilt}/10</text>`
    : '';

  const rivalLaunched = mode === 'win';
  const playerLaunched = mode === 'loss';

  return `
  <svg class="scale-svg" viewBox="24 0 712 168" aria-label="Big-Top Seesaw at tilt ${tilt}">
    <!-- Stage Spotlight Beams -->
    <polygon points="110,0 240,0 440,168 250,168" fill="rgba(255, 214, 98, 0.28)"/>
    <polygon points="520,0 650,0 510,168 320,168" fill="rgba(255, 214, 98, 0.28)"/>
    <!-- Circus Ring Sawdust Floor -->
    <ellipse cx="380" cy="158" rx="345" ry="18" fill="#EFC879" stroke="#1B1410" stroke-width="2.6"/>
    <ellipse cx="380" cy="158" rx="310" ry="10" fill="#F6DC9D" stroke="#D62828" stroke-width="2" stroke-dasharray="14 10"/>
    ${winConfetti}
    ${lossMotion}
    ${projectionLabel}
    <!-- Striped Circus Pedestal Fulcrum -->
    <polygon points="338,154 422,154 402,102 358,102" fill="#D62828" stroke="#1B1410" stroke-width="3"/>
    <polygon points="366,154 394,154 388,102 372,102" fill="#FFFDF7" stroke="#1B1410" stroke-width="2"/>
    <rect x="316" y="148" width="128" height="10" rx="5" fill="#E09F1F" stroke="#1B1410" stroke-width="2.8"/>
    <!-- Thick Wooden Tilting Seesaw Plank -->
    <g transform="translate(380, 102) rotate(${angle})">
      <!-- Plank Wood Body -->
      <rect x="-245" y="-9" width="490" height="17" rx="6" fill="#B8641F" stroke="#1B1410" stroke-width="3.2"/>
      <rect x="-240" y="-6" width="480" height="5" rx="2" fill="#DD8D3F"/>
      <!-- End Pads -->
      <rect x="-242" y="-12" width="112" height="5" rx="2" fill="#D62828" stroke="#1B1410" stroke-width="1.8"/>
      <rect x="130" y="-12" width="112" height="5" rx="2" fill="#0F8B8D" stroke="#1B1410" stroke-width="1.8"/>
      <!-- Stacked Strongman Weights on Heavy Sides -->
      ${renderStackedWeights(playerBlocks, -148, '#D62828')}
      ${renderStackedWeights(rivalBlocks, 148, '#0F8B8D')}
      <!-- Standing Acrobats on Plank -->
      ${!playerLaunched ? renderAcrobat(-208, -8, '#D62828', '#FFE082', 0) : ''}
      ${!rivalLaunched ? renderAcrobat(208, -8, '#0F8B8D', '#FFE082', 0) : ''}
      <!-- Brass Fulcrum Pin -->
      <circle cx="0" cy="-1" r="13" fill="#E09F1F" stroke="#1B1410" stroke-width="3.2"/>
      <circle cx="0" cy="-1" r="5" fill="#FFFDF7" stroke="#1B1410" stroke-width="2"/>
    </g>
    <!-- Mid-Air Launched Acrobats (fully inside frame on Win/Loss) -->
    ${rivalLaunched ? renderAcrobat(648, 92, '#0F8B8D', '#FFE082', 36) : ''}
    ${playerLaunched ? renderAcrobat(108, 92, '#D62828', '#FFE082', -36) : ''}
  </svg>`;
}

function cardHeroText(card) {
  if (card.weight >= card.damage && card.weight >= card.heal) {
    return { text: `+${card.weight} TILT`, color: '#D62828' };
  }
  if (card.damage >= card.heal) {
    return { text: `${card.damage} DMG`, color: '#C97A0A' };
  }
  return { text: `+${card.heal} HP`, color: '#0F8B8D' };
}

function renderPlayerCard(card, idx, stagedOrder, canAfford) {
  const suit = SUITS[card.suit];
  const hero = cardHeroText(card);
  const isStaged = stagedOrder > 0;
  const cls = [
    'card',
    isStaged ? 'is-staged' : '',
    !isStaged && !canAfford ? 'is-locked-out' : '',
  ].filter(Boolean).join(' ');

  const subStats = [];
  if (card.weight > 0) subStats.push(`<span class="mini-pill">+${card.weight} Tilt</span>`);
  if (card.damage > 0) subStats.push(`<span class="mini-pill">${card.damage} DMG</span>`);
  if (card.heal > 0) subStats.push(`<span class="mini-pill">+${card.heal} HP</span>`);
  if (card.shield > 0) subStats.push(`<span class="mini-pill">+${card.shield} SHD</span>`);

  const footer = isStaged
    ? `<div class="card-footer staged">✓ STAGED #${stagedOrder}</div>`
    : `<div class="card-footer passes">→ PASSES TO RIVAL</div>`;

  const passedPill = card.passedFrom === 'rival'
    ? `<span class="passed-badge" style="position:absolute;top:33px;right:7px;">FROM RIVAL</span>`
    : '';

  return `
    <button class="${cls}" data-card-index="${idx}" type="button">
      <div class="card-banner" style="background:${suit.color};">
        <span class="suit-left">${suitBadgeSvg(card.suit, 16)} ${suit.label}</span>
        <span class="cost-pill">${card.cost} ACT</span>
      </div>
      <span class="card-key-hint">${idx + 1}</span>
      ${passedPill}
      <div class="card-body">
        <div class="card-art">${cardArtSvg(card.suit)}</div>
        <div class="card-name">${escapeHtml(card.name)}</div>
        <div class="card-hero-stat" style="color:${hero.color};">${hero.text}</div>
        <div class="card-sub-stats">${subStats.join('')}</div>
      </div>
      ${footer}
    </button>
  `;
}

function renderRivalHand(state) {
  const rivalKind = state.rival.id || 'ringmaster';
  return state.rivalHand.map((card, idx) => {
    if (idx === state.rivalTelegraphIndex) {
      const suit = SUITS[card.suit];
      const hero = cardHeroText(card);
      return `
        <div class="rival-card-face">
          <div class="card-banner" style="background:${suit.color};padding:3px 7px;font-size:11px;">
            <span class="suit-left">${suitBadgeSvg(card.suit, 14)} ${suit.label}</span>
            <span class="cost-pill">${card.cost} ACT</span>
          </div>
          <div class="card-body" style="padding:3px 6px;gap:1px;">
            <div class="card-art" style="height:34px;">${cardArtSvg(card.suit, true)}</div>
            <div class="card-name" style="font-size:14px;">${escapeHtml(card.name)}</div>
            <div class="card-hero-stat" style="font-size:19px;color:${hero.color};">${hero.text}</div>
            <div class="card-sub-stats">
              ${card.weight > 0 ? `<span class="mini-pill">-${card.weight} Tilt</span>` : ''}
              ${card.damage > 0 ? `<span class="mini-pill">${card.damage} DMG</span>` : ''}
            </div>
          </div>
          <div class="telegraph-pill">RIVAL NEXT PLAY</div>
        </div>
      `;
    }
    return `
      <div class="card-back">
        <div class="card-back-inner">
          <div class="card-back-face">${characterFaceSvg(rivalKind, 42)}</div>
          <div style="font-size:10.5px;font-weight:900;letter-spacing:0.06em;">BIG-TOP ACT</div>
          ${card.passedFrom === 'player' ? `<div class="passed-badge">PASSED BY YOU</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

export function renderTitleScreen(container) {
  container.innerHTML = `
    ${renderBuntingBanner()}
    <div class="screen-card">
      <div class="card-awning"></div>
      <div class="title-kicker">BIG-TOP CIRCUS CARD DUEL</div>
      <h1 class="title-h1">SEESAW SHOWDOWN</h1>
      <p class="title-sub">
        Tip the Big-Top Seesaw, Pass What You Hold · 24 Cards · 3 Rivals · ±10 Tilt
      </p>
      <div class="scope-row">
        <span class="scope-pill">24 Circus Cards</span>
        <span class="scope-pill">3 Suits (Strongman · Cannon · Safety Net)</span>
        <span class="scope-pill">3 Rivals</span>
        <span class="scope-pill">±10 Launch Tilt</span>
      </div>
      ${renderBigTopSeesawSvg(5, 5, 'ringmaster', 'play')}
      <div class="rules-grid">
        <div class="rule-box">
          <h3>${suitBadgeSvg('strongman', 18)} 1. Stage 1–2 Acts</h3>
          <p>Spend up to 2 Actions each turn to stack Strongman weights, fire Cannon blasts, or raise Safety Nets.</p>
        </div>
        <div class="rule-box">
          <h3>${suitBadgeSvg('cannon', 18)} 2. Unplayed Passes to Rival</h3>
          <p>Every card left unplayed in your 4-card hand passes straight to your Rival next turn—never hand them heavy weights!</p>
        </div>
        <div class="rule-box">
          <h3>${suitBadgeSvg('net', 18)} 3. Launch (+10) or KO (0 HP)</h3>
          <p>Push TILT to +10 (Rival Launched!) or drop all 3 Rivals to 0 HP to win. Fall to -10 or 0 HP and you launch out.</p>
        </div>
      </div>
      <div style="display:flex;gap:12px;align-items:center;">
        <button id="btn-start" class="btn btn-primary cta-big" type="button">PLAY SHOWDOWN [Enter]</button>
      </div>
      <div class="key-hints">Mouse: Click Cards & Lock Turn · Keyboard: [1-4] Stage · [Space] Lock Turn · [H] Rules · [R] Restart</div>
    </div>
  `;
}

export function renderEndScreen(container, state) {
  const isWin = state.phase === 'win';
  const banner = isWin
    ? `VICTORY — ALL 3 RIVALS LAUNCHED!`
    : `DEFEAT — ${escapeHtml(state.endReason)}`;

  const headline = isWin
    ? `${escapeHtml(state.rival.name)} Launched!`
    : `${escapeHtml(state.rival.name)} Launched You!`;

  container.innerHTML = `
    ${renderBuntingBanner()}
    <div class="screen-card">
      <div class="card-awning"></div>
      <div class="end-banner ${isWin ? 'win' : 'loss'}">${banner}</div>
      <h1 class="title-h1" style="font-size:44px;">${headline}</h1>
      <p class="title-sub">${escapeHtml(state.lastLog)}</p>
      ${renderBigTopSeesawSvg(state.scale, state.scale, state.rival.id, isWin ? 'win' : 'loss')}
      <div class="end-stats">
        <div class="end-stat">
          <div class="end-stat-label">FINAL SCORE</div>
          <div class="end-stat-val">${state.score.toLocaleString('en-US')}</div>
        </div>
        <div class="end-stat">
          <div class="end-stat-label">TILT</div>
          <div class="end-stat-val">${state.scale >= 0 ? '+' : ''}${state.scale}/10</div>
        </div>
        <div class="end-stat">
          <div class="end-stat-label">YOUR HP</div>
          <div class="end-stat-val">${state.playerHp}/20</div>
        </div>
        <div class="end-stat">
          <div class="end-stat-label">RIVAL HP (${state.rival.index}/3)</div>
          <div class="end-stat-val">${state.rivalHp}/20</div>
        </div>
      </div>
      <button id="btn-restart-end" class="btn btn-primary cta-big" type="button">PLAY AGAIN [Enter]</button>
    </div>
  `;
}

export function renderTable(container, state, showRulesModal) {
  if (state.phase === 'title') {
    renderTitleScreen(container);
    return;
  }
  if (state.phase === 'win' || state.phase === 'loss') {
    renderEndScreen(container, state);
    return;
  }

  const preview = previewStagedOutcome(state);
  const actionsLeft = MAX_ACTIONS - preview.usedCost;
  const meterPercent = ((state.scale + SCALE_LIMIT) / (SCALE_LIMIT * 2)) * 100;
  const scaleSign = state.scale >= 0 ? '+' : '';
  const rivalPct = Math.round((state.rivalHp / state.rivalMaxHp) * 100);
  const playerPct = Math.round((state.playerHp / state.playerMaxHp) * 100);

  const previewOutcomeText = preview.stagedCards.length === 0
    ? 'Click cards [1-4] to stage plays.'
    : preview.willCollapseWin
      ? `+${preview.weight} Tilt → +10 RIVAL LAUNCHED!`
      : `Tilt ${scaleSign}${state.scale} → ${preview.projectedScale >= 0 ? '+' : ''}${preview.projectedScale} · ${preview.damage} DMG`;

  const rivalClearModal = state.phase === 'rival_clear' ? `
    <div class="modal-backdrop">
      <div class="modal-card" style="text-align:center;align-items:center;">
        <div class="end-banner win">RIVAL ${state.rival.index}/3 CLEARED — ${escapeHtml(state.endReason)}</div>
        <h2 style="font-size:30px;font-weight:900;">${escapeHtml(state.rival.name)} Launched!</h2>
        <p style="font-weight:700;color:var(--ink-muted);">Score: ${state.score.toLocaleString('en-US')} · Next headliner steps onto the plank.</p>
        <button id="btn-next-rival" class="btn btn-primary cta-big" type="button">FACE RIVAL ${state.rival.index + 1}/3 [Enter]</button>
      </div>
    </div>
  ` : '';

  const rulesModal = showRulesModal ? `
    <div class="modal-backdrop" id="rules-backdrop">
      <div class="modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h2 style="font-size:24px;font-weight:900;">HOW TO PLAY SEESAW SHOWDOWN</h2>
          <button id="btn-close-rules" class="btn" type="button">CLOSE [H]</button>
        </div>
        <p style="font-weight:700;"><strong>The Core Hook:</strong> You hold 4 cards and have <strong>2 Actions</strong> per turn. Every unplayed card left in your hand passes straight into your Rival's hand next turn!</p>
        <p style="font-weight:700;"><strong>Win Conditions:</strong> Push the Big-Top Seesaw TILT to <strong>+10 (Rival Launched)</strong> OR drop the Rival's HP to <strong>0</strong>. Beat all 3 Rivals to win.</p>
        <p style="font-weight:700;"><strong>Suits:</strong> <span style="color:#D62828;">STRONGMAN</span> (Heavy Tilt), <span style="color:#C97A0A;">CANNON</span> (Direct DMG + Tilt), <span style="color:#0F8B8D;">SAFETY NET</span> (Heal + Shield). Play 2 matching suits for +1 Tilt/+1 Shield, or 2 different suits for +2 Bonus DMG!</p>
      </div>
    </div>
  ` : '';

  container.innerHTML = `
    ${renderBuntingBanner()}
    <header class="hud-bar">
      <div class="brand-group">
        <span class="brand-badge">SEESAW SHOWDOWN</span>
        <span class="rival-pill">RIVAL ${state.rival.index}/3 · ${escapeHtml(state.rival.name.toUpperCase())}</span>
      </div>
      <div class="hud-stats">
        <span class="stat-chip">ROUND<strong>${state.round}</strong></span>
        <span class="stat-chip">SCORE<strong>${state.score.toLocaleString('en-US')}</strong></span>
        <span class="stat-chip">ACTIONS<strong>${actionsLeft}/${MAX_ACTIONS}</strong></span>
        <span class="stat-chip">DECK<strong>${state.deck.length}</strong></span>
      </div>
      <div class="hud-actions">
        <button id="btn-mute" class="btn" type="button">${isMuted() ? 'SFX OFF' : 'SFX ON'}</button>
        <button id="btn-rules" class="btn" type="button">? RULES [H]</button>
        <button id="btn-restart" class="btn" type="button">RESTART [R]</button>
      </div>
    </header>

    <section class="table-row">
      <div class="fighter-panel is-rival">
        <div class="fighter-top">
          <div class="portrait-badge">${characterFaceSvg(state.rival.id, 34)}</div>
          <div class="fighter-meta">
            <div class="fighter-header">
              <span class="fighter-role">OPPONENT</span>
              <span class="shield-tag">SHD ${state.rivalShield}</span>
            </div>
            <div class="fighter-name">${escapeHtml(state.rival.name)}</div>
          </div>
        </div>
        <div class="hp-row">
          <div class="hp-big">${state.rivalHp}<span> / ${state.rivalMaxHp} HP</span></div>
        </div>
        <div class="hp-track"><div class="hp-fill rival" style="width:${rivalPct}%"></div></div>
      </div>

      <div class="rival-hand" aria-label="Opponent Hand">
        ${renderRivalHand(state)}
      </div>

      <div class="hook-panel">
        <div class="hook-badge">UNPLAYED PASSES TO RIVAL ↗</div>
        <div class="hook-text">Cards you leave unplayed from your 4-card hand pass to <strong>${escapeHtml(state.rival.name)}</strong> next turn!</div>
      </div>
    </section>

    <section class="scale-arena">
      <div class="scale-visual-wrap">
        <div class="scale-header-strip">
          <span class="scale-end-label left">-10 YOU LAUNCHED</span>
          <div class="scale-readout">TILT ${scaleSign}${state.scale} / 10</div>
          <span class="scale-end-label right">+10 RIVAL LAUNCHED</span>
        </div>
        ${renderBigTopSeesawSvg(state.scale, preview.projectedScale, state.rival.id, 'play')}
        <div class="scale-meter">
          <div class="meter-left"></div>
          <div class="meter-right"></div>
          <div class="meter-marker" style="left:${meterPercent}%;"></div>
        </div>
      </div>

      <div class="turn-preview-box">
        <div class="preview-title">STAGED TURN PREVIEW</div>
        <div class="preview-outcome">${escapeHtml(previewOutcomeText)}</div>
        ${preview.comboLabel ? `<div class="combo-pill">${escapeHtml(preview.comboLabel)}</div>` : ''}
        <div class="preview-pass-warning">
          <span>UNPLAYED TO RIVAL</span>
          <strong style="color:#D62828;font-size:15px;">${preview.unplayedCount} CARD${preview.unplayedCount === 1 ? '' : 'S'}</strong>
        </div>
      </div>
    </section>

    <section class="table-row">
      <div class="fighter-panel is-player">
        <div class="fighter-top">
          <div class="portrait-badge">${characterFaceSvg('player', 34)}</div>
          <div class="fighter-meta">
            <div class="fighter-header">
              <span class="fighter-role">PLAYER</span>
              <span class="shield-tag">SHD ${state.playerShield}</span>
            </div>
            <div class="fighter-name">You (Headliner)</div>
          </div>
        </div>
        <div class="hp-row">
          <div class="hp-big">${state.playerHp}<span> / ${state.playerMaxHp} HP</span></div>
        </div>
        <div class="hp-track"><div class="hp-fill player" style="width:${playerPct}%"></div></div>
      </div>

      <div class="player-hand" aria-label="Player Hand">
        ${state.playerHand.map((card, idx) => {
          const stagedOrder = state.stagedIndices.indexOf(idx) + 1;
          const canAfford = preview.usedCost + card.cost <= MAX_ACTIONS;
          return renderPlayerCard(card, idx, stagedOrder, canAfford);
        }).join('')}
      </div>

      <div class="turn-controls">
        <button id="btn-lock" class="btn btn-primary lock-btn" type="button" ${preview.stagedCards.length === 0 ? 'disabled' : ''}>
          LOCK TURN [Space]
        </button>
        <div class="stat-chip" style="text-align:center;">
          Play ${preview.stagedCards.length} · Pass ${preview.unplayedCount}
        </div>
      </div>
    </section>

    <footer class="log-strip">
      <span>${escapeHtml(state.lastLog)}</span>
      <span class="key-hints">[1-4] Stage · [Space] Lock · [H] Rules · [R] Restart</span>
    </footer>

    ${rivalClearModal}
    ${rulesModal}
  `;
}
