// Music of the drive, composed as code by GPT-6.3-Astra (Codex CLI) on 22 Dec 2026 for this project. Original tunes; no samples.
// Court Road • five little scores for a drive through Mangaluru.
// Tempo is in quarter notes. The race counts two groups of three eighths.
const settings = {
  day:   ['First Bus Up the Hill',    80, 24, 4, 62, 2.45, .22],
  night: ['Last Shop Open',           58, 24, 3, 60, 3.2,  .28],
  rain:  ['Inside the Rain',          52, 16, 4, 60, 4.6,  .36],
  race:  ['Catch the Green',         108, 32, 3, 62, 1.65, .16],
  film:  ['The Turn at Court Road',  100, 18, 4, 62, 3.15, .26]
}
export const TRACKS = {}
for (const [id, [title, bpm, bars, beats]] of Object.entries(settings))
  TRACKS[id] = { title, seconds: bars * beats * 60 / bpm, bpm }

// Lower case = middle octave, capitals = upper, minus = lower.
// Each token is pitch + beats. A dot is silence. Two pitches together
// slide from the first to the second. ! is a quick grace, ~ a rocking note.
// Across the five tunes the same little up-the-road call is sa ri PA ri sa.
const scales = {
  day:   { s:0, r:2, g:4, p:7, d:9 },             // D Mohanam
  night: { s:0, r:2, g:3, m:5, p:7, d:9, n:10 }, // C Kharaharapriya
  rain:  { s:0, r:2, m:5, p:7, n:10 },            // C Madhyamavati
  race:  { s:0, r:2, g:4, p:7, n:11 },            // D Hamsadhwani
  film:  { s:0, r:2, g:4, m:5, p:7, d:9, n:10 }  // D Harikambhoji
}

