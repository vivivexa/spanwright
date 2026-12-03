// Spanwright — the tile bag: a seeded random source and the rack builder.
// Every rack hides one "plant word" (5–8 letters) among filler tiles, so a
// good word is always findable. The seed makes screenshot runs repeatable.

import { LETTER_POOL, PLANT_MAX, PLANT_MIN, RACK_SIZE } from './config.js';
import { PLANT_WORDS } from './words.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleInPlace(items, rng) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function fillerLetter(rng) {
  return LETTER_POOL[Math.floor(rng() * LETTER_POOL.length)];
}

// Build one rack of RACK_SIZE tiles: one plant word's letters plus filler.
// Returns { tiles: [letters], plant: word }.
export function drawRack(rng) {
  const candidates = PLANT_WORDS.filter((w) => w.length >= PLANT_MIN && w.length <= PLANT_MAX);
  const plant = candidates[Math.floor(rng() * candidates.length)];
  const tiles = plant.split('');
  while (tiles.length < RACK_SIZE) tiles.push(fillerLetter(rng));
  shuffleInPlace(tiles, rng);
  return { tiles, plant };
}

// Replace the used tiles of a rack after a plank is laid. The refill keeps
// the plant guarantee: it picks a plant word whose letters missing from the
// survivors fit in the free slots, adds exactly those letters, then filler —
// so the refilled rack can always build that plant word.
// Returns { tiles, freshCount } with fresh tiles appended (not yet shuffled),
// so the caller can trim to the tile budget before shuffling.
export function refillRack(survivors, rng) {
  const tiles = [...survivors];
  let freshCount = 0;
  const free = RACK_SIZE - tiles.length;
  if (free > 0) {
    const candidates = PLANT_WORDS.filter((w) => w.length >= PLANT_MIN && w.length <= PLANT_MAX);
    let chosen = null;
    for (let tries = 0; tries < 60 && !chosen; tries++) {
      const plant = candidates[Math.floor(rng() * candidates.length)];
      const pool = [...survivors];
      const missing = [];
      for (const ch of plant) {
        const idx = pool.indexOf(ch);
        if (idx === -1) missing.push(ch);
        else pool.splice(idx, 1);
      }
      if (missing.length <= free) chosen = missing;
    }
    if (chosen) {
      for (const ch of chosen) { tiles.push(ch); freshCount++; }
    }
    while (tiles.length < RACK_SIZE) { tiles.push(fillerLetter(rng)); freshCount++; }
  }
  return { tiles, freshCount };
}
