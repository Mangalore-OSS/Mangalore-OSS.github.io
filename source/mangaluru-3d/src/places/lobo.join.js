// Puts Lobo Prabhu Court into the scene and takes it away again: the same four things as aloysius.join.js (ground, buildPart, forget, lift), over ground of our own (lobo.data.js).
// The hill next door belongs to the campus. Its ground runs under ours at the edge, so both can come and go alone.
import * as THREE from 'three';
import { TOWN as DATA, SHIFT } from '../data/town.js';
import { Kit } from '../kit.js';
import { Signs } from '../route/signs.js';
import { setSeed } from '../textures.js';
import { BOARDS } from '../buildings.js';
import { CROWNS, plantKit } from '../plantkit.js';
import { SHINING } from '../lampmap.js';
import { TAGS } from '../tags.js';
import { groundHeight } from '../terrain.js';
import { road } from '../route/roads.js';
import { H, felt, mine, beyond, BOX, EASE } from './lobo.data.js';
export { LAMPS } from './lobo.data.js';
/** Our ground lies over that of the hill, which reaches in under it. */
export const OVER = true;

const NAME = 'aloysius-lobo'; // begins like the campus parts, so that they keep their flat faces apart from ours too
let there = false;
/** Over our ground our own height; src/main.js asks every open place in turn. */
export const lift = (e, n) => (there && mine(e, n) ? felt(e, n) - groundHeight(e, n) : 0);
const lowest = (e, n, R = [4, 9]) => { let h = H(e, n); for (const d of R) for (let i = 0; i < 8; i++) h = Math.min(h, H(e + Math.cos(i * 0.785) * d, n + Math.sin(i * 0.785) * d)); return h; };
const close = (P, e, n) => { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const a = P[i], b = P[i + 1], x = P[j] - a, y = P[j + 1] - b; if ((b > n) !== (P[j + 1] > n) && e < x * (n - b) / y + a) c = !c; const t = Math.max(0, Math.min(1, ((e - a) * x + (n - b) * y) / (x * x + y * y || 1))); if (Math.hypot(a + x * t - e, b + y * t - n) < 1.3) return true; } return c; };
/** City Centre Road keeps its own paving up to where ours begins; only from there on is it drawn in lobo.js. */
const LANE = road('mall-lane'), laid = (e, n, b) => b > 0.4 && LANE.near(e, n).d < 5.2;
/** Takes the rough far-away shapes out of the way: survey ground sinks below ours; guessed blocks, roads and trees on it go. */
function* clearFar(scene) {
  const on = (e, n) => beyond(e, n) < 3, in1 = (e, n) => e > BOX.e0 && e < BOX.e1 && n > BOX.n0 && n < BOX.n1;
  for (const m of scene.children) if (m.name === 'groundtile') { const p = m.geometry.attributes.position; let hit = 0; for (let i = 0; i < p.count; i++) { const e = p.getX(i), n = -p.getZ(i); if (!in1(e, n)) continue; const b = beyond(e, n); if (b < EASE - 0.6 && !laid(e, n, b)) { p.setY(i, Math.min(p.getY(i), lowest(e, n)) - Math.min(1, (EASE - 0.6 - b) / 2) * 0.7); hit++; } } if (hit) p.needsUpdate = true; yield null; }
  const far = scene.getObjectByName('far'); if (!far) return; const blocks = DATA.buildings.filter((b) => !b.keep).map((b) => { const p = b.p.map((v, i) => v + SHIFT[i % 2]), E = p.filter((_, i) => i % 2 === 0), N = p.filter((_, i) => i % 2); return { p, box: [Math.min(...E) - 1.5, Math.max(...E) + 1.5, Math.min(...N) - 1.5, Math.max(...N) + 1.5], c: [E.reduce((s, v) => s + v, 0) / E.length, N.reduce((s, v) => s + v, 0) / N.length] }; }).filter((b) => on(...b.c) || b.p.some((_, i) => i % 2 === 0 && on(b.p[i], b.p[i + 1])));
  for (const m of far.children) {
    if (m.isInstancedMesh) { const A = m.instanceMatrix.array; let hit = 0; for (let i = 0; i < m.count; i++) { const o = i * 16; if (on(A[o + 12], -A[o + 14])) { for (let q = 0; q < 12; q++) A[o + q] = 0; hit++; } } if (hit) m.instanceMatrix.needsUpdate = true; yield null; continue; }
    const p = m.geometry.attributes.position, I = m.geometry.index; if (m.name === 'skyline' || !p) continue;
    if (!m.geometry.attributes.tag) { let hit = 0; for (let i = 0; i < p.count; i++) { const e = p.getX(i), n = -p.getZ(i); if (in1(e, n) && mine(e, n)) { p.setY(i, Math.min(p.getY(i), lowest(e, n, [6, 14, 24])) - 0.8); hit++; } } if (hit) p.needsUpdate = true; yield null; continue; }
    const count = I ? I.count : p.count, keep = [], g = m.geometry.attributes.tag, gone = new Set(), v = (i) => (I ? I.getX(i) : i); // the second number of a tag is the same for everything on one block, its tanks too
    for (let i = 0; i < count; i += 3) { const a = v(i), b = v(i + 1), c = v(i + 2), e = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, n = -(p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3; if (!far.userData.kept?.has(g.getY(a)) && blocks.some(({ box: q, p: P }) => e > q[0] && e < q[1] && n > q[2] && n < q[3] && close(P, e, n))) gone.add(g.getY(a)); if (i % 30000 === 0) yield null; }
    for (let i = 0; i < count; i += 3) { const a = v(i), e = p.getX(a), n = -p.getZ(a); if (gone.has(g.getY(a)) && blocks.some(({ box: q }) => e > q[0] - 1 && e < q[1] + 1 && n > q[2] - 1 && n < q[3] + 1)) continue; keep.push(a, v(i + 1), v(i + 2)); if (i % 30000 === 0) yield null; } if (keep.length < count) m.geometry.setIndex(keep); yield null;
  }
}

const LISTS = [CROWNS, SHINING]; let taken = null, cleared = false;
/** The ground and the space over it are ours from now on, whichever version comes first. */
export function* ground(scene, id, ready) { if (cleared) return; cleared = true; yield* clearFar(scene); there = true; ready(); }
/** Takes the full version away with all that only it holds; see aloysius.join.js. */
export function forget(id, mats, gone) {
  const T = taken; for (let i = BOARDS.length; i--;) if (gone.has(BOARDS[i].m) || T?.boards.has(BOARDS[i])) BOARDS.splice(i, 1); if (!T) return; T.boards.clear();
  for (const k of T.mats) { const m = mats[k]; if (!m) continue; for (const q of Object.values(m)) if (q?.isTexture) q.dispose(); m.dispose(); delete mats[k]; } for (const [k, t] of TAGS) if (t.kit && T.kits.has(t.kit)) TAGS.delete(k); T.kits.clear();
}
export function* buildPart(part, code, scene, M, { apart, settleIn, ready }) {
  const had = new Set(Object.keys(M)), long = LISTS.map((l) => l.length), again = !!taken, lit = BOARDS.length; setSeed(20973); const root = new THREE.Group(); root.name = NAME; root.visible = false; const kg = new Kit(M), kb = new Kit(M), S = new Signs(), P = plantKit(root, M, H, true); kb.signs = S;
  yield* code.build({ kg, kb, S, P, root, box: BOX, height: H }); yield* kg.steps(root, 'ground'); yield* kb.steps(root, 'buildings'); S.build(root); P.flush(); if (again) LISTS.forEach((l, i) => { l.length = long[i]; });
  const kits = new Set(), all = new Set(); root.traverse((m) => all.add(m)); for (const t of TAGS.values()) if (t.kit === kg || t.kit === kb || t.parts.some((q) => all.has(q.mesh))) kits.add(t.kit); taken = { boards: new Set(BOARDS.slice(lit)), kits, mats: Object.keys(M).filter((k) => !had.has(k)) }; yield null;
  yield* apart(root, scene.children.filter((o) => o.name.startsWith('aloysius-'))); yield* ground(scene, part.id, ready); scene.add(root); yield* settleIn(root); yield root;
}