function score(id) {
  const [, , bars, meter, key] = settings[id]
  const pitch = q => key + scales[id][q.slice(-1).toLowerCase()]
    + (q[0] === '-' ? -12 : q === q.toUpperCase() ? 12 : 0)
  const notes = []
  function put(v, at, dur, midi, level, pan, from, turn, lead = false) {
    notes.push({v, at, dur, midi, level, pan, from, turn, lead})
  }
  function line(bar, v, gain, music, pan = v === 'flute' ? .14 : -.14) {
    let at = (bar - 1) * meter
    for (const measure of music.split('|')) {
      const start = at
      for (const token of measure.trim().split(/\s+/)) {
        const [, head, turn, time] = token.match(/^(-?[a-zA-Z]+|\.)([~!]?)(\d*\.?\d+)$/)
        const grace = head.length > 1 && head.at(-2) !== '-' ? head.slice(0,-1) : undefined
        const q = grace ? head.at(-1) : head
        const dur = Number(time)
        if (q !== '.') {
          const accent = at === start ? 1.06 : dur <= .5 ? .87 : 1
          put(v, at, dur, pitch(q), gain * accent, pan, grace && pitch(grace), turn, true)
        }
        at += dur
      }
      if (at - start !== meter) throw Error(id + ' bar ' + (start / meter + 1) + ' ' + measure)
    }
  }

  // Voicings run from the left hand upwards. Open fifths leave room for
  // a note to bend without catching on the neighbouring chord tone.
  function changes(dict, progression, play) {
    const sequence = progression.split(/\s+/)
    if (sequence.length !== bars) throw Error(id + ' chord count')
    sequence.forEach((name, i) => {
      const chord = dict[name].split(' ').map(pitch)
      const add = (v, t, d, k, a, p = 0) => put(v, i * meter + t, d, chord[k], a, p)
      const bed = (a, d = meter, t = 0) => {
        add('reed', t, d, 0, a, -.36)
        add('reed', t + .055, d, 2, a * .72, .46)
        add('reed', t + .11, d, 3, a * .46, -.19)
      }
      play(i, add, bed, chord)
    })
  }
  function hit(v, at, level, pan) { put(v, at, 0, 0, level, pan) }

  if (id === 'day') {
    // Mohanam. The string asks twice, the flute stretches its answer
    // over the bar line. After the climb the two trade the opening again.
    line(1, 'string', .81, 's.5 r.5 rp1.5 r.5 s1 | .1 -ds.5 r.5 g~1.5 ..5')
    line(3, 'string', .78, 'p.75 pd!.25 p.5 g1 r.5 s1 | r2 .1 -p.5 -d.5')
    line(5, 'flute', .71, 's1 rg1.5 p.5 d1 | dp1.5 g.5 r.75 rs!.25 .1')
    line(7, 'flute', .69, 'g.5 p.5 pd1.5 p.5 g1 | rs2.5 .1.5')
    line(9, 'string', .81, '..5 s.5 r.5 gp1 g.5 r1 | s1.5 -d.5 s.5 r.5 g1')
    line(11, 'flute', .68, 'p1.5 d.5 p.5 g.5 r1 | g~2 .1 p.5 d.5')
    line(13, 'flute', .76, 'dS2 d.5 p1 g.5 | p1 pd1.5 ..5 p.5 d.5')
    line(15, 'string', .76, 'S.75 SR!.25 S.5 d1 p.5 g1 | p2 .1 r.5 g.5')
    line(17, 'string', .79, 'p.75 rg!.25 r.5 s1 ..5 -d1 | -ds1.5 r.5 g.5 p1 ..5')
    line(19, 'flute', .66, '..5 d1 p.5 g1 gr!.5 g.5 | rs2 .2')
    line(21, 'string', .77, 's.5 r.5 rp1.5 r.5 s1 | .1 g.5 r.5 -ds1.5 ..5')
    line(23, 'flute', .64, 'r1 gp1.5 g.5 r1 | rs2 .1 -p.5 -d.5')
    changes({
      A:'-p s g p R', B:'-d s g d S', E:'-p r p d R', F:'-g -p s g p',
      D:'s g p d S', G:'-d r g p d'
    }, 'A B D E B E G A A B E F B G D E F B G A A B E A', (i, a, bed) => {
      bed(i % 4 === 3 ? .24 : .18, 3.72)
      a('felt', 0, 2.1, 0, .54, -.28)
      a('felt', .045, 1.25, 2, .37, .25)
      a('felt', 1.5, 1, 1, .34, -.4)
      if (i % 4 !== 3) a('felt', 2.5, 1.3, 3, .32, .39)
      if (i % 4 === 1 || i === 19) a('string', 3.5, .47, 4, .21, .56)
      if (i >= 4 && i < 20) {
        hit('pot', 4*i + (i % 2 ? 1.5 : 0), .22, -.42)
        if (i % 4 === 2) hit('tik', 4*i + 3.5, .16, .37)
      }
    })
  }

  if (id === 'night') {
    // Kharaharapriya. A minor third colours the shop-light waltz.
    // The held sixth in the middle eight briefly lets some warmth in.
    line(1, 'felt', .96, 's.5 r.5 p2 | r.5 s1.5 .1 | -n1 s.5 r1.5 | g2 .1')
    line(5, 'string', .75, '.1 g.5 m.5 p1 | mp1.5 g.5 s1 | g~1.5 r.5 -ns1 | -n1.5 -p.5 .1')
    line(9, 'flute', .66, 's1 r.5 rp1.5 | r1 s1.5 ..5 | g1 gm.5 p1.5 | d~2.5 ..5')
    line(13, 'flute', .64, 'p1 n.5 p1.5 | mg1.5 gr!.5 s1 | .1 r.5 g.5 m1 | gr2 .1')
    line(17, 'felt', .91, 'g.5 m.5 p2 | g1 r1 s1 | -n1.5 s.5 r1 | s1.5 .1.5')
    line(21, 'string', .7, '..5 s.5 r.5 rp1.5 | r.5 s2 ..5 | -n1 -p.5 -ns1.5 | .3')
    changes({
      C:'-p s g p R', B:'-n r m p S', F:'-d s m p S', G:'-p -n r m p',
      E:'-n g p n R', A:'s g m d S'
    }, 'C F G C E C F G C F E A E C F G E F G C C F G C', (i, a, bed) => {
      bed(i < 8 ? .18 : .23, 2.88)
      a('felt', 0, 2.35, 0, .52, -.34)
      if (i % 4 !== 3) {
        a('felt', i % 4 === 2 ? 1.54 : 1.04, 1.4, 2, .31, .29)
        a('felt', 1.11, 1.6, i % 2 ? 1 : 3, .25, .48)
      } else {
        a('felt', 2, .93, 1, .31, .28)
      }
      if ([3,7,13,19,23].includes(i)) a('string', 2.5, .71, 3, .25, -.53)
    })
  }

  if (id === 'rain') {
    // Madhyamavati, no third. Long rests let the roof answer. A narrow
    // initial call opens out to the high tonic in bars 9–12.
    line(1, 'flute', .64, 's1 r1 mp2 | mr1.5 s1.5 .1 | .1 -ns1 r2 | m~2.5 .1.5')
    line(5, 'string', .73, 'p1.5 n.5 p1 m1 | mr2.5 .1.5 | .1.5 m.5 p1.5 r.5 | -ns2 .2')
    line(9, 'flute', .71, 'm1.5 p.5 pn2 | nS2.5 .1.5 | n1 p1 pm1.5 r.5 | mr2 .2')
    line(13, 'string', .68, 's1 r1 mp2 | r1 -ns2 .1')
    line(15, 'flute', .59, '..5 m.5 mr2 .1 | -ns2.5 .1.5')
    changes({
      C:'-p s m p S', B:'-n r m n R', G:'-p -n r p n', F:'s m p S M'
    }, 'C G B C F B G C B F G C C G B C', (i, a, bed) => {
      bed(i < 8 ? .27 : .31, 3.97)
      a('felt', .02, 3, 0, .57, -.44)
      a('felt', i % 2 ? 1.5 : .12, 2.4, 1, .35, .29)
      if (i % 2) a('felt', 3.05, 2, 3, .29, .54)
      if ([1,3,7,9,11,15].includes(i)) {
        a('drop', 3.42, .65, 4, .2, -.62)
        a('drop', 3.8, .41, 3, .13, .57)
      }
    })
  }

  if (id === 'race') {
    // Hamsadhwani. Two lilting steps to a bar. A second ending to each
    // four-bar figure kicks the next player into motion.
    const run = 's.5 r.5 rp1 r.5 s.5 | g.5 p.5 g.5 r1 ..5'
    line(1, 'string', .9, run + ' | -ns.5 r.5 g.5 p1 g.5 | r1.5 ..5 -p.5 -n.5')
    line(5, 'flute', .76, 's.5 g.5 p.5 pn1 p.5 | g1 r.5 s1 ..5 | r.5 g.5 p.5 nS1 n.5 | p1.5 .1 g.5')
    line(9, 'string', .9, run + ' | -n.5 s.5 r.5 g.5 p.5 g.5 | r1 s1 .1')
    line(13, 'flute', .8, 'g.5 p.5 n.5 nS!1 n.5 | p1 g.5 r1 ..5 | g.5 p1 r.5 g.5 r.5 | -ns1.5 .1 g.5')
    line(17, 'string', .89, 'p.5 n.5 S1.5 n.5 | p.5 g.5 r.5 g1 ..5 | g.5 p.5 n1.5 p.5 | g.75 rg!.25 r.5 s1 ..5')
    line(21, 'flute', .77, 'p.5 n.5 S.5 SR1 S.5 | n1 p.5 g1 ..5 | r.5 g.5 p1 g.5 r.5 | g1.5 ..5 gr!.5 -n.5')
    line(25, 'string', .9, 's.5 r.5 gp1 r.5 s.5 | ..5 g.5 p.5 g1 gr!.5 | g.5 p.5 n.5 nS1 p.5 | g1 r1 .1')
    line(29, 'flute', .78, 's.5 r.5 rp1 r.5 s.5 | g1 p.5 n1 ..5 | S.5 n.5 p.5 g1 r.5 | s1.5 .1.5')
    changes({
      D:'-s -p s g p', A:'-p -n r p n', F:'-g -p s g p', N:'-n r g p n'
    }, 'D F D A D F N A D F A D F A N D D F A D N F A F D F N A D A F D', (i, a, bed) => {
      const t = i * 3, fill = i % 4 === 3, thin = i >= 16 && i < 20
      if (i % 2 === 0) bed(.19, 2.6)
      a('bass', 0, 1.19, 0, .79)
      if (!thin) a('bass', 1.54, .82, 1, .58)
      a('felt', .51, .79, 2, .46, -.37)
      a('felt', .55, .81, 3, .39, .44)
      a('string', 2.03, .41, 1, .39, .41)
      if (fill) a('string', 2.5, .4, 2, .42, .44)
      hit('head', t, thin ? .56 : .79, -.09)
      hit('pot', t + 1.5, .54, .32)
      if (!thin) {
        hit('tik', t + 1, .32, -.38)
        hit('tik', t + 2.5, .36, -.38)
        if (i % 2) hit('head', t + 2, .47, -.16)
        if (i % 8 === 5 || i === 26) {
          hit('pot', t + .75, .3, .32)
          hit('tik', t + 1.25, .2, -.34)
        }
      }
      if (fill) {
        hit('stick', t + 1.52, .43, .22)
        hit('stick', t + 2.25, .26, .24)
        hit('stick', t + 2.76, .35, .21)
      }
    })
  }

  if (id === 'film') {
    // Harikambhoji. Start with the five morning notes alone. The fourth,
    // flat seventh and low strings enter as the view opens at 14.4 s.
    line(1, 'felt', .54, '.2 s.5 r.5 p1 | .1 r.5 s1.5 .1')
    line(3, 'string', .57, '-d1 -ps1.5 r.5 g1 | p2.5 .1.5')
    line(5, 'flute', .5, '.1 g1 p1 d1 | dp2 .1 r.5 g.5')
    line(7, 'flute', .79, 'm1.5 gp1 d.5 p1 | mg1.5 r.5 s1 ..5 r.5')
    line(9, 'string', .77, 'g.5 p.5 pd1.5 p.5 g1 | m1 r1 s1 -n1')
    line(11, 'flute', .81, 's.5 r.5 rp1.5 r.5 s1 | r.5 m1 p1 d.5 n1')
    line(13, 'string', .94, 'S1.5 n.5 d.5 p.5 d1 | n1 p.5 n.5 nS2')
    // At 32.4 seconds the two voices reach the high tonic and third
    // together, against a change of bass halfway through the bar.
    line(14, 'flute', 1.02, '.1 m.5 n.5 RG2')
    line(15, 'flute', .88, 'S1.5 d.5 p1 g1 | r1.5 s1.5 .1')
    line(17, 'felt', .67, 's.5 r.5 p1 r.5 s1.5 | .4')
    changes({
      D:'-s -p s g p', B:'-d s g p d', A:'-p r p d R', C:'-n r m n S',
      G:'-m s m d S', F:'-g -p s g p'
    }, 'D D B A B A G D B C D C G C B A D D', (i, a, bed) => {
      if (i === 17) return
      const k = [.28,.34,.42,.45,.5,.57,.81,.78,.74,.81,.87,.96,1.08,1.18,1.04,.74,.52][i]
      if (i === 13) {
        bed(.34, 1.61)
        a('felt', 0, 1.55, 0, .66, -.36)
        a('felt', .11, 1.41, 2, .45, .29)
        const peak = 4*i + 2
        put('bass', peak, 1.92, pitch('-s'), 1.14, 0)
        put('felt', peak, 1.95, pitch('s'), .87, -.36)
        put('felt', peak+.07, 1.88, pitch('p'), .79, .29)
        put('reed', peak-.13, 1.91, pitch('g'), .61, .38)
        put('reed', peak-.13, 1.91, pitch('-p'), .68, -.42)
        hit('head', peak, .66, -.14)
        return
      }
      bed(k * .33, i === 16 ? 2.05 : 3.9)
      a('felt', 0, 2.8, 0, k * .65, -.31)
      a('felt', .08, 2.1, 2, k * .39, .28)
      if (i < 6 || i > 15) return
      a('bass', 0, 3.37, 0, k * .47)
      a('felt', 1.5, 1.2, 3, k * .43, .47)
      a('string', 2.5, .85, 1, k * .36, -.52)
      a('felt', 3, 1.25, 4, k * .36, .34)
      hit('head', 4*i, k * .36, -.18)
      if (i > 9 && i < 15) {
        hit('pot', 4*i + 1.5, k * .38, .32)
        hit('head', 4*i + 2.5, k * .31, -.18)
      }
    })
  }
  return notes
}

