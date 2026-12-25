// Builds the site and opens it in a hidden Chrome. For scripts that need the real scene: const H = await hidden(); await H.open('?desk'); await H.js('...'); await H.end();
// Without a graphics card (a machine in the cloud): CHROME=/path/to/chromium FLAGS='--use-angle=swiftshader --enable-unsafe-swiftshader --no-sandbox' SLOW=10, SLOW = that many times more patience.
import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { build, preview } from 'vite';
export const root = fileURLToPath(new URL('..', import.meta.url)), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function hidden() {
  const dir = mkdtempSync(join(tmpdir(), 'm3d-')), door = 9400 + process.pid % 500; let c, web; // the door depends on the process, so that two of these can run side by side
  const end = async () => { c?.kill(); await web?.close?.(); await sleep(400); rmSync(dir, { recursive: true, force: true }); };
  try {
    await build({ root, logLevel: 'error', build: { outDir: dir + '/out', emptyOutDir: true, ...(process.env.NAMES ? { minify: false } : {}) } }) /* NAMES=1 keeps the names of functions, for measuring */; web = await preview({ root, logLevel: 'error', build: { outDir: dir + '/out' }, preview: { port: 5393, strictPort: false } });
    c = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--no-first-run', ...(process.env.FLAGS || '--use-angle=metal').split(' '), '--window-size=1280,800', `--user-data-dir=${dir}/p`, `--remote-debugging-port=${door}`, 'about:blank'], { stdio: 'ignore' });
    let L; for (let i = 0; i < 40 && !L; i++) { await sleep(300); L = await fetch(`http://127.0.0.1:${door}/json`).then((r) => r.json()).catch(() => null); } const ws = new WebSocket(L.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); let id = 0; const wait = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); wait.get(d.id)?.(d.result); wait.delete(d.id); };
    const cmd = (method, params) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), js = async (e) => { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
    const until = async (e, ms, what) => { const t = Date.now(); while (!(await js(e).catch(() => false))) { if (Date.now() - t > ms * (+process.env.SLOW || 1)) throw new Error(`took too long: ${what}`); await sleep(150); } return Date.now() - t; };
    return { cmd, js, until, end, open: async (q) => { await cmd('Page.navigate', { url: web.resolvedUrls.local[0] + q }); await sleep(800); await until('!!window.__drive?.stats?.load', +process.env.WAIT || 90000 /* ms; without a graphics chip it takes longer */, 'opening the page'); } };
  } catch (e) { await end(); throw e; }
}
