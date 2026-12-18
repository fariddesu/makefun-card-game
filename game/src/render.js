// DOM and SVG renderer for COUNTERWEIGHT (clean white/ink cards, suits by color+shape, tilted brass scale).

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

export function suitIconSvg(suitKey, size = 16) {
  if (suitKey === 'iron') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" fill="currentColor" stroke="#161922" stroke-width="2"/></svg>`;
  }
  if (suitKey === 'spark') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><polygon points="13,2 4,14 11,14 10,22 20,10 13,10" fill="currentColor" stroke="#161922" stroke-width="1.8"/></svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="4.5"/><circle cx="12" cy="12" r="3" fill="#161922"/></svg>`;
}

function renderBrassScaleSvg(scale, previewScale) {
  // Positive scale (+10) tips RIGHT (Rival collapses); negative (-10) tips LEFT (You tip out).
  const angle = Math.max(-12, Math.min(12, scale * 1.2));
  const leftBlocks = Math.max(0, Math.round(Math.max(0, -scale) / 2) + 1);
  const rightBlocks = Math.max(0, Math.round(Math.max(0, scale) / 2) + 1);

  const renderBlocks = (count, cx, fill) => {
    let out = '';
    for (let i = 0; i < Math.min(count, 4); i++) {
      const y = -13 - i * 9;
      out += `<rect x="${cx - 18}" y="${y}" width="36" height="7" rx="2" fill="${fill}" stroke="#161922" stroke-width="2"/>`;
    }
    return out;
  };

  const previewMarker = previewScale !== scale
    ? `<text x="340" y="16" text-anchor="middle" font-size="13" font-weight="900" fill="#D9381E">PROJECTED: ${previewScale >= 0 ? '+' : ''}${previewScale}/10</text>`
    : '';

  return `
  <svg class="scale-svg" viewBox="0 0 680 156" aria-label="Brass balance scale at ${scale}">
    ${previewMarker}
    <!-- Base pedestal -->
    <polygon points="316,144 364,144 351,78 329,78" fill="#C88A12" stroke="#161922" stroke-width="3"/>
    <rect x="275" y="138" width="130" height="10" rx="4" fill="#161922"/>
    <!-- Tilting beam assembly -->
    <g transform="translate(340, 74) rotate(${angle})">
      <rect x="-190" y="-7" width="380" height="13" rx="5" fill="#C88A12" stroke="#161922" stroke-width="3"/>
      <!-- Left hanger & pan (Your Collapse Side -10) -->
      <line x1="-168" y1="6" x2="-184" y2="26" stroke="#161922" stroke-width="2.8"/>
      <line x1="-168" y1="6" x2="-152" y2="26" stroke="#161922" stroke-width="2.8"/>
      <g transform="translate(-168, 28)">
        <path d="M-36,0 L36,0 L28,10 L-28,10 Z" fill="#1B56C6" stroke="#161922" stroke-width="2.6"/>
        ${renderBlocks(leftBlocks, 0, '#1B56C6')}
      </g>
      <!-- Right hanger & pan (Rival Collapse Side +10) -->
      <line x1="168" y1="6" x2="152" y2="26" stroke="#161922" stroke-width="2.8"/>
      <line x1="168" y1="6" x2="184" y2="26" stroke="#161922" stroke-width="2.8"/>
      <g transform="translate(168, 28)">
        <path d="M-36,0 L36,0 L28,10 L-28,10 Z" fill="#D9381E" stroke="#161922" stroke-width="2.6"/>
        ${renderBlocks(rightBlocks, 0, '#D9381E')}
      </g>
      <!-- Fulcrum pin -->
      <circle cx="0" cy="-1" r="12" fill="#FFFFFF" stroke="#161922" stroke-width="3.2"/>
      <circle cx="0" cy="-1" r="4.5" fill="#161922"/>
    </g>
  </svg>`;
}

function cardHeroText(card) {
  if (card.weight >= card.damage && card.weight >= card.heal) {
    return { text: `+${card.weight} WT`, color: '#D9381E' };
  }
  if (card.damage >= card.heal) {
    return { text: `${card.damage} DMG`, color: '#C88A12' };
  }
  return { text: `+${card.heal} HP`, color: '#1B56C6' };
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
  if (card.weight > 0) subStats.push(`<span class="mini-pill">+${card.weight} Scale</span>`);
  if (card.damage > 0) subStats.push(`<span class="mini-pill">${card.damage} DMG</span>`);
  if (card.heal > 0) subStats.push(`<span class="mini-pill">+${card.heal} HP</span>`);
  if (card.shield > 0) subStats.push(`<span class="mini-pill">+${card.shield} SHD</span>`);

  const footer = isStaged
    ? `<div class="card-footer staged">✓ STAGED #${stagedOrder}</div>`
    : `<div class="card-footer passes">→ PASSES TO RIVAL</div>`;

  const passedPill = card.passedFrom === 'rival'
    ? `<span class="passed-badge" style="position:absolute;top:38px;right:8px;">FROM RIVAL</span>`
    : '';

  return `
    <button class="${cls}" data-card-index="${idx}" type="button">
      <div class="card-banner" style="background:${suit.color};">
        <span class="suit-left">${suitIconSvg(card.suit, 16)} ${suit.label}</span>
        <span class="cost-pill">${card.cost} ACT</span>
      </div>
      <span class="card-key-hint">${idx + 1}</span>
      ${passedPill}
      <div class="card-body">
        <div class="card-name">${escapeHtml(card.name)}</div>
        <div class="card-hero-stat" style="color:${hero.color};">${hero.text}</div>
        <div class="card-sub-stats">${subStats.join('')}</div>
      </div>
      ${footer}
    </button>
  `;
}