// --- Players -------------------------------------------------------------
// Oscillators keep time in cycles. Interpolation also keeps the quietest
// parts of a long decay free of table noise.
const wave = new Float64Array(16385)
for (let i = 0; i < wave.length; i++) wave[i] = Math.sin(i * 2 * Math.PI / 16384)
function sin(x) {
  const pos = x * 16384, i = Math.floor(pos), j = i & 16383
  return wave[j] + (pos - i) * (wave[j + 1] - wave[j])
}
function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function smooth(x) {
  x = Math.max(0, Math.min(1, x))
  return x*x * (3 - 2*x)
}
const hz = m => 440 * 2 ** ((m - 69) / 12)
const pole = (f, sr) => 1 - Math.exp(-2 * Math.PI * f / sr)

// Plucked brass strings and the felt hammers excite different banks of
// modes. The bright modes die first. On the string the bridge pulls the
// very start sharp, then the left hand takes over the pitch.
const strings = [1, .53, .24, .12, .17, .086, .052, .065, .038, .022]
const keys = [1, .38, .155, .092, .049, .045, .023]
const droplets = [1, .19, .076, .045]
const low = [1, .43, .22, .074, .04]
function resonate(buf, sr, n, f, hold, rand) {
  const pluck = n.v === 'string', bass = n.v === 'bass', drop = n.v === 'drop'
  const modes = pluck ? strings : bass ? low : drop ? droplets : keys
  const bright = .85 + .21 * rand()
  const sweep = n.from ? hz(n.from) / f - 1 : 0
  const slide = Math.min(hold * .39, n.turn === '!' ? .05 : .141)
  const width = n.turn === '~' ? .026 : .0037
  const speed = 4.65 + rand() * .9
  const base = (pluck ? 1.09 : bass ? 1.57 : drop ? .54 : 1.47) * (300 / f) ** .25
  const attack = pluck ? .003 : bass ? .016 : .008
  const release = pluck ? .185 : drop ? .25 : bass ? .13 : .32
  const bend = new Float32Array(buf.length)
  for (let i = 0; i < buf.length; i++) {
    const t = i / sr
    bend[i] = 1 + (pluck ? .006 * Math.exp(-36*t) + sweep * (1 - smooth(t/slide))
      + width * sin(speed*t) * smooth((t-.085) * 5) : 0)
  }
  for (let h = 1; h <= modes.length; h++) {
    const step = f*h * (1 + (pluck ? .000056 : .000109) * (h*h - 1)) / sr
    if (step > .43) break
    let phase = .07 * rand(), amp = modes[h-1] * (h === 1 ? 1 : bright)
    const decay = Math.exp(-(1 + (h-1) * (pluck ? .63 : .44)) / (sr*base))
    // The soft beating unison on the piano is most audible after the strike.
    const pair = n.v === 'felt' && h < 4
    for (let i = 0; i < buf.length; i++) {
      phase += step * bend[i]
      const x = pair ? .63 * sin(phase) + .37 * sin(phase * 1.0019) : sin(phase)
      buf[i] += x * amp
      amp *= decay
    }
  }
  let noise = 0
  const gain = pluck ? .78 : bass ? .71 : drop ? .68 : .74
  for (let i = 0; i < buf.length; i++) {
    const t = i / sr
    if (t < .05) {
      noise += .49 * (rand() - .5 - noise)
      buf[i] += (pluck ? .32 : .15) * noise * (1 - t*20) ** 2
    }
    buf[i] *= gain * smooth(t/attack) * (1 - smooth((t-hold)/release))
  }
}

