import { surfaces } from './surfaces.js';
onmessage = ({ data: name }) => { const q = surfaces[name](); postMessage({ name, ...q }, [q.map.buffer, q.normalMap.buffer, q.roughnessMap.buffer]); };
