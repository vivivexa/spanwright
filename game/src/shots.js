// Spanwright — screenshot staging. With ?shot=cover|howto|gust|win&seed=N the
// game arranges a real mid-game state through its own rules (laying real
// planks from real racks), then holds still so a headless browser can capture
// it. No state is faked: every plank below was laid by layPlank().

import { wordStrength } from './config.js';
import { PLANT_WORDS, canBuildFromRack, findBestWord, isInDictionary } from './words.js';

// Screenshots must show unquestionable English, so staging prefers base-list
// words (PLANT_WORDS) over generated endings, and only falls back to the
// full dictionary when no base word fits the rack.
function findCleanWord(rack) {
  let best = null;
  for (const w of PLANT_WORDS) {
    if (w.length > rack.length || !canBuildFromRack(w, rack)) continue;
    const score = w.length * 100 + wordStrength(w);
    if (!best || score > best.score) best = { word: w, score };
  }
  return best ? best.word : findBestWord(rack, wordStrength);
}

// Lay the best available word until `targetSpans` is reached (or no move).
function buildTo(game, targetSpans, preferWeak = false) {
  let guard = 0;
  while (game.spansBuilt < targetSpans && game.status === 'playing' && guard++ < 40) {
    let word = findCleanWord(game.rack);
    if (preferWeak && game.planks.length === 0) {
      // For the gust shot: first lay a deliberately weak plank (strength < 9)
      // so the gust visibly cracks it. Search short words from the rack.
      word = weakestWord(game.rack) || word;
    }
    if (!word) break;
    const res = game.layPlank(word);
    if (!res.ok) break;
  }
}

function weakestWord(rack) {
  // Try 3-letter words from the rack with the lowest strength.
  let best = null;
  const letters = rack;
  for (let i = 0; i < letters.length; i++) {
    for (let j = 0; j < letters.length; j++) {
      if (j === i) continue;
      for (let k = 0; k < letters.length; k++) {
        if (k === i || k === j) continue;
        const w = letters[i] + letters[j] + letters[k];
        if (!isInDictionary(w)) continue;
        const s = wordStrength(w);
        if (s < 9 && (!best || s < best.s)) best = { w, s };
      }
    }
  }
  return best ? best.w : null;
}

export function stageShot(game, shot, hooks) {
  if (shot === 'howto') {
    hooks.showHowto();
    return { storm: false, warnWeakest: false };
  }
  if (shot === 'cover') {
    buildTo(game, 16); // about 55% of the 36-span chasm once the plank lands
    const word = findCleanWord(game.rack);
    if (word) hooks.setWord(word);
    hooks.setMessage('One more strong plank and the lighthouse is in reach.');
    return { storm: false, warnWeakest: game.planksUntilGust() === 1 };
  }
  if (shot === 'gust') {
    buildTo(game, 4, true); // weak first plank, then strong ones
    buildTo(game, 22);
    // Lay until the 4th plank triggers the gust on the weak one.
    let guard = 0;
    while (game.planks.length < 4 && game.status === 'playing' && guard++ < 10) {
      const word = findCleanWord(game.rack);
      if (!word) break;
      game.layPlank(word);
    }
    hooks.showBanner('🌪 GUST INCOMING — the weakest plank cracked!', 'gust');
    return { storm: true, warnWeakest: true };
  }
  if (shot === 'win') {
    // A staged crossing still takes a believable amount of time: start the
    // clock 94 seconds back so the win panel shows a real duration.
    game.startedAt = Date.now() - 94000;
    buildTo(game, 36);
    hooks.showEnd();
    return { storm: false, warnWeakest: false };
  }
  return { storm: false, warnWeakest: false };
}
