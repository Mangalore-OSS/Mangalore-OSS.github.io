// The Inland Ornate stretch: KS Rao Road from e = -400 (PVS side) past the Inland Ornate building, the circle, and on south-east to (-450, -229.6).
// The circle was Navabharath Circle; since 23 March 2022 it is Rashtrakavi Manjeshwar Govinda Pai Circle, and the statue reading a newspaper is the poet.
// Street View (May 2025) and newer walking videos, looked at 22 Dec 2026; links: src/data/sources.js, `ornate`. Where a newer video differs, the video wins, and the line says so.
const M = { line: 'measured', width: 'measured', height: 'measured' }, S = { line: 'seen', width: 'estimated', height: 'measured' };
// Where this road hands over to ksr-1: north kerb 6.9 m and south kerb 7.2 m (0.5 m either way) from the middle of the divider.
export const JOIN = { e: -450, n: -229.6, h: 1.4, north: 6.9, south: 7.2 };
export const CIRCLE = [-532, -131.4]; // middle of the island; its wall stands 6.1 m out
const ring = Array.from({ length: 17 }, (_, i) => { const a = i / 16 * 2 * Math.PI; return [CIRCLE[0] + Math.sin(a) * 12.3, CIRCLE[1] + Math.cos(a) * 12.3, -2 - 0.35 * Math.max(0, Math.cos(a + 0.7))]; }); // the camera stands about 1 m lower on the north-west side
// Kerb lines and the backs of the footpaths, read off the pictures one point at a time.
export const LINES = {
  northK: [[-395.6, -36.5], [-408, -45.7], [-421.4, -55.6], [-437.4, -67.8], [-455.6, -82.4], [-463.4, -88.6], [-471.9, -95.9], [-479, -101], [-484.5, -105], [-490, -109.4], [-495.1, -113.7]],
  northB: [[-394.2, -38.4], [-406.6, -47.6], [-420, -57.5], [-422.3, -59.7], [-438.8, -71], [-454.3, -84], [-462.2, -90.2], [-470.6, -97.5], [-477.8, -102.6], [-483.3, -106.6], [-488.8, -111], [-494, -115.3]],
  eastK: [[-495.1, -113.7], [-499.1, -116.9], [-503.9, -121.1], [-507.9, -126.2], [-511.6, -132.4], [-515.3, -138.2], [-516.9, -143], [-518, -148.1], [-518.8, -154.5], [-517.9, -161], [-515.6, -167], [-511.7, -173.3], [-501.9, -183.3], [-497.4, -187.3], [-484.2, -198.2], [-471.2, -208.8], [-463.7, -214], [-446.3, -223.7]],
  eastB: [[-494, -115.3], [-498, -118.4], [-502.7, -122.4], [-506.3, -127.2], [-509.9, -133.4], [-513.5, -139], [-515, -143.7], [-516, -148.5], [-516.8, -154.5], [-516, -160.5], [-513.9, -166], [-510.2, -171.9], [-500.5, -181.8], [-496.1, -185.8], [-483, -196.6], [-470, -207.2], [-462.7, -212.2], [-445.2, -222]],
  westK: [[-521.2, -181.8], [-519, -188], [-510.7, -195.9], [-493.6, -209.7], [-479.9, -220.7], [-471.4, -226.1], [-453.8, -235.7]],
  westB: [[-523.2, -182.4], [-520.8, -189.1], [-512.1, -197.4], [-494.9, -211.2], [-481.1, -222.3], [-472.5, -227.8], [-454.9, -237.4]],
  hotelK: [[-487.2, -89.4], [-489.3, -90.5], [-491.9, -91.5], [-496.6, -93.7], [-505.8, -99.1], [-512, -100.8], [-516.6, -100.6]],
  hotelB: [[-486.5, -87.7], [-489.9, -88.8], [-492.7, -89.8], [-497.4, -92], [-506.4, -97.3], [-511.8, -98.8], [-515.6, -98.6]],
  cityK: [[-526.4, -106.4], [-528.6, -109.2], [-532.4, -112], [-540.9, -113.4], [-552.3, -114.7], [-565, -114]],
  cityB: [[-525.8, -104.6], [-529.6, -107.4], [-533.2, -110.1], [-541, -111.4], [-552.4, -112.7], [-565, -112]],
};
const cars = (kind, e, n, a, color) => [kind, e, n, a, { color }];
/** Where along a line? [length, at(s) -> [e, n, ux, uy]]; a line d metres to the left of another; the piece of a line between a and b metres. */
export const ALONG = (P) => { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return [c[c.length - 1], (s) => { let i = 1; while (i < P.length - 1 && c[i] < s) i++; const L = c[i] - c[i - 1] || 1, u = (s - c[i - 1]) / L, d = [(P[i][0] - P[i - 1][0]) / L, (P[i][1] - P[i - 1][1]) / L]; return [P[i - 1][0] + d[0] * u * L, P[i - 1][1] + d[1] * u * L, ...d]; }]; };
export const shift = (L, d) => L.map(([e, n], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [e - (b[1] - a[1]) / l * d, n + (b[0] - a[0]) / l * d]; }); // d metres to the left
export const cut = (P, a, b) => { const [L, f] = ALONG(P), o = [f(Math.max(0, a)).slice(0, 2)], c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); for (let i = 0; i < P.length; i++) if (c[i] > a + 0.3 && c[i] < b - 0.3) o.push(P[i]); o.push(f(Math.min(L, b)).slice(0, 2)); return o; };
/** Pavements that are laid stone by stone in the drawing, beside or over the strip a road calls its footpath: a = kerb line, b = back line, h = metres above the bare ground, rim = metres its kerb stands outside a (the pavement lies to the left of a). One list for the drawing and for the ground that feet and wheels rest on (src/terrain.js). */
export const PAVED = { north: { a: LINES.northK, b: LINES.northB, h: 0.165, rim: 0.1 }, east: { a: LINES.eastK, b: LINES.eastB, h: 0.165, rim: 0.1 }, west: { a: cut(LINES.westK, 5, 90), b: cut(LINES.westB, 5, 90), h: 0.165, rim: 0.1 }, hotel: { a: LINES.hotelK, b: LINES.hotelB, h: 0.165, rim: 0.1 }, city: { a: LINES.cityK, b: LINES.cityB, h: 0.165, rim: 0.1 }, citySide: { a: cut(LINES.cityB, 3, 40), b: shift(cut(LINES.cityB, 6, 40), 3.4), h: 0.16 } };
export default {
  paves: Object.values(PAVED),
  id: 'ornate', label: 'Inland Ornate and the circle', source: 'ornate',
  roads: [
    { id: 'orn-1', name: 'KS Rao Road', pts: [[-400, -30.6, -2], [-425.8, -49.7, -2], [-443, -62.9, -2], [-458.2, -75.2, -2], [-476.3, -89.8, -2], [-491, -101.5, -2], [-500, -108.7, -2], [-512, -118.2, -2]], left: 7.4, right: 8, surface: 'concrete', slab: true, grey: 0.35, verge: 0.25, median: { w: 0.5, h: 0.4, paint: 'blackyellow', to: 123 }, foot: {}, flatL: 26, flatR: 26, basis: M },
    { id: 'orn-2', name: 'Govinda Pai Circle', pts: ring, left: 5.9, right: 5.9, surface: 'concrete', grey: 0.45, verge: 0.25, foot: {}, flatL: 26, flatR: 9, basis: M },
    { id: 'orn-3', name: 'KS Rao Road', pts: [[-526, -147, -2], [-525, -162, -1.9], [-522, -174.6, -1.6], [-514, -183, -1.2], [-505.9, -190.3, -0.9], [-489, -203.9, -0.3], [-475.5, -214.7, 0.2]], left: 7.8, right: 7.4, surface: 'concrete', slab: true, grey: 0.75, verge: 0.25, median: { w: 0.5, h: 0.4, paint: 'blackyellow', from: 28 }, foot: {}, flatL: 26, flatR: 26, basis: M },
    { id: 'orn-4', name: 'KS Rao Road', pts: [[-475.5, -214.7, 0.2], [-467.5, -220, 0.6], [JOIN.e, JOIN.n, JOIN.h]], left: JOIN.north, right: JOIN.south, surface: 'concrete', slab: true, grey: 0.8, verge: 0.25, median: { w: 0.5, h: 0.4, paint: 'blackyellow' }, foot: {}, flatL: 26, flatR: 26, basis: M },
    { id: 'orn-n', name: 'Lane beside City Point', pts: [[-521.6, -112, -2.3], [-521.4, -100, -2.3], [-522.6, -78, -2.3], [-524.4, -56, -2.2]], left: 3.4, right: 3.6, surface: 'worn', verge: 0.6, foot: {}, basis: S },
    { id: 'orn-w', name: 'Road west of the circle', pts: [[-546, -121.4, -2.4], [-565, -119.8, -2.5], [-600, -116.6, -2.6]], left: 5.6, right: 5.6, surface: 'concrete', grey: 0.5, verge: 0.4, foot: {}, basis: S },
    { id: 'orn-sw', name: 'Lane beside the taco shop', pts: [[-538, -146, -2], [-541, -160, -2], [-547.6, -172, -2], [-570, -203, -2]], left: 3.8, right: 4.2, surface: 'worn', verge: 0.6, foot: {}, basis: S },
  ],
  areas: [
    { p: [[-489.5, -90.8], [-506, -99.4], [-517, -101.2], [-526.4, -107], [-532.4, -112.4], [-541, -113.8], [-565, -114.4], [-565, -125.6], [-557, -129.5], [-548, -164], [-541, -176.5], [-523, -185], [-520.5, -190], [-512, -176], [-516, -167], [-518.6, -154.5], [-515.3, -138.2], [-507.9, -126.2], [-495, -113.4]], surface: 'concrete' }, // round the circle everything is one sheet of concrete
    { p: [[-555, -129], [-576, -133], [-570, -168], [-548.4, -164]], surface: 'concrete' }, // under the petrol station roof
    { p: [[-464, -63.4], [-457.4, -61], [-459.4, -40], [-453, -32.6], [-432, -30.4], [-430, -43], [-444, -53.4]], surface: 'concrete' }, { p: [[-452, -61.5], [-486.8, -88.8], [-505, -98], [-499, -79], [-470, -55]], surface: 'concrete' },
    { p: [[-438.9, -71.3], [-462, -90.2], [-448, -96.6], [-434.6, -85.4]], surface: 'cobble' }, // the paved yard in front of the kitchen showroom
  ],
  pads: [{ p: [[-464.6, -97], [-470.4, -98.6], [-477.4, -103.6], [-482.8, -107.6], [-488.2, -112.2], [-491.4, -115.4], [-484, -119], [-478, -126], [-460, -112], [-460.6, -98.4]], h: -1.9 }], // forecourt of Inland Ornate, level with the footpath
  // Double arms stand in the divider; the poles on the south side are rusty brown. All of them give cool white light (videos of Aug 2025 and Dec 2026).
  lamps: [
    ...[[-405.5, -34.7], [-425.8, -49.7], [-443, -62.9], [-458.2, -75.2], [-476.3, -89.8]].map(([e, n]) => ({ e, n, H: 9.7, arm: 141.4, double: true, basis: 'measured' })),
    ...[[-505.9, -190.3, 38], [-489.3, -203.9, 36], [-467.6, -220, 34]].map(([e, n, arm]) => ({ e, n, H: 8.6, arm, double: true, drawn: true, basis: 'measured' })),
    // the one on the very nose of the divider: from (-521.2, -163.7) its post stands in bearing 188 and its two heads in 179 and 196, 43 and 36 degrees up, which fits arms that point to compass 56 and 236 (Street View May 2025, looked 2026-12-30)
    { e: -522.3, n: -174.4, H: 8.6, arm: 56, double: true, divider: true /* stands on it: src/improve leads no footpath round it */, drawn: true, basis: 'estimated', map: { height_m: 8.6, basis_position: 'estimated', basis_height: 'estimated', seen: 'yes', looked: '2026-12-30', note: 'brown double lamp on the nose of the divider; bearing read from one view of May 2025, pano sd4rHbtGxI3XMrM4N5OXrQ, heading 167, distance taken from the nose, height from its neighbours of the same kind; it may stand up to 2 m nearer to the circle' } },
    { e: -531.1, n: -111.2, H: 8.6, arm: 176, drawn: true, basis: 'measured' }, { e: -507.4, n: -127.2, H: 8.6, arm: 303, basis: 'measured' }, { e: -515.8, n: -143.6, H: 8.6, arm: 286, basis: 'measured' }, { e: -516.9, n: -162.1, H: 8.6, arm: 268, basis: 'measured' }, { e: -520.2, n: -185, H: 8.6, arm: 52, drawn: true, basis: 'seen' }, { e: -553, n: -113.6, H: 8.6, arm: 178, basis: 'seen' },
    // under the petrol station roof: rows of small white lamps, drawn here as three wide ones; they light the yard and the edge of the road (night drive of Oct 2026, 1:40 and 1:48)
    ...[[-558.6, -160.4], [-562.4, -151.8], [-566.2, -143.2]].map(([e, n]) => ({ e, n, H: 5.8, arm: 66, k: 1.25, glow: true, drawn: true, basis: 'estimated' })),
  ],
  clear: [[-425, -60, 40], [-470, -105, 48], [-480, -70, 40], [-530, -130, 50], [-500, -160, 50], [-470, -200, 40], [-530, -200, 45], [-480, -235, 34]],
  marks: [
    // Concrete panels: the long joint of the Inland side and the cuts across it (C and D looking down)
    { k: 'crack', pts: [[-448.6, -72.4], [-450.2, -73.9], [-452.7, -74.9]] }, { k: 'stain', pts: [[-452, -78], [-462, -86.4], [-470, -93]], w: 0.5, c: '120,96,74' }, { k: 'silt', pts: [[-437.6, -67.4], [-455.4, -81.8], [-463, -87.8], [-471, -94.8]], w: 0.5, c: '150,118,88' },
    { k: 'silt', pts: [[-441.8, -62.5], [-458, -75.6], [-476, -90.2], [-496, -106]], w: 0.45, c: '156,124,92' }, { k: 'silt', pts: [[-426, -48.9], [-458.8, -74.4], [-477, -89.1], [-496.6, -105.2]], w: 0.5, c: '160,128,96' },
    { k: 'silt', pts: [[-452, -57.4], [-466, -69.6], [-484, -84.4]], w: 1.3, c: '164,132,100' }, { k: 'silt', pts: [[-440, -46.6], [-452, -56.8]], w: 1.4, c: '160,130,100' }, { k: 'stain', pts: [[-460, -62], [-468, -69]], w: 0.9 }, { k: 'stain', pts: [[-474, -74], [-482, -81]], w: 0.8 },
    
    // round the circle: worn white ring outside the wall, tyre-dark lanes, the wide round manhole near the kerb, cuts
    { k: 'paint', pts: Array.from({ length: 33 }, (_, i) => [CIRCLE[0] + Math.sin(i / 32 * 6.283) * 6.95, CIRCLE[1] + Math.cos(i / 32 * 6.283) * 6.95]), w: 0.14, a: 0.62 },
    { k: 'joint', pts: [[-509.9, -126.4], [-511.2, -125.8], [-512.6, -126.4], [-513, -127.6], [-512, -128.8], [-510.4, -128.7], [-509.6, -127.6], [-509.9, -126.4]] },
    { k: 'joint', pts: [[-497, -108], [-506, -114.6], [-514, -121.4]] }, { k: 'joint', pts: [[-503, -100.6], [-508, -109], [-504.4, -119.6]] }, { k: 'joint', pts: [[-514.4, -103], [-517, -114], [-512.4, -131]] }, { k: 'joint', pts: [[-516.6, -141], [-524, -145], [-527.6, -152]] }, { k: 'joint', pts: [[-518.4, -152], [-528, -154], [-541, -153]] }, { k: 'joint', pts: [[-517.6, -161.4], [-528, -163], [-542, -162]] }, { k: 'joint', pts: [[-529.6, -146], [-529, -162], [-531, -176]] }, { k: 'joint', pts: [[-538, -112.6], [-539.4, -118.6]] }, { k: 'joint', pts: [[-548, -114.4], [-549, -126], [-545, -137]] },
    { k: 'crack', pts: [[-513.6, -104.4], [-515, -107.8], [-514.2, -110.6], [-516, -113.4]] }, { k: 'crack', pts: [[-520.4, -168], [-524.2, -170.2], [-528.6, -169.4], [-533, -171.6]] }, { k: 'crack', pts: [[-527, -165.6], [-528.4, -170], [-527.4, -174]] }, { k: 'crack', pts: [[-533.4, -160.4], [-535.6, -164.6], [-538.6, -166]] },
    { k: 'patch', pts: [[-524.6, -168], [-529.6, -167], [-530.8, -171.4], [-525.8, -172.8]], c: 'rgba(92,86,80,.45)' }, { k: 'patch', pts: [[-512.4, -128.8], [-514.8, -130.6], [-516.8, -134.6], [-514.6, -135.4]], c: 'rgba(78,72,66,.5)' }, { k: 'break', pts: [[-520.6, -176.6], [-523.4, -175.8], [-524.6, -178.2], [-522, -179.8]] },
    { k: 'silt', pts: [[-516.2, -141], [-518.6, -148], [-519.4, -155], [-518.4, -161.6], [-516, -167.6]], w: 0.55 }, { k: 'silt', pts: [[-528, -109.6], [-533, -112.8], [-544, -114.4], [-560, -115]], w: 0.6 }, { k: 'silt', pts: [[-491, -92], [-498, -95.4], [-507, -100.4], [-516, -101.6]], w: 0.5, c: '156,124,92' }, { k: 'silt', pts: [[-547, -160], [-552, -137], [-557, -130]], w: 1.1 }, { k: 'stain', pts: [[-560, -160], [-565, -138]], w: 1.8 }, { k: 'stain', pts: [[-556.4, -158], [-561.4, -136]], w: 1.2 },
    // KS Rao Road south: grey panels, long crack-like joint off the middle (video July 2026 at 3:29)
    { k: 'joint', pts: [[-513.6, -172.6], [-501.4, -186.6], [-485.4, -200.4], [-471, -211.6], [-452, -223.6]] }, { k: 'crack', pts: [[-498.6, -188.4], [-495, -191.6], [-491.8, -193.4]] }, { k: 'crack', pts: [[-480, -203.8], [-476.4, -207.6], [-471, -210]] }, { k: 'patch', pts: [[-506.4, -181.2], [-503.8, -183.6], [-502.6, -182.8], [-505.2, -180.2]], c: 'rgba(70,68,66,.4)' },
    { k: 'silt', pts: [[-501.6, -184.2], [-484.8, -198.8], [-472, -209.4], [-447, -224.6]], w: 0.5 }, { k: 'silt', pts: [[-514, -182.2], [-489.2, -203], [-468, -219], [-450, -229]], w: 0.4 }, { k: 'silt', pts: [[-514.6, -184], [-489.4, -205], [-468, -221], [-451, -230.4]], w: 0.4 }, { k: 'silt', pts: [[-518, -188.2], [-493.8, -208.8], [-471.6, -225.2], [-454.4, -234.8]], w: 0.5 },
    { k: 'stain', pts: [[-497, -214], [-486, -224]], w: 1 }, { k: 'stain', pts: [[-472, -216], [-458, -223.6]], w: 0.5 },
  ],
  // Mapped outlines replaced by the models below: centres in the map's own coordinates.
  replaces: [[-470, -115], [-444, -100], [-469, -168], [-501, -71], [-459, -44], [-568, -99], [-561, -155], [-545, -204], [-503, -219]],
  buildings: [
    { id: 'inland', name: 'Inland Ornate', p: [[-459.9, -101.5], [-478.6, -114.6], [-477.4, -125], [-433.8, -127.4], [-429.4, -107.2], [-454.1, -96.8]], custom: true, fl: 4, gh: 6.4, fh: 3.8, basis: 'measured' },
    { id: 'kitchens', name: 'Low kitchen showroom', p: [[-435.5, -84.9], [-448.4, -95.5], [-443, -101.2], [-430.4, -91.4]], custom: true, fl: 0, gh: 5, fh: 3, basis: 'measured' },
    { id: 'postoffice', name: 'Kodialbail post office', p: [[-422.3, -59.8], [-438.8, -71.1], [-433.4, -78.8], [-417, -67.6]], custom: true, fl: 1, gh: 3.1, fh: 3.4, basis: 'measured' },
    { id: 'aashray', name: 'Aashray building with the bank', p: [[-466.4, -62], [-457.1, -60.8], [-459.4, -40], [-454, -33.2], [-428.4, -28.1], [-430, -18.4], [-470.8, -25.4]], custom: true, fl: 4, gh: 4.4, fh: 3.1, basis: 'measured' },
    { id: 'oceanpearl', name: 'The Ocean Pearl hotel', p: [[-519, -81.4], [-488.6, -81.4], [-477, -66.8], [-471, -40], [-518, -40]], custom: true, fl: 7, gh: 8, fh: 3.2, basis: 'measured' },
    { id: 'citypoint', name: 'City Point', p: [[-548.8, -107.6], [-526.9, -103.4], [-529.6, -78.6], [-548.4, -80]], custom: true, fl: 4, gh: 5.8, fh: 3.1, basis: 'measured' },
    { id: 'ramabhavan', name: 'Rama Bhavan', p: [[-506, -135.2], [-509.4, -153.5], [-486, -177.6], [-466.4, -203.2], [-459, -190], [-466, -160], [-488.5, -131.8]], custom: true, fl: 8, gh: 4, fh: 3, basis: 'measured' },
    { id: 'paradise', name: 'Paradise row', p: [[-477.7, -224.2], [-513.9, -195.4], [-522.8, -206.6], [-486.6, -235.4]] /* front parallel to the road, 2.4 m behind the kerb: Street View 2tiZ2vQ0E7lqiYIJbVjE0A, May 2025 */, custom: true, fl: 1, gh: 4.4, fh: 3, basis: 'measured' },
  ],
  hoardings: [
    // blue panel between the bank and the hotel, facing the road: both ends crossed from (-437.6, -64.6) heading 231 and (-509, -122.4) heading 52 (panos dedmupeKwTAjbt7gIHzJOw and eB-6Ar5M0WO_wTssmfbikw, May 2025, looked 2026-12-30), good to about 0.5 m; it stood at (-466.4, -63.2) to (-470.8, -57.6) before, where the second picture shows no board
    { a: [-465.9, -69], b: [-465.6, -63.2], h0: 3.4, h: 6.2, art: 'furnish', basis: 'measured' },
  ],
  trees: [
    { e: -426, n: -76, kind: 'broad', s: 1 }, ...[[-428, -99, 1.1], [-424.6, -104, 1.2], [-420.4, -97.4, 1.05], [-416.6, -103.6, 1.2], [-413.4, -92.4, 1.1], [-421.6, -89.4, 1], [-409.6, -97.4, 1.15], [-406.4, -88, 1.05], [-415.4, -84, 1.1]].map(([e, n, s]) => ({ e, n, kind: 'palm', s })), ...[[-511.6, -147.6, 0.95], [-512.8, -151.6, 0.8], [-509.6, -157, 1.05], [-471, -198, 1], [-468, -200.6, 0.95], [-462, -204, 1.1], [-458.4, -205, 0.95], [-472, -234.6, 1.05]].map(([e, n, s]) => ({ e, n, kind: 'palm', s })), { e: -418, n: -95, kind: 'broad', s: 0.9 }, { e: -411, n: -90, kind: 'fine', s: 0.9 },
    { e: -443.8, n: -44.9, kind: 'broad', s: 0.86 },
    // the dark tree over the garden wall below Rama Bhavan: from (-473.4, -209.8) it fills bearings 313 to 324, up to 13 degrees; which trunk carries it and how far off it stands is ESTIMATED (behind the wall, before the building)
    { e: -499.5, n: -177.5, kind: 'fine', s: 1.05, link: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=USKvexDptRlx0ni2W-Zvjw&heading=319', map: { height_m: 11.5, crown_radius_m: 4.4, basis_position: 'estimated', basis_height: 'estimated', seen: 'yes', looked: '2026-12-30', note: 'dark tree with fine leaves behind the garden wall, green almost down to the wall; bearing and height from one view of May 2025, its distance is estimated; species not settled' },
      shape: { r: 0.2, fork: 2.4, leaf: 'fine', size: 1, density: 4.4, twigs: 8, tone: 0.72, bark: '#6f6256', crown: [[0.3, 9.6, 0.4, 2.3, 2], [-1.6, 7.6, -1.2, 2.6, 1.9], [1.9, 7.2, 0.6, 2.6, 1.9], [-0.4, 5.6, -2, 2.6, 1.8], [-1.9, 4.8, 1, 2.4, 1.7], [1, 4.4, 1.8, 2.4, 1.7]] } },
  ],
  // [kind, e, n, compass degrees]: as people leave them
  standing: [
    cars('mpv', -467.6, -99.6, 172, '#c9ccce'), cars('sedan', -470.6, -101.4, 158, '#a49380'), cars('suv', -473.4, -103.2, 163, '#23283a'), cars('hatch', -476.4, -105.2, 150, '#e9eaea'), ['eauto', -480.8, -107.4, 322], cars('suv', -485.6, -112, 58, '#aeb2b5'),
    ...[[-480.7, -118.4, 268], [-480.5, -119.4, 281], [-480.8, -120.3, 262], [-480.4, -121.4, 274], [-480.9, -122.3, 259], [-480.5, -123.4, 277], [-484.7, -116.4, 196], [-485.9, -115.8, 214], [-487.2, -115.6, 188]].map(([e, n, a], i) => [['bike', 'bike', 'scooter', 'bike', 'scooter', 'bike', 'bike', 'scooter', 'bike'][i], e, n, a]),
    // circle and west road: cars nose-in at City Point, the row of rickshaws at Brahma Samaj
    cars('suv', -543.6, -112.2, 206, '#dfe1e0'), cars('hatch', -535.8, -110.4, 202, '#a3262b'), ['scooter', -539.4, -109.6, 24], ['bike', -538.4, -109.2, 12], ['scooter', -537.6, -109.2, 31], ['scooter', -550.4, -110.8, 62], ['bike', -551.6, -110.4, 40], ...[[-566.4, -115.2, 262], [-569.6, -115.7, 257], [-572.9, -116, 264], [-576, -116.7, 259], [-579.4, -117, 266]].map(([e, n, a]) => ['auto', e, n, a]), cars('suv', -585.6, -117.6, 262, '#d9dcdd'), cars('hatch', -590.4, -118, 258, '#7f868c'),
    // yard below the travel desk and along Rama Bhavan
    ...[[-509.9, -140.2, 118], [-510.3, -141.1, 108], [-510.8, -142, 122], [-511.1, -143, 104], [-509, -139.4, 126], [-511.6, -144, 115], [-511.9, -145, 109], [-508.6, -138.4, 112]].map(([e, n, a], i) => [['scooter', 'bike', 'scooter', 'scooter', 'bike', 'scooter', 'bike', 'scooter'][i], e, n, a]), cars('suv', -490, -172, 62, '#3a3d42'), cars('hatch', -488.4, -168.6, 74, '#b3b7ba'), cars('suv', -465, -206.4, 118, '#d9dbdb'), cars('hatch', -462.2, -205, 126, '#8f9498'),
    // taco shop and Paradise row
    ...[[-526.8, -179.9, 218] /* half a metre further in than first set down: a bus in the bend touched it and stood there */, [-527.3, -179, 208], [-528, -178.3, 222], [-529, -177.8, 214]].map(([e, n, a], i) => [['scooter', 'bike', 'scooter', 'scooter'][i], e, n, a]), ['bike', -485.8, -217.6, 218], ['scooter', -486.9, -216.6, 208], ['scooter', -498.6, -206.4, 226], ['bike', -505.8, -200.2, 214], ...[[-450.6, -218.6, 214], [-449.6, -219.2, 206], [-448.6, -219.8, 219], [-447.7, -220.2, 210]].map(([e, n, a], i) => [i % 2 ? 'scooter' : 'bike', e, n, a]),
    // apron of the bank and the hotel
    ...[[-455.7, -58.6, 96], [-455.4, -57.5, 84], [-455.6, -56.4, 101], [-455.2, -55.2, 88], [-455.8, -54.3, 79], [-455.5, -53, 97], [-455.9, -51.8, 90]].map(([e, n, a], i) => [['scooter', 'scooter', 'bike', 'scooter', 'bike', 'scooter', 'bike'][i], e, n, a]),
    ['auto', -452.6, -50.6, 132], cars('suv', -446.6, -41, 186, '#35322f'), cars('hatch', -444.2, -39.9, 178, '#7c1f22'), cars('hatch', -441.2, -39.6, 184, '#dfe2e4'), cars('sedan', -438.4, -42.8, 214, '#a6abb0'), cars('suv', -432.6, -40.6, 236, '#1c1d20'),
    cars('suv', -487.4, -88.4, 40, '#5c5348'), cars('suv', -481.2, -80.4, 304, '#e8e9e8'), cars('suv', -478.6, -77.4, 309, '#8e1f22'), cars('mpv', -484.2, -82.6, 296, '#9da3a8'),
  ],
  views: { inland: { label: 'Inland Ornate', e: -488.5, n: -93.9, heading: 162 }, govindapai: { label: 'The circle at Inland Ornate', e: -509, n: -122.4, heading: 221 } },
};
