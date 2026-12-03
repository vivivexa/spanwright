// Spanwright — entry point: wires the bridge rules to the canvas scene and
// the DOM controls, handles keyboard and mouse, and runs the frame loop.

import { BridgeGame } from './bridge.js';
import { makeRng } from './bag.js';
import { drawScene, plankCenterX, sceneSize, spawnParticles, stepParticles } from './render.js';
import { el, hideBanner, hidePanels, renderEndPanel, renderMeters, renderPreview, renderRack, renderWordSlots, setMessage, showBanner, showPanel } from './ui.js';
import { isMuted, setMuted, sfx } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || Math.floor(Math.random() * 1e9));
const shot = params.get('shot');

const rng = makeRng(seed);
let game = new BridgeGame(rng);
let selected = []; // rack indices in the current word, in order
let particles = [];
let view = { time: 0, storm: false, warnWeakest: false, particles };
let stormUntil = 0;
let started = false;

const canvas = el('scene');
const ctx = canvas.getContext('2d');
const { W, H } = sceneSize();
canvas.width = W;
canvas.height = H;

function currentWord() {
  return selected.map((i) => game.rack[i]).join('');
}

function refresh() {
  const word = currentWord();
  renderRack(game, selected, onTile);
  renderWordSlots(word);
  renderPreview(game, word);
  renderMeters(game);
  view.warnWeakest = game.status === 'playing' && game.planks.length > 0 && game.planksUntilGust() === 1;
  el('btn-lay').disabled = !game.checkWord(word).ok;
}

function onTile(index) {
  if (game.status !== 'playing') return;
  const pos = selected.indexOf(index);
  if (pos !== -1) {
    // Clicking a tile already in the word takes it back out.
    selected.splice(pos, 1);
    sfx.erase();
  } else {
    selected.push(index);
    sfx.tile();
  }
  refresh();
}

function eraseLast() {
  if (selected.length === 0) return;
  selected.pop();
  sfx.erase();
  refresh();
}

function clearWord() {
  selected = [];
  refresh();
}

function setWordFromLetters(word) {
  selected = [];
  const used = new Set();
  for (const ch of word.toUpperCase()) {
    const idx = game.rack.findIndex((l, i) => l === ch && !used.has(i));
    if (idx === -1) { selected = []; return false; }
    used.add(idx);
    selected.push(idx);
  }
  refresh();
  return true;
}

function layCurrent() {
  const word = currentWord();
  const check = game.checkWord(word);
  if (!check.ok) {
    sfx.invalid();
    setMessage(check.reason, 'message-bad');
    return;
  }
  const res = game.layPlank(word);
  if (!res.ok) {
    sfx.invalid();
    setMessage(res.reason, 'message-bad');
    return;
  }
  selected = [];
  sfx.plank();
  spawnParticles(particles, plankCenterX(game, game.planks.length - 1), 172, '#e8c88a', 16);
  if (res.gust) {
    stormUntil = view.time + 2.2;
    sfx.gust();
    if (res.gust.cracked) {
      sfx.crack();
      showBanner(`🌪 GUST! "${res.gust.word}" (strength ${res.gust.strength}) cracked! ${game.cracks}/2 cracks.`, 'gust');
      spawnParticles(particles, plankCenterX(game, res.gust.plankIndex), 172, '#b4452f', 22);
    } else {
      showBanner(`🌪 GUST! "${res.gust.word}" (strength ${res.gust.strength}) held firm.`, 'info');
    }
    setTimeout(hideBanner, 3400);
  } else {
    setMessage(`"${word}" laid — ${game.spansToGo()} spans to go.`, 'message-good');
  }
  if (game.status === 'won') {
    sfx.win();
    renderEndPanel(game);
    showPanel('panel-end');
  } else if (game.status !== 'playing') {
    sfx.lose();
    renderEndPanel(game);
    showPanel('panel-end');
  }
  refresh();
}

function doHint() {
  const word = game.hint();
  if (!word) {
    setMessage('No word can be built from this rack — try a swap.', 'message-bad');
    return;
  }
  sfx.hint();
  setWordFromLetters(word);
  setMessage(`Hint: "${word}" is playable. (Hints cap the win at ★★.)`, 'message-good');
}