function renderRivalHand(state) {
  return state.rivalHand.map((card, idx) => {
    if (idx === state.rivalTelegraphIndex) {
      const suit = SUITS[card.suit];
      const hero = cardHeroText(card);
      return `
        <div class="rival-card-face">
          <div class="card-banner" style="background:${suit.color};padding:4px 8px;font-size:12px;">
            <span class="suit-left">${suitIconSvg(card.suit, 14)} ${suit.label}</span>
            <span class="cost-pill">${card.cost} ACT</span>
          </div>
          <div class="card-body" style="padding:4px 6px;gap:2px;">
            <div class="card-name" style="font-size:15px;">${escapeHtml(card.name)}</div>
            <div class="card-hero-stat" style="font-size:22px;color:${hero.color};">${hero.text}</div>
            <div class="card-sub-stats">
              ${card.weight > 0 ? `<span class="mini-pill">-${card.weight} Scale</span>` : ''}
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
          <div class="card-back-mark">⚖</div>
          <div style="font-size:11px;font-weight:900;letter-spacing:0.08em;">COUNTER</div>
          ${card.passedFrom === 'player' ? `<div class="passed-badge">PASSED BY YOU</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

export function renderTitleScreen(container) {
  container.innerHTML = `
    <div class="screen-card">
      <div class="title-kicker">ORIGINAL BRASS-SCALE CARD DUEL</div>
      <h1 class="title-h1">COUNTERWEIGHT</h1>
      <p class="title-sub">
        Tip the Brass Scale, Pass What You Hold · 24 Cards · 3 Rivals · ±10 Scale
      </p>
      <div class="scope-row">
        <span class="scope-pill">24 Weighted Cards</span>
        <span class="scope-pill">3 Suits (Iron · Spark · Valve)</span>
        <span class="scope-pill">3 Rivals</span>
        <span class="scope-pill">±10 Collapse Scale</span>
      </div>
      ${renderBrassScaleSvg(4, 4)}
      <div class="rules-grid">
        <div class="rule-box">
          <h3>1. Stage 1–2 Cards</h3>
          <p>Spend up to 2 Actions each turn to stack Iron weights, Spark strikes, or Valve heals onto the scale.</p>
        </div>
        <div class="rule-box">
          <h3>2. Unplayed Passes to Rival</h3>
          <p>Every card left unplayed in your 4-card hand transfers straight to your Rival next turn—do not feed them heavy Iron!</p>
        </div>
        <div class="rule-box">
          <h3>3. Collapse (+10) or KO (0 HP)</h3>
          <p>Tip the scale to +10 or drop all 3 Rivals to 0 HP to win. Fall to -10 or 0 HP and you lose.</p>
        </div>
      </div>
      <div style="display:flex;gap:12px;align-items:center;">
        <button id="btn-start" class="btn btn-primary cta-big" type="button">PLAY DUEL [Enter]</button>
      </div>
      <div class="key-hints">Mouse: Click Cards & Lock Turn · Keyboard: [1-4] Stage · [Space] Lock Turn · [H] Rules · [R] Restart</div>
    </div>
  `;
}

export function renderEndScreen(container, state) {
  const isWin = state.phase === 'win';
  const banner = isWin
    ? `VICTORY — ALL 3 RIVALS DEFEATED`
    : `DEFEAT — ${escapeHtml(state.endReason)}`;

  const headline = isWin
    ? `Grand Assayer Collapsed!`
    : `${escapeHtml(state.rival.name)} Tipped the Scale!`;

  container.innerHTML = `
    <div class="screen-card">
      <div class="end-banner ${isWin ? 'win' : 'loss'}">${banner}</div>
      <h1 class="title-h1" style="font-size:44px;">${headline}</h1>
      <p class="title-sub">${escapeHtml(state.lastLog)}</p>
      ${renderBrassScaleSvg(state.scale, state.scale)}
      <div class="end-stats">
        <div class="end-stat">
          <div class="end-stat-label">FINAL SCORE</div>
          <div class="end-stat-val">${state.score.toLocaleString('en-US')}</div>
        </div>
        <div class="end-stat">
          <div class="end-stat-label">SCALE</div>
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
      ? `+${preview.weight} Weight → +10 COLLAPSE WIN!`
      : `Scale ${scaleSign}${state.scale} → ${preview.projectedScale >= 0 ? '+' : ''}${preview.projectedScale} · ${preview.damage} DMG`;

  const rivalClearModal = state.phase === 'rival_clear' ? `
    <div class="modal-backdrop">
      <div class="modal-card" style="text-align:center;align-items:center;">
        <div class="end-banner win">RIVAL ${state.rival.index}/3 CLEARED — ${escapeHtml(state.endReason)}</div>
        <h2 style="font-size:32px;font-weight:900;">${escapeHtml(state.rival.name)} Defeated!</h2>
        <p style="font-weight:700;color:var(--ink-muted);">Score: ${state.score.toLocaleString('en-US')} · Next Rival starts with tighter scale pressure.</p>
        <button id="btn-next-rival" class="btn btn-primary cta-big" type="button">FACE RIVAL ${state.rival.index + 1}/3 [Enter]</button>
      </div>
    </div>
  ` : '';

  const rulesModal = showRulesModal ? `
    <div class="modal-backdrop" id="rules-backdrop">
      <div class="modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h2 style="font-size:24px;font-weight:900;">HOW TO PLAY COUNTERWEIGHT</h2>
          <button id="btn-close-rules" class="btn" type="button">CLOSE [H]</button>
        </div>
        <p style="font-weight:700;"><strong>The Core Hook:</strong> You hold 4 cards and have <strong>2 Actions</strong> per turn. Every unplayed card left in your hand passes straight into your Rival's hand next turn!</p>
        <p style="font-weight:700;"><strong>Win Conditions:</strong> Tip the central Brass Scale to <strong>+10</strong> (Collapse KO) OR drop the Rival's HP to <strong>0</strong>. Beat all 3 Rivals to win.</p>
        <p style="font-weight:700;"><strong>Suits:</strong> <span style="color:#D9381E;">■ IRON</span> (Heavy Scale), <span style="color:#C88A12;">⚡ SPARK</span> (Direct DMG + Scale), <span style="color:#1B56C6;">● VALVE</span> (Heal + Shield). Play 2 matching suits for +1 Scale/+1 Shield, or 2 different suits for +2 Bonus DMG!</p>
      </div>
    </div>
  ` : '';

  container.innerHTML = `
    <header class="hud-bar">
      <div class="brand-group">
        <span class="brand-badge">COUNTERWEIGHT</span>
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
        <div class="fighter-header">
          <span class="fighter-role">OPPONENT</span>
          <span class="shield-tag">SHD ${state.rivalShield}</span>
        </div>
        <div class="fighter-name">${escapeHtml(state.rival.name)}</div>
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
        <div class="hook-text">Cards you do not play from your 4-card hand enter <strong>${escapeHtml(state.rival.name)}</strong>'s hand next turn.</div>
      </div>
    </section>

    <section class="scale-arena">
      <div class="scale-visual-wrap">
        <div class="scale-header-strip">
          <span class="scale-end-label left">-10 YOU LOSE</span>
          <div class="scale-readout">SCALE ${scaleSign}${state.scale} / 10</div>
          <span class="scale-end-label right">+10 COLLAPSE WIN</span>
        </div>
        ${renderBrassScaleSvg(state.scale, preview.projectedScale)}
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
          <strong style="color:#D9381E;font-size:15px;">${preview.unplayedCount} CARD${preview.unplayedCount === 1 ? '' : 'S'}</strong>
        </div>
      </div>
    </section>

    <section class="table-row">
      <div class="fighter-panel is-player">
        <div class="fighter-header">
          <span class="fighter-role">PLAYER</span>
          <span class="shield-tag">SHD ${state.playerShield}</span>
        </div>
        <div class="fighter-name">You (Assayer)</div>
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
