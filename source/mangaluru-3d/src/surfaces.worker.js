import { surfaces, setPart } from './surfaces.js';
onmessage = ({ data: { name, part } }) => { setPart(part); const q = surfaces[name](); postMessage({ name, ...q }, [q.map.buffer, q.normalMap.buffer, q.roughnessMap.buffer]); };
