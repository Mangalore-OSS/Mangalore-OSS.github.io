// Colours for a night scene, written as HSLA and turned into Three.js colours where needed.
export const FAMILY_HSL = [
  [30, 95, 62], // Road safety
  [345, 78, 68], // Health
  [190, 78, 60], // Civic work
  [214, 90, 70], // Rain and weather
  [6, 86, 60], // Fire and emergency
  [142, 58, 58], // Education
  [268, 64, 74], // Governance
  [52, 86, 62], // Public safety
  [212, 14, 72], // Other
];
export const MAP_TOPIC_HSL = [
  [30, 95, 62], // Road safety
  [214, 90, 70], // Rain and weather
  [190, 78, 60], // Civic work
  [6, 86, 60], // Fire and emergency
  [268, 64, 74], // Transport
  [168, 60, 58], // Coastal environment
];
export const VEHICLE_HSL = [
  [30, 95, 64], // Two-wheeler
  [205, 70, 70], // Car / van
  [52, 88, 62], // Bus
  [14, 70, 62], // Truck / lorry
  [100, 55, 62], // Auto-rickshaw
  [270, 50, 75], // Train
];
export const hsl = ([h, s, l], a = 1) => `hsla(${h}, ${s}%, ${l}%, ${a})`;

/** Fill an RGB triple (0–1, sRGB) from HSL numbers, so colours can be mixed per particle without objects. */
export function rgb([h, s, l]) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

/** Four periods of the archive, cool to warm, so every scene can colour a record by when it was published. */
export const PERIOD_HSL = [
  [205, 75, 64], // 2007–2012
  [168, 60, 54], // 2013–2017
  [40, 92, 60], // 2018–2021
  [10, 88, 62], // 2022–2026
];
export const PERIOD_NAMES = ['2007–12', '2013–17', '2018–21', '2022–26'];
/** Period index from a year stored as year minus 2000 (0 = undated). */
export const periodOf = (y) => (!y ? -1 : y <= 12 ? 0 : y <= 17 ? 1 : y <= 21 ? 2 : 3);
/** A continuous colour along the four periods, for a year as a fraction 2007..2026. */
export function yearHsl(y) {
  const f = Math.min(3, Math.max(0, ((y + 2000 - 2007) / 19) * 3));
  const k = Math.min(2, Math.floor(f)), t = f - k, a = PERIOD_HSL[k], b = PERIOD_HSL[k + 1];
  let dh = b[0] - a[0];
  if (dh > 180) dh -= 360; if (dh < -180) dh += 360;
  return [(a[0] + dh * t + 360) % 360, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
