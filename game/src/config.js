// Spanwright — shared tuning: the gorge, the rack, the gust, and letter values.
// One small place for every number the rules quote, so the how-to text and the
// game logic can never disagree.

export const CHASM_SPANS = 36; // planks' lengths must add up to this
export const RACK_SIZE = 8; // letter tiles held at once
export const TILE_BUDGET = 70; // total tiles the tide will ever bring
export const MIN_WORD = 3; // shortest word that makes a plank
export const GUST_EVERY = 4; // a gust tests the bridge after every 4th plank
export const GUST_MIN_STRENGTH = 9; // a plank weaker than this cracks in a gust
export const CRACKS_TO_COLLAPSE = 2; // cracked planks before the bridge falls
export const SWAP_COST = 4; // budget tiles a fresh rack costs
export const PLANT_MIN = 5; // the hidden "plant word" in each rack is 5–8 letters
export const PLANT_MAX = 8;

// Letter values: common letters are weak timber, rare letters are strong.
// A plank's strength is the sum of its word's letter values.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

// How often each letter drifts in as filler, roughly by English frequency.
export const LETTER_POOL =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

// Strength tiers drive the preview colour and the plank's end band.
export function strengthTier(strength) {
  if (strength < GUST_MIN_STRENGTH) return 'weak';
  if (strength < 14) return 'sturdy';
  return 'strong';
}

export function wordStrength(word) {
  let total = 0;
  for (const ch of word.toUpperCase()) total += LETTER_VALUES[ch] ?? 0;
  return total;
}

// Star rating for a finished crossing. Using a hint caps the rating at two.
export function starRating(planksLaid, hintUsed) {
  let stars = planksLaid <= 8 ? 3 : planksLaid <= 11 ? 2 : 1;
  if (hintUsed && stars > 2) stars = 2;
  return stars;
}