// A slowly wandering pair of reed ranks. Let the bellows breathe across
// the beat instead of retriggering a rapid swell for every chord.
function bellows(buf, sr, f, hold, rand) {
  let a = rand(), b = rand()
  const offset = rand(), drift = .16 + .14 * rand()
  const step = f/sr, attack = .37 + .15 * rand()
  for (let i = 0; i < buf.length; i++) {
    const t = i/sr, breath = sin(t * drift + offset)
    a += step * (.9981 + .0007 * breath)
    b += step * (1.0025 + .0009 * sin(.31*t))
    const tone = .64*sin(a) + .36*sin(b) + .17*sin(2*b) + (.103+.035*breath)*sin(3*a)
      + .055*sin(4*b) + .032*sin(5*a)
    buf[i] = .63 * tone * (.91+.09*breath) * smooth(t/attack) * (1-smooth((t-hold)/.72))
  }
}

// A narrow band of air around the lip, with a brighter puff at the
// beginning. Rock the longer notes after the initial slide has landed.
function bamboo(buf, sr, n, f, hold, rand) {
  const speed = 4.55 + rand() * .74, offset = rand()
  const start = n.from ? hz(n.from) / f - 1 : -.013
  const slide = Math.min(hold*.38, n.turn === '!' ? .056 : n.from ? .144 : .079)
  const depth = n.turn === '~' ? .024 : .0056
  const attack = .043 + .025*rand()
  const lp = pole(3900, sr), hp = pole(1250, sr), breeze = pole(10, sr)
  let a = 0, air = 0, body = 0, wind = 0
  for (let i = 0; i < buf.length; i++) {
    const t = i/sr, vib = sin(speed*t + .097*sin(1.34*t) + offset) * smooth((t-.13)*3)
    const stop = smooth((t-hold)/.122)
    const turbulence = 2*rand() - 1
    air += lp * (turbulence-air)
    body += hp * (air-body)
    wind += breeze * (turbulence-wind)
    a += f/sr * (1 + start*(1-smooth(t/slide)) + depth*vib + .023*wind - .009*stop)
    const env = smooth(t/attack) * (1-stop)
    const pressure = .91 + .052*vib + .06*sin(t*1.17 + offset) + .62*wind
    const pipe = sin(a + .011 * (air-body)) + .209*sin(2*a) + .097*sin(3*a) + .033*sin(4*a)
    buf[i] = .51 * env * (pipe*pressure + (.16 + .43*Math.exp(-32*t))*(air-body))
  }
}

