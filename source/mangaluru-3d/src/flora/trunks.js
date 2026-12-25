// Where every tree and palm stands that was drawn so far: [e, n, reach of its crown]. For whoever has to take one out again (src/improve/sweep.js).
const seen = new Map();
export const trunk = (e, n, reach, lean = [0, 0]) => { seen.set(`${e.toFixed(1)},${n.toFixed(1)}`, [e, n, reach, lean[0], lean[1]]); };
export const trunks = () => [...seen.values()];
