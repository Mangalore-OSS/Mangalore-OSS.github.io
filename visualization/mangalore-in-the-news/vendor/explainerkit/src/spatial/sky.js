// The sky at a time of day: where the sun is, the colours of the zenith, the horizon and the ground, and the light
// that goes with them. A renderer uses the result for its background, fog and lights, and the Three kit paints a sky
// dome from it, so one number (the hour) keeps the whole picture consistent from night through dawn to noon.
// Colours blend in linear light between keyframes chosen by the sun's elevation.
import { assert, number, options } from '../core/validate.js';
import { toRGBA } from '../color/space.js';

/** Keyframes by sun elevation in degrees. Each colour is #rrggbb; intensities suit createThreeRenderer's `light`. */
export const SKY_KEYS = Object.freeze([
  {
    elevation: -18,
    zenith: '#060b16',
    horizon: '#121c2e',
    ground: '#070a12',
    sun: '#aebfe0',
    key: 0.25,
    ambient: 0.35,
    ambientColor: '#3a4a6c',
  },
  {
    elevation: -8,
    zenith: '#14223f',
    horizon: '#3d4566',
    ground: '#11141f',
    sun: '#c7b5d8',
    key: 0.3,
    ambient: 0.4,
    ambientColor: '#4c5378',
  },
  {
    elevation: -2,
    zenith: '#2a3e6b',
    horizon: '#d08a6a',
    ground: '#1d1f2a',
    sun: '#ff9a64',
    key: 0.6,
    ambient: 0.5,
    ambientColor: '#7a6b80',
  },
  {
    elevation: 3,
    zenith: '#45679f',
    horizon: '#f3ad74',
    ground: '#2b2a2c',
    sun: '#ffb070',
    key: 1.3,
    ambient: 0.6,
    ambientColor: '#a28c84',
  },
  {
    elevation: 10,
    zenith: '#5486c4',
    horizon: '#f2cfa5',
    ground: '#3a3832',
    sun: '#ffd3a0',
    key: 1.9,
    ambient: 0.7,
    ambientColor: '#b6b0a6',
  },
  {
    elevation: 25,
    zenith: '#3f7dcc',
    horizon: '#bcd6ec',
    ground: '#4a4a44',
    sun: '#fff1dc',
    key: 2.4,
    ambient: 0.8,
    ambientColor: '#c6d2dc',
  },
  {
    elevation: 60,
    zenith: '#2d6bc6',
    horizon: '#c6def1',
    ground: '#55554e',
    sun: '#ffffff',
    key: 2.7,
    ambient: 0.85,
    ambientColor: '#d2dde6',
  },
]);

const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gamma = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const hex = (rgb) =>
  '#' +
  rgb
    .map((v) =>
      Math.round(Math.max(0, Math.min(1, gamma(v))) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const lin = (value) => toRGBA(value).slice(0, 3).map(linear);
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Sun elevation in degrees at `hours` (0–24) with the given sunrise, sunset and highest elevation. */
function elevationAt(hours, sunrise, sunset, highest) {
  const day = sunset - sunrise,
    h = ((hours % 24) + 24) % 24;
  if (h >= sunrise && h <= sunset) return highest * Math.sin((Math.PI * (h - sunrise)) / day);
  const night = 24 - day,
    since = (h - sunset + 24) % 24;
  return -Math.min(40, highest * 0.7) * Math.sin((Math.PI * since) / night);
}

/**
 * The sky at `hours` on a 24-hour clock (6.5 is half past six in the morning). Options: sunrise (default 6),
 * sunset (18), elevation (the sun's highest elevation in degrees, 55), azimuth (radians that turn the sun's path
 * around the vertical axis; 0 rises at +x, passes −z at noon and sets at −x), keys (replacement SKY_KEYS).
 * Returns {hours, sun: {direction, elevation, color}, zenith, horizon, ground, fog, stars, light, background}.
 * `light` can be passed straight to createThreeRenderer's light option or setLight.
 */
export function skyAt(hours, spec = {}) {
  number(hours, 'hours', -1e6, 1e6);
  options(spec, ['sunrise', 'sunset', 'elevation', 'azimuth', 'keys'], 'skyAt');
  const sunrise = number(spec.sunrise ?? 6, 'sunrise', 0, 24),
    sunset = number(spec.sunset ?? 18, 'sunset', 0, 24),
    highest = number(spec.elevation ?? 55, 'elevation', 1, 90),
    azimuth = number(spec.azimuth ?? 0, 'azimuth', -100, 100);
  assert(sunset > sunrise, 'INVALID_SKY', 'sunset must come after sunrise on the same day.');
  const keys = spec.keys ?? SKY_KEYS;
  assert(
    Array.isArray(keys) && keys.length >= 2 && keys.length <= 32,
    'INVALID_SKY',
    'keys is a list of 2–32 keyframes sorted by elevation.',
  );
  const elevation = elevationAt(hours, sunrise, sunset, highest);
  let i = 0;
  while (i < keys.length - 2 && elevation > keys[i + 1].elevation) i++;
  const a = keys[i],
    b = keys[i + 1],
    t = smoothstep(a.elevation, b.elevation, elevation);
  const mixKey = (name) => blend(lin(a[name]), lin(b[name]), t);
  const zenith = mixKey('zenith'),
    horizon = mixKey('horizon'),
    ground = mixKey('ground'),
    sun = mixKey('sun'),
    ambientColor = mixKey('ambientColor');
  // The sun's path: rise at +x, cross −z at noon, set at −x, turned by `azimuth`. At night the light comes from the
  // moon on the opposite side of the sky.
  const h = ((hours % 24) + 24) % 24,
    dayFraction = Math.max(0, Math.min(1, (h - sunrise) / (sunset - sunrise))),
    path =
      elevation >= 0
        ? dayFraction * Math.PI
        : Math.PI + (((h - sunset + 24) % 24) / (24 - (sunset - sunrise))) * Math.PI,
    e = (Math.abs(elevation) * Math.PI) / 180;
  const flat = [Math.cos(path), -Math.sin(path)];
  const turned = [
    flat[0] * Math.cos(azimuth) - flat[1] * Math.sin(azimuth),
    flat[0] * Math.sin(azimuth) + flat[1] * Math.cos(azimuth),
  ];
  const direction = [turned[0] * Math.cos(e), Math.sin(e) * (elevation >= 0 ? 1 : 1), turned[1] * Math.cos(e)];
  const fog = blend(horizon, ground, 0.15);
  const key = a.key + (b.key - a.key) * t,
    ambient = a.ambient + (b.ambient - a.ambient) * t;
  const sunHex = hex(sun);
  return Object.freeze({
    hours: h,
    sun: Object.freeze({ direction: Object.freeze(direction), elevation, color: sunHex, visible: elevation > -1 }),
    zenith: hex(zenith),
    horizon: hex(horizon),
    ground: hex(ground),
    fog: hex(fog),
    background: hex(horizon),
    stars: smoothstep(-4, -14, elevation),
    light: Object.freeze({
      ambient: Number(ambient.toFixed(4)),
      ambientColor: hex(ambientColor),
      key: Number(key.toFixed(4)),
      keyColor: sunHex,
      direction: Object.freeze(direction.map((v) => Number((v * 1000).toFixed(3)))),
      hemisphere: Number((ambient * 0.9).toFixed(4)),
      sky: hex(zenith.map((v, n) => v * 0.6 + horizon[n] * 0.4)),
      ground: hex(ground),
    }),
  });
}