// Each row describes a ringing membrane or pot, in Hz, relative level
// and decay time. The stick sound is a brief nod to the chande.
const drums = {
  head:  [[104,1,.135],[207,.54,.097],[295,.31,.069],[413,.13,.057],[569,.13,.04]],
  pot:   [[322,.8,.092],[486,.48,.082],[842,.23,.053],[1175,.18,.033]],
  tik:   [[599,.64,.04],[903,.44,.037],[1476,.32,.021],[2160,.13,.017]],
  stick: [[211,.93,.1],[368,.71,.071],[510,.44,.052],[749,.29,.04],[1281,.21,.03]]
}
function stroke(buf, sr, v, rand) {
  const tuning = .981 + .038*rand(), sharp = v === 'stick' || v === 'tik'
  for (const [freq, amp, time] of drums[v]) {
    const step = tuning * freq/sr, decay = Math.exp(-1/(time*sr))
    let a = 0, gain = amp, bend = v === 'head' ? .38 : .125
    const change = Math.exp(-61/sr)
    for (let i = 0; i < buf.length; i++) {
      a += step * (1+bend)
      buf[i] += gain * sin(a)
      gain *= decay
      bend *= change
    }
  }
  let rasp = 0
  for (let i = 0; i < buf.length; i++) {
    const t = i/sr
    rasp += .6 * (2*rand()-1-rasp)
    buf[i] = .69 * (buf[i] + (sharp ? .88 : .25)*rasp*Math.exp(-77*t))
      * smooth(t/.0014) * smooth((buf.length-i)/(.025*sr))
  }
}

