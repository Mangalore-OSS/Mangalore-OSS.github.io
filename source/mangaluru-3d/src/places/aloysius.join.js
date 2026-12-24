// Puts one part of the St Aloysius campus into the scene, and takes it away again. Which parts there are: parts.js. When each stands: src/nearby.js. Imported only on computers, only when somebody goes near it or the address asks for it, never in the race.
// A generator, like every other piece: it pauses often, and nothing shows until all of it is finished.
import * as THREE from 'three';
import { TOWN as DATA, SHIFT } from '../data/town.js';
import { Kit } from '../kit.js';
import { Signs } from '../route/signs.js';
import { rr, setSeed } from '../textures.js';
import { BOARDS } from '../buildings.js';
import { CROWNS, plantKit } from '../plantkit.js';
import { SHINING } from '../lampmap.js';
import { TAGS } from '../tags.js';
import { BOXES, EASE, YAW, local, owner, reach, cleared, open, campusHeight, lift as bare } from './aloysius.data.js';

/** Bare ground of the finished parts, and on it what a part has laid (code.raise): footpaths, slabs. Only while that part stands. */
const laid = new Map(); export const lift = (e, n) => { const v = bare(e, n); if (v) { for (const f of laid.values()) { const h = f(e, n); if (h) return v + h; } if (e < -76 && e > -116 && n < -494 && n > -530 && inside(WESTPATH, e, n)) return v + 0.17; } return v; };
/** West end of the footpath on the south side of Light House Hill Road (SK and SB in aloysius.hill.data.js). It is so far from the middle of the hill that people walk here while only the light copy of the hill stands, which draws the paving too. */
const WESTPATH = [[-116, -528.6], [-100.4, -515], [-76.7, -494.7], [-78, -500.4], [-101.7, -520.7], [-111.6, -529.2]], inside = (P, e, n) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [x, y] = P[j]; if ((b > n) !== (y > n) && e < (x - a) * (n - b) / (y - b) + a) c = !c; } return c; };
/** Floors above floors for somebody on foot in Xavier Block (code.feet). src/main.js knows one set at a time and asks floors(): with the set that counted before, or null when a part goes. Only there while the inside stands, so that other parts of the campus never put away floors that are not theirs. */
let flat = null, here = null, before = null; export let floors; const rule = (s) => { if (!s && !here) { floors = undefined; return before; } if (s !== flat) before = s; return flat; };
/** Street lamps of the part that was finished last, in the form src/env.js reads. src/main.js adds them once for each part, right after it is built. */
export const LAMPS = [];
/** A sheet over the campus ground, one square every `cell` metres where keep(e, n) says so. up: metres above the bare ground, tint: colour, z: size of the pattern. */
export function* sheet(k, BOX, mat, cell, keep, up, tint, z = 1) {
  const W = Math.ceil((BOX.e1 - BOX.e0) / cell) + 1, D = Math.ceil((BOX.n1 - BOX.n0) / cell) + 1, pos = [], uv = [], col = [], id = [], to = new Int32Array(W * D).fill(-1), c = new THREE.Color(), cs = Math.cos(YAW), sn = Math.sin(YAW);
  const corner = (i, j) => { const q = j * W + i; if (to[q] < 0) { const e = BOX.e0 + i * cell, n = BOX.n0 + j * cell; to[q] = pos.length / 3; pos.push(e, campusHeight(e, n) + up(e, n), -n); uv.push(z * (e * cs + n * sn) + 2.6 * Math.sin(n * 0.23 + 1.3 * Math.sin(e * 0.11)), z * (n * cs - e * sn) + 2.6 * Math.sin(e * 0.19 + 1.7 * Math.sin(n * 0.13))); c.set(tint(e, n)).multiplyScalar(0.86 + 0.16 * Math.sin(e * 0.37 + Math.sin(n * 0.29) * 2) * Math.sin(n * 0.31 - e * 0.09)); col.push(c.r, c.g, c.b); } return to[q]; };
  for (let j = 0; j < D - 1; j++) for (let i = 0; i < W - 1; i++) { if (i === 0 && j % 16 === 0) yield null; if (!keep(BOX.e0 + (i + 0.5) * cell, BOX.n0 + (j + 0.5) * cell)) continue; const a = corner(i, j), b = corner(i + 1, j), d = corner(i, j + 1), e = corner(i + 1, j + 1); id.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(id); g.computeVertexNormals(); k.frame(); k.add(mat, g);
}
/** Takes the rough far-away shapes out of the way: the ground sinks below ours, guessed blocks and guessed trees on the hilltop go. */
function* clearFar(scene, part) {
  const ours = (e, n) => owner(e, n) === part, gone1 = (e, n) => ours(e, n) || cleared(part, e, n) || (part === 'school' && inHall(e, n));
  for (const m of scene.children) if (m.name === 'groundtile') { const p = m.geometry.attributes.position; let hit = 0; for (let i = 0; i < p.count; i++) { const e = p.getX(i), n = -p.getZ(i); if (!ours(e, n)) continue; const b = reach(e, n, part); if (b < EASE - 0.6) { p.setY(i, Math.min(p.getY(i), lowest(e, n)) - Math.min(1, (EASE - 0.6 - b) / 2) * 0.7); hit++; } } if (hit) p.needsUpdate = true; yield null; }
  const far = scene.getObjectByName('far'); if (!far) return; const blocks = DATA.buildings.filter((b) => !b.keep).map((b) => { let e0 = 1e9, e1 = -1e9, n0 = 1e9, n1 = -1e9, e = 0, n = 0; for (let i = 0; i < b.p.length; i += 2) { const x = b.p[i] + SHIFT[0], y = b.p[i + 1] + SHIFT[1]; e0 = Math.min(e0, x); e1 = Math.max(e1, x); n0 = Math.min(n0, y); n1 = Math.max(n1, y); e += x; n += y; } const m = b.p.length / 2; return { p: b.p.map((v, i) => v + SHIFT[i % 2]), box: [e0 - 1.5, e1 + 1.5, n0 - 1.5, n1 + 1.5], c: [e / m, n / m] }; }).filter((b) => gone1(...b.c) || (() => { for (let i = 0; i < b.p.length; i += 2) if (ours(b.p[i], b.p[i + 1]) && reach(b.p[i], b.p[i + 1], part) < 2) return true; return false; })());
  for (const m of far.children) {
    if (m.isInstancedMesh) { const A = m.instanceMatrix.array; let hit = 0; for (let i = 0; i < m.count; i++) { const o = i * 16; if (gone1(A[o + 12], -A[o + 14])) { for (let q = 0; q < 12; q++) A[o + q] = 0; hit++; } } if (hit) m.instanceMatrix.needsUpdate = true; yield null; continue; }
    const p = m.geometry.attributes.position, I = m.geometry.index; if (m.name === 'skyline' || !p) continue;
    if (!m.geometry.attributes.tag) { for (let i = 0; i < p.count; i++) { const e = p.getX(i), n = -p.getZ(i); if (ours(e, n)) p.setY(i, Math.min(p.getY(i), lowest(e, n, [6, 14, 24])) - 0.8); } p.needsUpdate = true; yield null; continue; }
    const count = I ? I.count : p.count, keep = [], g = m.geometry.attributes.tag, gone = new Set(), v = (i) => (I ? I.getX(i) : i); // the second number of a tag is the same for everything on one block, its tanks too
    for (let i = 0; i < count; i += 3) { const a = v(i), b = v(i + 1), c = v(i + 2), e = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, n = -(p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3; if (!far.userData.kept?.has(g.getY(a)) && blocks.some(({ box: q, p: P }) => e > q[0] && e < q[1] && n > q[2] && n < q[3] && close(P, e, n))) gone.add(g.getY(a)); if (i % 30000 === 0) yield null; }
    for (let i = 0; i < count; i += 3) { const a = v(i), e = p.getX(a), n = -p.getZ(a); if (gone.has(g.getY(a)) && blocks.some(({ box: q }) => e > q[0] - 1 && e < q[1] + 1 && n > q[2] - 1 && n < q[3] + 1)) continue; keep.push(a, v(i + 1), v(i + 2)); if (i % 30000 === 0) yield null; } if (keep.length < count) m.geometry.setIndex(keep); yield null;
  }
}
const lowest = (e, n, R = [4, 9]) => { let h = campusHeight(e, n); for (const d of R) for (let i = 0; i < 8; i++) h = Math.min(h, campusHeight(e + Math.cos(i * 0.785) * d, n + Math.sin(i * 0.785) * d)); return h; };
const inHall = (e, n) => { const [s, t] = local(e, n); return s > -2 && s < 54 && t > 10 && t < 49; };
const close = (P, e, n) => { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const a = P[i], b = P[i + 1], x = P[j] - a, y = P[j + 1] - b; if ((b > n) !== (P[j + 1] > n) && e < x * (n - b) / y + a) c = !c; const t = Math.max(0, Math.min(1, ((e - a) * x + (n - b) * y) / (x * x + y * y || 1))); if (Math.hypot(a + x * t - e, b + y * t - n) < 1.3) return true; } return c; };

/** What a part left behind in the lists of the whole scene while it was drawn, so that it can go with it. */
const LISTS = [CROWNS, SHINING], TAKEN = new Map(), cleared1 = new Set();
/** The ground of a part and the space over it are ours from now on. Once for each part, whichever version of it comes first. */
export function* ground(scene, id, ready) { if (cleared1.has(id)) return; cleared1.add(id); yield* clearFar(scene, id); open(id); ready(); }
/** Takes the full version away with all that only it holds. The crowns and lit boards stay in their lists, for shade and lamplight: the light version still stands there. gone: what release() returned. */
export function forget(id, mats, gone) { laid.delete(id);
  if (id === 'xavierin') here = null;
  const T = TAKEN.get(id); for (let i = BOARDS.length; i--;) if (gone.has(BOARDS[i].m) || T?.boards.has(BOARDS[i])) BOARDS.splice(i, 1); if (!T) return; T.boards.clear();
  for (const k of T.mats) { const m = mats[k]; if (!m) continue; for (const q of Object.values(m)) if (q?.isTexture) q.dispose(); m.dispose(); delete mats[k]; } for (const [k, t] of TAGS) if (t.kit && T.kits.has(t.kit)) TAGS.delete(k); T.kits.clear();
}
/** part: one entry of parts.js. o: { apart, settleIn } from src/main.js; ready() is called as soon as the new ground counts. Yields null at every pause and the finished root at the end. */
export function* buildPart(part, code, scene, M, { apart, settleIn, ready }) {
  const had = new Set(Object.keys(M)), long = LISTS.map((l) => l.length), again = TAKEN.has(part.id), lit = BOARDS.length; setSeed(41822); const root = new THREE.Group(); root.name = `aloysius-${part.id}`; root.visible = false; const kg = new Kit(M), kb = new Kit(M), S = new Signs(), P = plantKit(root, M, campusHeight, true), box = BOXES[part.id]; kb.signs = S;
  // Two parts lay their squares on grids of their own. A square that only touches our ground is laid as well, and dips below the neighbour's there: strips along the borders were laid by neither, and one saw through the ground.
  const whose = new Map(), at = (e, n) => { const q = `${e.toFixed(2)},${n.toFixed(2)}`; let w = whose.get(q); if (w === undefined) whose.set(q, (w = owner(e, n))); return w; }, touches = (e, n, r) => { const w = owner(e, n); return w === part.id || (w !== null && [-r, r].some((x) => [-r, r].some((y) => at(e + x, n + y) === part.id))); };
  /** Bare earth over all ground of this part. keep: where it may lie; up: metres above the ground (put it lower where paving covers it); tint: colour. */
  const soil = ({ cell = 1.25, keep = () => true, up = () => 0.03, tint = () => '#b7c79f', mat = 'soil', z = 1 } = {}) => (box ? sheet(kg, box, mat, cell, (e, n) => touches(e, n, cell / 2) && keep(e, n), (e, n) => (at(e, n) === part.id ? up(e, n) : -0.08) - 0.18 * Math.max(0, Math.min(1.5, (reach(e, n, part.id) - EASE + 2) / 2)), tint, z) : []);
  yield* code.build({ kg, kb, S, P, root, soil, box, height: campusHeight }); yield* kg.steps(root, 'ground'); yield* kb.steps(root, 'buildings'); S.build(root); P.flush(); if (again) LISTS.forEach((l, i) => { l.length = long[i]; }); { const kits = new Set(), all = new Set(); root.traverse((m) => all.add(m)); for (const t of TAGS.values()) if (t.kit === kg || t.kit === kb || t.parts.some((q) => all.has(q.mesh))) kits.add(t.kit); TAKEN.set(part.id, { boards: new Set(BOARDS.slice(lit)), kits, mats: Object.keys(M).filter((k) => !had.has(k)) }); } yield null; yield* apart(root, scene.children.filter((o) => o.name.startsWith('aloysius-'))); yield* ground(scene, part.id, ready); scene.add(root); yield* settleIn(root); if (code.feet && !new URLSearchParams(location.search).has('walk')) { here = root; flat ||= yield* code.feet([scene.getObjectByName('aloysius-xavier'), root].filter(Boolean), () => !!here?.visible); floors = rule; } LAMPS.splice(0, LAMPS.length, ...(code.LAMPS || [])); if (code.raise) laid.set(part.id, code.raise); yield root;
}
