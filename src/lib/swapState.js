// Shared, mutable swap-crossfade state — split out from HeroScene so that
// audio.js (imported at the top of page.js, long before any jet is picked)
// never has to pull in three.js/R3F/drei just to read a crossfade factor.
// HeroScene owns writing into this; audio.js only ever reads it.

export const swapFactors = {}; // id -> { factor }

export function getSwapFactor(id) {
  return swapFactors[id]?.factor ?? 0;
}