// --- Room and mix ---------------------------------------------------------
// All players feed the same eight delay lines. A Householder reflection
// redistributes the echoes without adding energy. Darken each trip a bit.
// For circular playback, prime the room with the end of the performance.
function room(l, r, sendL, sendR, sr, decay, wet, loop) {
  const delays = [.0311,.0377,.0419,.0473,.0539,.0617,.0713,.0809]
  const taps = delays.map(t => new Float32Array(Math.round(t*sr) | 1))
  const gains = delays.map(t => .001 ** (t/decay))
  const ptr = new Int32Array(8), hi = new Float64Array(8), lo = new Float64Array(8)
  const lp = pole(3650,sr), hp = pole(72,sr), len = l.length
  for (let i = loop ? -Math.ceil(decay*sr*1.4) : 0; i < len; i++) {
    const j = i < 0 ? len+i : i
    let sum = 0
    for (let k = 0; k < 8; k++) {
      const x = taps[k][ptr[k]]
      hi[k] += lp*(x-hi[k])
      lo[k] += hp*(hi[k]-lo[k])
      sum += hi[k]-lo[k]
    }
    if (i >= 0) {
      l[i] += wet * (hi[0] + hi[3] - hi[4] + hi[6]) * .5
      r[i] += wet * (hi[1] + hi[2] - hi[5] + hi[7]) * .5
    }
    const a = sendL[j], b = sendR[j]
    for (let k = 0; k < 8; k++) {
      const input = (k & 1 ? b : a) * (k & 4 ? -1 : 1)
      taps[k][ptr[k]] = input + gains[k] * (hi[k]-lo[k] - .25*sum)
      if (++ptr[k] === taps[k].length) ptr[k] = 0
    }
  }
}

