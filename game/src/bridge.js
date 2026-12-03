// Spanwright — the bridge itself: planks, spans, gusts, cracks, win and lose.
// Pure game state with no drawing in it, so the rules can be playtested alone.

import {
  CHASM_SPANS, CRACKS_TO_COLLAPSE, GUST_EVERY, GUST_MIN_STRENGTH,
  MIN_WORD, SWAP_COST, TILE_BUDGET, starRating, wordStrength,
} from './config.js';
import { canBuildFromRack, findBestWord, isInDictionary } from './words.js';
import { drawRack, refillRack } from './bag.js';

export class BridgeGame {
  constructor(rng) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.planks = []; // { word, strength, length, cracked }
    this.spansBuilt = 0;
    this.cracks = 0;
    this.budgetLeft = TILE_BUDGET;
    this.status = 'playing'; // playing | won | lost-collapse | lost-budget
    this.hintUsed = false;
    this.startedAt = Date.now();
    this.finishedAt = null;
    this.lastGust = null; // { plankIndex, cracked, strength } for the banner
    const rack = drawRack(this.rng);
    this.rack = rack.tiles;
    this.plant = rack.plant;
    this.budgetLeft -= this.rack.length;
    this.wordsLaid = [];
  }

  spansToGo() {
    return Math.max(0, CHASM_SPANS - this.spansBuilt);
  }

  planksUntilGust() {
    const laid = this.planks.length;
    const next = Math.ceil((laid + 1) / GUST_EVERY) * GUST_EVERY;
    return next - laid;
  }

  weakestPlankIndex() {
    let idx = -1;
    let min = Infinity;
    this.planks.forEach((p, i) => {
      if (p.strength < min) { min = p.strength; idx = i; }
    });
    return idx;
  }

  // Validate a candidate word against the rack and dictionary.
  // Returns { ok, reason, strength } — reason is player-readable.
  checkWord(word) {
    const w = (word || '').toUpperCase();
    if (this.status !== 'playing') return { ok: false, reason: 'The crossing is over.', strength: 0 };
    if (w.length === 0) return { ok: false, reason: 'Pick tiles or type a word.', strength: 0 };
    if (w.length < MIN_WORD) return { ok: false, reason: `Too short — a plank needs ${MIN_WORD}+ letters.`, strength: 0 };
    if (!canBuildFromRack(w, this.rack)) return { ok: false, reason: 'Those letters are not in your rack.', strength: 0 };
    if (!isInDictionary(w)) return { ok: false, reason: `"${w}" is not in the word list.`, strength: 0 };
    return { ok: true, reason: 'Ready to lay.', strength: wordStrength(w) };
  }

  // Lay a plank. Returns { ok, reason, gust } where gust describes a storm hit.
  layPlank(word) {
    const check = this.checkWord(word);
    if (!check.ok) return { ok: false, reason: check.reason, gust: null };
    const w = word.toUpperCase();
    const plank = { word: w, strength: check.strength, length: w.length, cracked: false };
    this.planks.push(plank);
    this.wordsLaid.push(w);
    this.spansBuilt += plank.length;

    // Spend the used tiles, then refill the rack within the tile budget.
    const survivors = [...this.rack];
    for (const ch of w) survivors.splice(survivors.indexOf(ch), 1);
    const { tiles: wanted, freshCount } = refillRack(survivors, this.rng);
    const affordable = Math.min(freshCount, Math.max(0, this.budgetLeft));
    this.budgetLeft -= affordable;
    this.rack = wanted.slice(0, survivors.length + affordable);
    this.shuffleRack();

    let gust = null;
    if (this.planks.length % GUST_EVERY === 0) gust = this.applyGust();

    if (this.spansBuilt >= CHASM_SPANS && this.status === 'playing') {
      this.status = 'won';
      this.finishedAt = Date.now();
    }
    if (this.status === 'playing' && !this.hasMove()) {
      this.status = 'lost-budget';
      this.finishedAt = Date.now();
    }
    return { ok: true, reason: 'Plank laid.', gust };
  }

  applyGust() {
    const idx = this.weakestPlankIndex();
    if (idx < 0) return null;
    const plank = this.planks[idx];
    const cracked = plank.strength < GUST_MIN_STRENGTH;
    if (cracked && !plank.cracked) {
      plank.cracked = true;
      this.cracks += 1;
    } else if (cracked) {
      this.cracks += 1;
    }
    const gust = { plankIndex: idx, word: plank.word, strength: plank.strength, cracked };
    this.lastGust = gust;
    if (this.cracks >= CRACKS_TO_COLLAPSE) {
      this.status = 'lost-collapse';
      this.finishedAt = Date.now();
    }
    return gust;
  }

  hasMove() {
    return findBestWord(this.rack, wordStrength) !== null;
  }

  hint() {
    const w = findBestWord(this.rack, wordStrength);
    if (w) this.hintUsed = true;
    return w;
  }

  swapRack() {
    if (this.status !== 'playing') return { ok: false, reason: 'The crossing is over.' };
    if (this.budgetLeft < SWAP_COST) return { ok: false, reason: `A swap costs ${SWAP_COST} tiles — not enough left.` };
    this.budgetLeft -= SWAP_COST;
    const rack = drawRack(this.rng);
    this.rack = rack.tiles;
    this.plant = rack.plant;
    if (!this.hasMove()) {
      this.status = 'lost-budget';
      this.finishedAt = Date.now();
    }
    return { ok: true, reason: 'Fresh rack dealt.' };
  }

  shuffleRack() {
    for (let i = this.rack.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [this.rack[i], this.rack[j]] = [this.rack[j], this.rack[i]];
    }
  }

  stats() {
    const strongestWord = this.wordsLaid.length
      ? this.wordsLaid.reduce((a, b) => (wordStrength(b) > wordStrength(a) ? b : a))
      : '—';
    const longestWord = this.wordsLaid.length
      ? this.wordsLaid.reduce((a, b) => (b.length > a.length ? b : a))
      : '—';
    const seconds = Math.round(((this.finishedAt ?? Date.now()) - this.startedAt) / 1000);
    return {
      planksLaid: this.planks.length,
      spansBuilt: this.spansBuilt,
      cracks: this.cracks,
      strongestWord,
      strongestWordStrength: strongestWord === '—' ? 0 : wordStrength(strongestWord),
      longestWord,
      longestWordSpans: longestWord === '—' ? 0 : longestWord.length,
      seconds,
      stars: this.status === 'won' ? starRating(this.planks.length, this.hintUsed) : 0,
      hintUsed: this.hintUsed,
    };
  }
}
