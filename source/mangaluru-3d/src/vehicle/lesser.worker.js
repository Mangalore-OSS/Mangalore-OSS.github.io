import { lessen } from './lesserwork.js';
onmessage = async ({ data: { id, d, steps } }) => { try { const L = (await lessen(d, steps)).map((a) => a.slice()); postMessage({ id, L }, L.map((a) => a.buffer)); } catch (e) { postMessage({ id, error: e.message }); } };
