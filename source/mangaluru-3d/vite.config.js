import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
// The page is written next to the other pages of the site. The dataset is read from data/mangaluru-3d, so there is only one copy of it.
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({ base: './', server: { fs: { allow: [at('.'), at('../../data/mangaluru-3d')] } }, build: { outDir: at('../../visualization/mangaluru-3d'), emptyOutDir: true, chunkSizeWarningLimit: 4000 } });