// Two-pole Butterworth high pass for the engines' register. Start it
// before the splice as well, so it remembers the previous bar.
function filter(x, sr, cutoff, loop) {
  const w = Math.tan(Math.PI * cutoff / sr)
  const a = 1/(1+Math.SQRT2*w+w*w), b = 2*(w*w-1)*a, c = (1-Math.SQRT2*w+w*w)*a
  const lp = pole(5600,sr)
  let z1 = 0, z2 = 0, top = 0
  for (let i = loop ? -Math.floor(.25*sr) : 0; i < x.length; i++) {
    const s = x[i < 0 ? x.length+i : i]
    const y = a*s + z1
    z1 = z2 - 2*a*s - b*y
    z2 = a*s - c*y
    top += lp*(y-top)
    if (i >= 0) x[i] = top
  }
}
function master(left, right, goal, loop, sr) {
  const ceiling = .873, len = left.length
  // A long flute note can favour one side of the room. Match the two
  // channel averages once for the whole piece, preserving the panning.
  let eL = 0, eR = 0
  for (let i = 0; i < len; i++) {
    eL += left[i]**2
    eR += right[i]**2
  }
  const energy = eL+eR
  const trimL = Math.sqrt(energy/(2*eL)), trimR = Math.sqrt(energy/(2*eR))
  const target = 10 ** (goal/20)
  let gain = target / Math.sqrt(energy/(2*len))
  // Estimate the small loss due to saturation on a subsample first.
  let e = 0, count = 0
  for (let i = 0; i < len; i += 23) {
    e += Math.tanh(left[i]*trimL*gain/ceiling)**2 + Math.tanh(right[i]*trimR*gain/ceiling)**2
    count += 2
  }
  gain *= target / (ceiling * Math.sqrt(e/count))
  for (const x of [left,right]) {
    const drive = gain * (x === left ? trimL : trimR) / ceiling
    let mean = 0
    for (let i = 0; i < len; i++) {
      x[i] = ceiling * Math.tanh(x[i]*drive)
      mean += x[i]
    }
    mean /= len
    for (let i = 0; i < len; i++) {
      x[i] -= mean
      if (!loop) x[i] *= smooth((len-1-i)/(.05*sr)) * smooth(i/(.005*sr))
    }
  }
}

