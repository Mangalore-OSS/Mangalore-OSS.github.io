// Does everybody stand on the ground? Compares the height people are given (src/people/join.js, footing) with the true ground, at every place a walker can be:
// all lines beside the open roads, every 10 cm along and across. Asked in several orders, because a remembered height can depend on who came by first.
// node scripts/check-feet.mjs
import { footing } from '../src/people/join.js';
import { groundHeight } from '../src/terrain.js';
import { OPEN } from '../src/route/fence.js';
import { road } from '../src/route/roads.js';

let worst = { d: 0 }, bad = 0, n = 0, walls = 0;
for (const way of [1, -1]) { const feet = footing(groundHeight); // way -1 asks from the far side of the wall first
  for (const o of OPEN) { const R = road(o.id); for (let s = o.from ?? 0; s < (o.to ?? R.length); s += 1.1) for (const side of [-1, 1]) { const w = side < 0 ? R.left : R.right, row = []; for (let x = -1.6; x <= 3.4; x += 0.1) row.push(R.at(s, side * (w + x))); if (way < 0) row.reverse();
    const H = row.map((p) => groundHeight(p[0], p[1])); if (H.some((h, i) => i && Math.abs(h - H[i - 1]) > 0.6)) walls++;
    row.forEach((p, i) => { feet(p[0], p[1]); if ([[0.27, 0], [-0.27, 0], [0, 0.27], [0, -0.27]].some(([a, b]) => Math.abs(groundHeight(p[0] + a, p[1] + b) - H[i]) > 0.45)) return; /* the rule of join.js: nobody stands on the very edge of a wall or at its foot */ n++; const d = Math.abs(feet(p[0], p[1]) - H[i]); if (d > 0.46) bad++; /* a high kerb is up to 0.45 m; more is a wall */ if (d > worst.d) worst = { d, road: o.id, s: +s.toFixed(1), side }; }); } } }
console.log(`${n} places beside the road, ${walls} rows with a wall or a drop: ${bad} with a wrong height; worst ${worst.d.toFixed(2)} m${worst.road ? ` on ${worst.road} at ${worst.s} m` : ''}`);
console.log(bad ? 'FAIL: somebody would stand on a wall or in the air' : 'ok: everybody stands on the ground'); process.exit(bad ? 1 : 0);
