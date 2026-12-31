// What one hears of the Kambala: the crowd, drums and horn, hooves in the water, calls, and a loudspeaker on a pole.
// It has its own way to the ears beside the town (src/sound), so that the town can fall silent while somebody remembers. Muting the page mutes this too.
import { RATE } from './noise.js';
import { at } from './field.js';

/** A recording for the loudspeaker lies beside this file; `voice` in the settings holds its name. None yet. */
const VOICES = import.meta.glob('./*.{mp3,m4a,ogg}', { query: '?url', import: 'default' });
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** town: createSound() of src/sound. voice: file name of a real recording for the loudspeaker, or null. */
export function kambalaSound(town, camera, { voice = null } = {}) {
  const B = {}, L = {}; let ctx = null, bus = null, press = null, worker = null, ended = false, open = 0, real = null, last = { hoof: -1 };
  const make = () => { if (worker || ended) return; worker = new Worker(new URL('./noise.worker.js', import.meta.url), { type: 'module' }); worker.onmessage = ({ data: d }) => { if (d.end) { worker.terminate(); worker = null; ended = true; return; } B[d.name] = d; }; };
  const buffer = (name) => { const d = B[name]; if (!d || !ctx) return null; if (!d.b) { d.b = ctx.createBuffer(1, d.x.length, RATE); d.b.copyToChannel(d.x, 0); d.x = null; } return d.b; };
  /** How loud something at (e, n) is, and from which side it comes. */
  const E = { g: 0, pan: 0 }, place = (e, n, size) => { const m = camera.matrixWorld.elements, x = e - m[12], z = -n - m[14], d = Math.hypot(x, z), l = Math.hypot(m[0], m[2]) || 1; E.g = size / (size + d); E.pan = d > 0.5 ? clamp(0.8 * (x * m[0] + z * m[2]) / (l * d), -0.85, 0.85) : 0; return E; };
  const wire = () => { if (bus || !town.ctx) return !!bus; ctx = town.ctx; const c = ctx.createDynamicsCompressor(); c.threshold.value = -15; c.ratio.value = 4; c.attack.value = 0.005; c.release.value = 0.25; c.connect(ctx.destination); bus = ctx.createGain(); bus.gain.value = 0; bus.connect(c); press = c; return true; };
  const loop = (name) => { if (L[name]) return L[name]; const b = buffer(name); if (!b) return null; const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(p).connect(bus); s.start(0, Math.random() * b.duration); return (L[name] = { s, g, p, was: -1, set(v, pan = 0, slow = 0.25) { if (Math.abs(v - this.was) < 0.004) return; this.was = v; g.gain.setTargetAtTime(v, ctx.currentTime, slow); p.pan.setTargetAtTime(pan, ctx.currentTime, slow); } }); };
  const once = (name, v, pan = 0, rate = 1, wait = 0) => { if (open < 0.02 || ctx?.state !== 'running') return; const b = buffer(name); if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; p.pan.value = pan; s.connect(g).connect(p).connect(bus); s.start(ctx.currentTime + wait); };
  /** The real voice, once, from the moment the memory opens: through a horn on a pole, with its echo between the houses. */
  const speak = () => { const s = ctx.createBufferSource(), hi = ctx.createBiquadFilter(), lo = ctx.createBiquadFilter(), late = ctx.createDelay(1), back = ctx.createGain(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = real.b; hi.type = 'highpass'; hi.frequency.value = 480; lo.type = 'lowpass'; lo.frequency.value = 2800; late.delayTime.value = 0.21; back.gain.value = 0.3; g.gain.value = 0; s.connect(hi).connect(lo).connect(g); lo.connect(late).connect(back).connect(late); back.connect(g); g.connect(p).connect(bus); s.start(); Object.assign(real, { s, g, p, on: true }); };
  const pick = (n) => Math.floor(Math.random() * n), MIC = at(57, 1.6), BAND = at(89, 1.5); let next = { shout: 3, whistle: 5, horn: 4, snort: 2 }, deep = 0;
  return { make, get made() { return ended; }, get names() { return Object.keys(B); },
    /** x: { open 0..1 how far the memory is there, cheer 0..1, beat 0..1, running, teams: [{e, n, v, wet}], start: [e, n] } */
    update(dt, x) {
      if (!wire()) return; if (ctx.state !== 'running') return; const on = town.prefs.on ? x.open : 0; if (Math.abs(on - open) > 0.004 || (!on && open)) { open = on; bus.gain.setTargetAtTime(open * 0.95, ctx.currentTime, 0.1); }
      const low = clamp(x.open * 1.6); if (Math.abs(low - deep) > 0.01 || (!low && deep)) { deep = low; if (town.out && town.prefs.on) town.out.gain.setTargetAtTime(0.9 * (1 - 0.93 * deep), ctx.currentTime, 0.15); }
      if (open < 0.002) return; const c = x.cheer, a = place(...MIC, 20), pan = a.pan, near = a.g;
      loop('murmur')?.set(0.5 - 0.2 * c); loop('roar')?.set(c ** 1.4 * 0.95, 0, 0.35);
      if (voice && !real) { real = { ok: false }; Promise.resolve(VOICES['./' + voice]?.()).then((a) => fetch(a)).then((r) => r.arrayBuffer()).then((q) => ctx.decodeAudioData(q)).then((b) => { real.b = b; real.ok = true; }).catch(() => {}); }
      if (real?.ok) { if (x.memory && !real.on) speak(); real.g?.gain.setTargetAtTime(near * 0.8, ctx.currentTime, 0.2); real.p?.pan.setTargetAtTime(pan, ctx.currentTime, 0.2); } else { loop('speaker')?.set(near * (x.running ? 0 : 0.42), pan, 0.12); loop('speaker-hot')?.set(near * (x.running ? 0.55 : 0), pan, 0.12); }
      { const d = place(...BAND, 9); loop('drums')?.set(d.g * (0.35 + 0.75 * x.beat), d.pan); if ((next.horn -= dt) < 0) { next.horn = 5 + 6 * Math.random() - 2.5 * x.beat; once('kombu-' + pick(2), d.g * 0.75, d.pan, 0.98 + 0.04 * Math.random()); } }
      let s = 0, sp = 0; for (const q of x.teams) if (q.v > 2 && q.wet) { const d = place(q.e, q.n, 9); if (d.g * q.v > s) { s = d.g * q.v; sp = d.pan; } } loop('spray')?.set(Math.min(1, s * 0.12), sp, 0.1);
      if ((next.shout -= dt) < 0) { next.shout = x.running ? 0.35 + 0.5 * Math.random() : 1.6 + 3 * Math.random(); const q = x.running ? x.teams[pick(2)] : null, d = q ? place(q.e, q.n, 11) : place(...x.start, 9); once('shout-' + pick(x.running ? 4 : 3), (q ? 0.7 : 0.5) * d.g, d.pan, 0.92 + 0.18 * Math.random()); }
      if ((next.whistle -= dt) < 0) { next.whistle = 1 + 6 * Math.random() * (1.15 - c); once('whistle-' + pick(3), 0.05 + 0.16 * Math.random() * (0.4 + c), Math.random() * 1.6 - 0.8, 0.93 + 0.16 * Math.random()); }
      if (!x.running && (next.snort -= dt) < 0) { next.snort = 1.5 + 4 * Math.random(); const q = x.teams[pick(2)], d = place(q.e, q.n, 7); once('snort-' + pick(2), d.g * 0.8, d.pan, 0.85 + 0.3 * Math.random()); }
    },
    /** A hoof comes down in the water. */
    hoof(e, n, hard) { let k; do k = pick(5); while (k === last.hoof); last.hoof = k; const d = place(e, n, 8); once('hoof-' + k, d.g * (0.35 + 0.75 * hard), d.pan, 0.86 + 0.3 * Math.random()); },
    whistle(v = 0.3) { once('whistle-1', v); once('whistle-2', v * 0.8, 0.3, 1.05, 0.5); },
    close() { for (const k in L) { L[k].s.stop(); delete L[k]; } if (real?.on) { real.s.stop(); real.on = false; } if (bus) bus.gain.setTargetAtTime(0, ctx.currentTime, 0.05); open = 0; if (town.out && town.prefs.on && deep) town.out.gain.setTargetAtTime(0.9, ctx.currentTime, 0.3); deep = 0; },
    /** For good: nothing is worked out any more, and nothing stays joined to the ears. A short while later, so that what fades may fade. */
    dispose() { if (bus) this.close(); worker?.terminate(); worker = null; ended = true; const a = bus, b = press; bus = press = null; if (a) setTimeout(() => { a.disconnect(); b.disconnect(); }, 600); } };
}
