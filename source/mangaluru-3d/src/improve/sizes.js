// Sizes that both plans of the imagined street use: section.js (the short line) and long.js (State Bank to KSRTC). Where they come from: SOURCES.js.
/** Real sizes, metres. */
export const SIZE = {
  gauge: 1.435, tramW: 2.4, envelope: 0.3, minRadius: 25, track: 1.75, floor: 0.35, platformH: 0.3, platformMin: 2, platform: 2.6, gap: 0.07,
  lane: 3, laneGood: 3.25, laneBest: 3.5, cycleOne: 2, cycleTwo: 3, buffer: 0.5, planter: 1.1, foot: 1.8, footGood: 2.5, footBest: 3.4, footCap: 4.6, footHeart: 7, bay: 2.2, kerb: 0.14, median: 0.3, shoulder: 3.6,
};
/** Lateral move spread over a length from a to b, shaped like a real reverse curve: 0 before a, 1 after b. */
export const swing = (a, b, x) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, (x - a) / (b - a))))) / 2;