export function render(name, sampleRate = 32000) {
  if (!Object.hasOwn(settings, name)) throw new RangeError('Unknown track')
  if (!Number.isFinite(sampleRate) || sampleRate < 8000) throw new RangeError('Invalid sample rate')
  const sr = sampleRate, loop = name !== 'film'
  const [,bpm,,,key,decay,wet] = settings[name]
  const beat = 60/bpm, len = Math.round(TRACKS[name].seconds*sr)
  // Each player gets a separate noise stream. Changing sample rate must
  // not move subsequent notes or change their articulation.
  const rand = randomStream(72917 + key*bpm)
  const left = new Float32Array(len), right = new Float32Array(len)
  const sendL = new Float32Array(len), sendR = new Float32Array(len)
  for (const n of score(name)) {
    const {v} = n, drum = drums[v]
    const timing = (rand()-.5) * (drum ? .012 : .026) + (v === 'flute' ? .023 : 0)
    const level = n.level * (.935 + .13 * rand())
    const pan = n.pan + .072*(rand()-.5)
    const L = level * Math.sqrt(.5-.5*pan), R = level * Math.sqrt(.5+.5*pan)
    const send = drum ? .48 : v === 'bass' ? .28 : v === 'flute' || v === 'drop' ? 1.19 : .9
    const hold = n.dur * beat * (v === 'flute' ? .933 : .97)
    const tail = drum ? .64 : v === 'reed' ? .72 : v === 'flute' ? .122 : .32
    const buf = new Float32Array(Math.ceil(sr * (hold+tail)))
    const f = hz(n.midi) * (1 + .0016*(rand()-.5))
    const voice = randomStream(Math.floor(rand() * 4294967296))
    if (drum) stroke(buf, sr, v, voice)
    else if (v === 'reed') bellows(buf, sr, f, hold, voice)
    else if (v === 'flute') bamboo(buf, sr, n, f, hold, voice)
    else resonate(buf, sr, n, f, hold, voice)

    // Write the whole note through the seam, including a slightly early
    // finger or the last string's release. The film has a real stop.
    let j = Math.round((beat*n.at + timing)*sr)
    if (j < 0) j = loop ? j+len : 0
    for (let i = 0; i < buf.length; i++,j++) {
      if (j === len) {
        if (!loop) break
        j = 0
      }
      const l = buf[i]*L, r = buf[i]*R
      left[j] += l
      right[j] += r
      sendL[j] += l*send
      sendR[j] += r*send
    }
  }
  room(left, right, sendL, sendR, sr, decay, wet, loop)
  const lively = name === 'race' || !loop
  for (const x of [left,right]) filter(x, sr, lively ? 52 : 185, loop)
  master(left, right, lively ? -18 : -21, loop, sr)
  return {left, right, loop}
}
