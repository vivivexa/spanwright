// Spanwright — the DOM side: letter tiles, the word preview, meters, banners,
// and the how-to / win / lose panels. Canvas shows the gorge; this shows the words.

import { CHASM_SPANS, GUST_EVERY, GUST_MIN_STRENGTH, LETTER_VALUES, SWAP_COST, strengthTier } from './config.js';

export function el(id) {
  return document.getElementById(id);
}

export function renderRack(game, selected, onTile) {
  const rack = el('rack');
  rack.innerHTML = '';
  game.rack.forEach((letter, i) => {
    const order = selected.indexOf(i); // -1 = free tile, else position in the word
    const inWord = order !== -1;
    const btn = document.createElement('button');
    // A tile in the word lifts up, gains an outline and an order badge; it
    // stays fully readable and clickable (click again to take it back out).
    btn.className = 'tile' + (inWord ? ' tile-selected' : '');
    btn.setAttribute('aria-label', `Letter ${letter}, value ${LETTER_VALUES[letter]}${inWord ? `, letter ${order + 1} of your word — click to remove` : ''}`);
    btn.disabled = game.status !== 'playing';
    btn.innerHTML = `${inWord ? `<span class="tile-order">${order + 1}</span>` : ''}<span class="tile-letter">${letter}</span><span class="tile-value">${LETTER_VALUES[letter]}</span>`;
    btn.addEventListener('click', () => onTile(i));
    rack.appendChild(btn);
  });
}

export function renderWordSlots(word) {
  const slots = el('word-slots');
  slots.innerHTML = '';
  const letters = word.split('');
  for (let i = 0; i < 8; i++) {
    const slot = document.createElement('span');
    slot.className = 'slot' + (letters[i] ? ' slot-filled' : '');
    slot.textContent = letters[i] || '·';
    slots.appendChild(slot);
  }
}

export function renderPreview(game, word) {
  const preview = el('preview');
  const check = game.checkWord(word);
  if (!word) {
    preview.innerHTML = '<span class="preview-idle">Build a word from the rack — every letter is a span of bridge.</span>';
    return check;
  }
  const tier = strengthTier(check.strength);
  const gustNote = !check.ok
    ? ''
    : check.strength < GUST_MIN_STRENGTH
      ? ` <span class="preview-warn">⚠ cracks under ${GUST_MIN_STRENGTH} in a gust</span>`
      : ` <span class="preview-ok">✓ holds in a gust (≥${GUST_MIN_STRENGTH})</span>`;
  preview.innerHTML = check.ok
    ? `<strong>${word}</strong> → <span class="preview-spans">+${word.length} spans</span> · strength <span class="tier-${tier}">${check.strength}</span> · <span class="preview-ok">✓ valid word</span>${gustNote}`
    : `<strong>${word}</strong> · <span class="preview-bad">✗ ${check.reason}</span>`;
  return check;
}

export function renderMeters(game) {
  el('meter-spans').textContent = `${game.spansToGo()} spans to the lighthouse`;
  el('meter-fill').style.width = `${Math.min(100, (game.spansBuilt / CHASM_SPANS) * 100)}%`;
  el('meter-budget').textContent = `Tiles left: ${game.budgetLeft}`;
  const until = game.planksUntilGust();
  // The gust pill always names the plank the next gust will test, its
  // strength, and the threshold it must clear — readable at a glance.
  let weakestNote = '';
  if (game.planks.length > 0) {
    const weakest = game.planks[game.weakestPlankIndex()];
    weakestNote = weakest.strength < GUST_MIN_STRENGTH
      ? ` · weakest ${weakest.word} (${weakest.strength}) — cracks under ${GUST_MIN_STRENGTH}`
      : ` · weakest ${weakest.word} (${weakest.strength}) — holds (≥${GUST_MIN_STRENGTH})`;
  }
  el('meter-gust').textContent = game.planks.length === 0
    ? `First gust after plank ${GUST_EVERY} · cracks strength under ${GUST_MIN_STRENGTH}`
    : until === 1
      ? `🌪 GUST next plank!${weakestNote}`
      : `Gust in ${until} planks${weakestNote}`;
  el('meter-gust').className = until === 1 && game.planks.length > 0 ? 'meter meter-warn' : 'meter';
  el('meter-cracks').textContent = game.cracks > 0 ? `Cracked planks: ${game.cracks} (2 = collapse)` : 'Bridge sound';
  el('swap-label').textContent = `Swap rack (−${SWAP_COST} tiles)`;
}

export function showBanner(text, kind = 'info') {
  const banner = el('banner');
  banner.textContent = text;
  banner.className = `banner banner-${kind} banner-show`;
}

export function hideBanner() {
  el('banner').className = 'banner';
}

export function showPanel(id) {
  for (const panel of document.querySelectorAll('.panel')) panel.classList.add('panel-hidden');
  el(id).classList.remove('panel-hidden');
  // The end panel sits over the meter row; hide the HUD pills while it is up
  // so the two never overlap.
  document.body.classList.toggle('end-shown', id === 'panel-end');
}

export function hidePanels() {
  for (const panel of document.querySelectorAll('.panel')) panel.classList.add('panel-hidden');
  document.body.classList.remove('end-shown');
}

export function renderEndPanel(game) {
  const stats = game.stats();
  const won = game.status === 'won';
  el('end-title').textContent = won ? '🌟 The lighthouse is lit!' : game.status === 'lost-collapse' ? '💥 The bridge fell' : '🌊 Out of tiles';
  el('end-stars').textContent = won ? '★'.repeat(stats.stars) + '☆'.repeat(3 - stats.stars) : '';
  el('end-text').textContent = won
    ? `You crossed ${stats.spansBuilt} spans with ${stats.planksLaid} planks${stats.hintUsed ? ' (a hint caps the rating at ★★)' : ''}.`
    : game.status === 'lost-collapse'
      ? 'Two cracked planks gave way in the gusts. Build stronger planks before every 4th plank.'
      : 'The tide brought no more tiles and the rack could not make a word. Swap earlier, or lay longer words.';
  el('end-stats').innerHTML = [
    ['Planks laid', stats.planksLaid],
    ['Spans built', `${stats.spansBuilt} / ${CHASM_SPANS}`],
    ['Strongest word', `${stats.strongestWord} (${stats.strongestWordStrength})`],
    ['Longest word', `${stats.longestWord} (${stats.longestWordSpans} spans)`],
    ['Cracks taken', stats.cracks],
    ['Time', stats.seconds > 0 ? `${stats.seconds}s` : '—'],
  ].map(([k, v]) => `<div class="stat"><span>${k}</span><strong>${v}</strong></div>`).join('');
}

export function setMessage(text, kind = '') {
  const msg = el('message');
  msg.textContent = text;
  msg.className = `message ${kind}`;
}
