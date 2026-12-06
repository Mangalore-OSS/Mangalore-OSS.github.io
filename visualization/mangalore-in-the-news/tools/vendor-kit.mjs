// Copy the parts of ExplainerKit and Three.js that this page imports into vendor/, and write the page's
// import map. The page then runs as plain ES modules on GitHub Pages, with no bundler.
//
// It reads every `explainerkit/...` import in src/, resolves each one through ExplainerKitJS's package
// exports, follows relative imports from there, and copies only the files it reaches.
//
// Run from the repository root after adding a new explainerkit import:
//   node visualization/mangalore-in-the-news/tools/vendor-kit.mjs [/path/to/ExplainerKitJS]
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const kit = resolve(process.argv[2] || '/Volumes/Untitled/GitHub/ExplainerKitJS');
const here = fileURLToPath(new URL('..', import.meta.url));
const vendor = join(here, 'vendor');
const pkg = JSON.parse(readFileSync(join(kit, 'package.json'), 'utf8'));

const specifiers = new Set();
for (const name of readdirSync(join(here, 'src'))) {
  if (!name.endsWith('.js') || name.startsWith('._')) continue;
  const text = readFileSync(join(here, 'src', name), 'utf8');
  for (const match of text.matchAll(/from\s+['"](explainerkit(?:\/[^'"]+)?)['"]/g)) specifiers.add(match[1]);
}

const IMPORT = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g;
const seen = new Set();
const queue = [];
const imports = {};
for (const spec of [...specifiers].sort()) {
  const key = spec === 'explainerkit' ? '.' : `./${spec.slice('explainerkit/'.length)}`;
  const entry = pkg.exports[key];
  if (!entry) throw new Error(`${spec} is not exported by ExplainerKit`);
  const target = typeof entry === 'string' ? entry : entry.import || entry.default;
  imports[spec] = `./vendor/explainerkit/${target.replace(/^\.\//, '')}`;
  queue.push(join(kit, target));
}
while (queue.length) {
  const file = queue.pop();
  if (seen.has(file)) continue;
  seen.add(file);
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(IMPORT)) {
    const ref = m[1] || m[2] || m[3];
    if (!ref.startsWith('.')) continue; // three and other peers come from the import map
    queue.push(resolve(dirname(file), ref));
  }
}

rmSync(join(vendor, 'explainerkit'), { recursive: true, force: true });
for (const file of seen) {
  const out = join(vendor, 'explainerkit', relative(kit, file));
  mkdirSync(dirname(out), { recursive: true });
  copyFileSync(file, out);
}
copyFileSync(join(kit, 'LICENSE'), join(vendor, 'explainerkit', 'LICENSE'));

mkdirSync(join(vendor, 'three'), { recursive: true });
for (const name of ['three.module.js', 'three.core.js', 'LICENSE']) {
  const from = join(kit, '.local/three', name);
  if (!existsSync(from)) throw new Error(`Missing ${from}. Run "npm run setup:three" in ExplainerKitJS.`);
  copyFileSync(from, join(vendor, 'three', name));
}
imports.three = './vendor/three/three.module.js';

// Write the import map into index.html between its markers.
const map = JSON.stringify({ imports }, null, 2).replace(/\n/g, '\n  ');
const page = join(here, 'index.html');
const html = readFileSync(page, 'utf8');
const marked = /<!-- importmap:start -->[\s\S]*?<!-- importmap:end -->/;
if (!marked.test(html)) throw new Error('index.html needs <!-- importmap:start --> and <!-- importmap:end --> markers');
writeFileSync(page, html.replace(marked, `<!-- importmap:start -->\n  <script type="importmap">\n  ${map}\n  </script>\n  <!-- importmap:end -->`));
console.log(`vendored ${seen.size} ExplainerKit files for ${specifiers.size} imports, plus Three.js`);