function doSwap() {
  const res = game.swapRack();
  if (!res.ok) {
    sfx.invalid();
    setMessage(res.reason, 'message-bad');
    return;
  }
  selected = [];
  setMessage('Fresh rack dealt.', 'message-good');
  if (game.status !== 'playing') {
    renderEndPanel(game);
    showPanel('panel-end');
  }
  refresh();
}

function doShuffle() {
  game.shuffleRack();
  selected = [];
  sfx.tile();
  refresh();
}

function restart() {
  game = new BridgeGame(makeRng(seed + Math.floor(Math.random() * 1e6)));
  selected = [];
  particles = [];
  view.particles = particles;
  hidePanels();
  hideBanner();
  setMessage('A new crossing. Every rack hides one good word — find it!');
  refresh();
}

function startGame() {
  started = true;
  hidePanels();
  setMessage('Every rack hides one good word (5–8 letters). Find it, or build your own!');
  refresh();
}

function wireControls() {
  el('btn-lay').addEventListener('click', layCurrent);
  el('btn-clear').addEventListener('click', clearWord);
  el('btn-shuffle').addEventListener('click', doShuffle);
  el('btn-hint').addEventListener('click', doHint);
  el('btn-swap').addEventListener('click', doSwap);
  el('btn-restart').addEventListener('click', restart);
  el('btn-howto').addEventListener('click', () => showPanel('panel-howto'));
  el('btn-start').addEventListener('click', startGame);
  el('btn-howto-close').addEventListener('click', () => { if (started) hidePanels(); else startGame(); });
  el('btn-again').addEventListener('click', restart);
  el('btn-mute').addEventListener('click', () => {
    setMuted(!isMuted());
    el('btn-mute').textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on';
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      if (!started) { startGame(); return; }
      layCurrent();
    } else if (ev.key === 'Backspace') {
      ev.preventDefault();
      eraseLast();
    } else if (ev.key === 'Escape') {
      clearWord();
    } else if (/^[a-zA-Z]$/.test(ev.key) && game.status === 'playing') {
      const ch = ev.key.toUpperCase();
      const idx = game.rack.findIndex((l, i) => l === ch && !selected.includes(i));
      if (idx !== -1) { selected.push(idx); sfx.tile(); refresh(); }
      else { sfx.invalid(); setMessage(`No "${ch}" tile left in the rack.`, 'message-bad'); }
    }
  });
}

let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
  lastTs = ts;
  view.time += dt;
  view.storm = view.time < stormUntil;
  stepParticles(particles, dt);
  drawScene(ctx, game, view);
  requestAnimationFrame(frame);
}

wireControls();

if (shot) {
  started = true;
  hidePanels();
  const staged = stageShot(game, shot, {
    showHowto: () => showPanel('panel-howto'),
    setWord: (w) => setWordFromLetters(w),
    setMessage: (t) => setMessage(t, 'message-good'),
    showBanner: (t, k) => showBanner(t, k),
    showEnd: () => { renderEndPanel(game); showPanel('panel-end'); },
  });
  view.storm = staged.storm;
  if (staged.storm) stormUntil = Infinity;
  view.warnWeakest = staged.warnWeakest;
  refresh();
  // Hold the staged view: warnWeakest must survive refresh() recomputation.
  view.warnWeakest = staged.warnWeakest;
  drawScene(ctx, game, view);
} else {
  showPanel('panel-howto');
  refresh();
}

requestAnimationFrame(frame);

// Test hook: lets the automated playtest drive the real game and read state.
window.__spanwright = {
  get game() { return game; },
  layCurrent, doHint, doSwap, doShuffle, restart, startGame,
  setWordFromLetters, currentWord,
  selectTile: onTile,
  clearWord,
  state: () => ({
    status: game.status,
    spansBuilt: game.spansBuilt,
    planks: game.planks.map((p) => ({ ...p })),
    rack: [...game.rack],
    budgetLeft: game.budgetLeft,
    cracks: game.cracks,
    word: currentWord(),
    check: game.checkWord(currentWord()),
  }),
};
