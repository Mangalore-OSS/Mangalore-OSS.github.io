// Which part of the city is finished and open to walk and drive in. One route, Bunts Hostel, KRR Road, Court Road, Bishop's House, City Centre, and the way round it: KRR Road on to PVS Circle and KS Rao Road past Inland Ornate. From City Centre it goes on to Hampankatta Junction and over Light House Hill back to Jyoti Circle.
// Pure numbers. To open more, add a road here or move its end. from / to = metres along the road; shut = this end is closed by police barricades; own = the ground behind them belongs to the closed street alone, although it lies within the verge of another road; past = the next piece is closed so soon that this one would reach round its barricades: open no more than this many metres past its own end; cap = the same at both ends, for one that begins just behind a closed end; dice = this end took the place of another one further back: [where its own dice for the barricades begin, how often the old barricades had thrown], so that those of all other streets stand where they stood.
import { at as parkAt, ring as parkRing } from '../places/kadripark/plan.js';
import { LOOPS as PARK_LOOPS, ROWS as PARK_ROWS } from '../places/kadripark/grounds.js';
import { road, Road, SIDE } from './roads.js';
import { LAMPS_ALL, BUILDINGS } from '../places/index.js';
import { LEAN } from '../lean.js';
import { eastOf, OPEN as CIRCLE } from '../places/balmatta.open.js';

const ALL = eastOf([
  { id: 'krr-1' }, { id: 'krr-2' }, { id: 'krr-3' }, { id: 'kadri' }, { id: 'kadriroad1-white', to: 9, shut: ['to'], dice: [8500, 104] }, { id: 'balmatta' },
  { id: 'court-1' }, { id: 'court-2' }, { id: 'court-3' }, { id: 'courts-lane', to: 22, shut: ['to'] }, { id: 'court-4' },
  { id: 'ksr-1' }, { id: 'ksr-2' },
  { id: 'pvs-krr-1' }, { id: 'pvs-krr-2' }, { id: 'pvs-krr-3' }, { id: 'pvs-krr-4' }, { id: 'pvs-mg' }, { id: 'pvs-ksr' },
  // MG Road towards Lalbagh, open as far as its houses stand
  { id: 'pvs-mg-2' }, { id: 'pvs-mg-3' }, { id: 'pvs-mg-4' }, { id: 'pvs-mg-5' }, { id: 'pvs-mg-6' }, { id: 'pvs-mg-7' }, { id: 'pvs-mg-8' }, { id: 'pvs-mg-9' }, { id: 'pvs-mg-10' }, { id: 'pvs-mg-11' }, { id: 'pvs-mg-12' }, { id: 'pvs-mg-13' }, { id: 'pvs-mg-14' },
  // MG Road on from the bend to Ladyhill Circle and once round it; the three roads that leave the circle are shut after a few metres. For computers
  { id: 'pvs-mg-15' }, { id: 'ladyhill-1' }, { id: 'ladyhill-2' }, { id: 'ladyhill-west' }, { id: 'ladyhill-east' }, { id: 'ladyhill-south' }, ...[1, 2, 3, 4].flatMap((i) => [{ id: `kuloorferry1-${i}`, side: 6 }, { id: `kuloorferry2-${i}`, side: 6 }]), { id: 'kuloorferry2-5', side: 6 }, ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `kuloorferry3-${i}`, side: 6 })), { id: 'kuloorferry3-7', side: 6 }, { id: 'kuloorferry3-arch' }, { id: 'kudrolilane-1' }, { id: 'kudrolilane-2' }, { id: 'kudrolilane-3', shut: ['to'], dice: [160, 52] /* the second number holds the 32 throws of the barricades that shut Kudroli until Kambala Road was open as well */ },
  // Kambala Road and Car Street from the temple arch at Kudroli to Temple Square, 966 m; the side roads have no way in yet. No traffic. For computers
  ...[1, 2, 3, 4, 5].map((n) => ({ id: `kambalaroad1-${n}`, side: 6 })), ...[1, 2, 3, 4].map((n) => ({ id: `kambalaroad2-${n}`, side: 6 })), ...[1, 2, 3, 4, 5].map((n) => ({ id: `carstreetwest-${n}`, side: 6 })),
  { id: 'ladyhill-north' }, { id: 'ladyhill-urwa', to: 14, shut: ['to'], dice: [7110, 0] },
  // Kodialguttu Road from MG Road to L C Pai Road, 590 m; the cross roads and lanes are shut at their mouths. No traffic. For computers
  { id: 'kodialguttu-1', side: 6 }, { id: 'kodialguttu-2', side: 6 }, ...[3, 4, 5, 6].map((i) => ({ id: `kodialguttu-${i}`, side: 6 })), ...['cross1', 'cross2', 'cross3', 'cross4', 'cross5', 'cross6', 'south1', 'south2', 'south3', 'north1', 'north2'].map((w, i) => ({ id: `kodialguttu-${w}`, to: 8, shut: ['to'], dice: [6200 + i * 100, 0] })),
  // Pinto's Lane from there to the crossroads with Kadri Kambala Road, 500 m; the side roads are shut. No traffic. For computers
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => ({ id: `pintoslane-${i}`, side: 6 })), ...['north1', 'south1', 'south2'].map((w, i) => ({ id: `pintoslane-${w}`, to: [23, 10.5, 12][i], shut: ['to'], ...(i === 1 ? { own: true } : {}), dice: [6400 + i * 100, 0] })), { id: 'pintoslane-kambala-n', side: 6 }, { id: 'pintoslane-kambala-s', side: 6 },
  // Kadri Kambala Road from there along the Kambala ground to the high flats, 160 m; the end, the side road and the road to the east are shut. No traffic. For computers
  ...[1, 2, 3, 4].map((i) => ({ id: `kadrikambala-${i}`, side: 6 })), { id: 'kadrikambala-5', side: 6, to: 28, shut: ['to'], dice: [6900, 93] /* the second number leaves out what the barricades drew that stood south of the crossroads before, so that all later ones stay where they are */ }, ...['lane', 'east'].map((w, i) => ({ id: `kadrikambala-${w}`, to: 15, shut: ['to'], dice: [6950 + i * 50, 0] })),
  // Kadri Kambala Road from its mouth at Kadri Road to the end of the wall of the clinic, 168 m, and on down to the crossroads with Pinto's Lane, 152 m: one street with the pieces above. Shut in the two side lanes. No traffic. For computers
  ...[1, 2, 3, 4, 5, 6, 7].map((i) => ({ id: `kadrikambalasouth-${i}`, side: 6 })), { id: 'kadrikambalasouth-lane', to: 9, shut: ['to'], dice: [9070, 0] }, ...[1, 2, 3, 4].map((i) => ({ id: `kadrikambalamid-${i}`, side: 6 })), { id: 'kadrikambalamid-lane', to: 13, shut: ['to'], dice: [9400, 0] },
  // Jail Road to its bend by the institute and on to the junction before Pio Mall
  { id: 'pvs-jail' }, { id: 'jail-0' }, { id: 'jail-1' }, { id: 'jail-2' }, { id: 'jail-3' }, { id: 'jail-4' }, { id: 'jail-5' }, ...[1, 2, 3, 4, 5].map((i) => ({ id: `jailroadeast-${i}`, side: 6 })),
  // L C Pai Road from there past the mall, the mouth of Pinto's Lane and the mouth of Kodialguttu Road. For computers
  { id: 'lcpai-1' }, { id: 'lcpai-2' }, { id: 'lcpai-3' }, { id: 'lcpai-pinto' }, { id: 'lcpai-4' }, { id: 'lcpai-5' }, { id: 'lcpai-kodial' }, { id: 'lcpai-drive', to: 8, shut: ['to'], dice: [4200, 0] },
  // and on over the stream and round the bend to the end of its east footpath; the lanes are shut at their mouths. For computers
  { id: 'lcpai-6' }, { id: 'lcpai-7' }, { id: 'lcpai-8' }, { id: 'lcpaib-east', to: 10, shut: ['to'], dice: [4400, 0] }, { id: 'lcpaib-sw', to: 17 /* a bus set down here has to fit, and the barricades stand clear of the parked goods rickshaw */, shut: ['to'], dice: [4500, 0] },
  // past the high flats and the park, up to the way to the shrine; the north-west road is shut at its mouth. For computers
  { id: 'lcpai-9' }, { id: 'lcpai-10' }, { id: 'lcpai-11' }, { id: 'lcpai-12' }, { id: 'lcpai-13' }, { id: 'lcpaip-fork', to: 12, shut: ['to'], own: true, dice: [4600, 0] },
  // past the church and the market up to the junction at Bejai; the way west to the bus station and the slip road to it are open since the stretch at the market is built. For computers
  { id: 'lcpai-14' }, { id: 'lcpai-15' }, { id: 'lcpai-16' }, { id: 'lcpai-17' }, { id: 'lcpai-18' }, { id: 'lcpai-19', past: 16 }, { id: 'lcpai-20' }, { id: 'lcpaie-east' }, { id: 'lcpaie-west' }, { id: 'lcpaie-lane', to: 12, shut: ['to'], dice: [4700, 0] }, { id: 'lcpaie-slip', side: 4 },
  // George Fernandes Road from that junction beside Bejai Church up to KPT Junction, with the circle at the war memorial, and the first 125 m of Kadri Park Road; its lanes are shut at their mouths, the slip road to NH 66 and two mouths with vehicles parked in them have no way in yet. No traffic. For computers
  ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `gfr-${i}` })), ...[1, 2, 3, 4, 5, 6, 7, 13, 8, 9, 10, 11, 12].map((i) => ({ id: `gfn-${i}` })), ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => ({ id: `gfk-${i}`, ...(i === 13 ? { shut: ['to'], dice: [8310, 0] } : {}) })), { id: 'gfk-south' }, { id: 'gfk-north' },
  ...[1, 2, 3, 4].map((i) => ({ id: `kpr-${i}` })), ...['gfr-lane', 'gfn-lane', 'gfk-memorial', 'gfk-circuit'].map((id, i) => ({ id, to: id === 'gfk-memorial' ? 8 /* clear of the parked ones */ : 14, shut: ['to'], own: true, dice: [8330 + i * 10, 0] })),
  // The rest of Kadri Park Road (contribution 119), past the park down to NH 66, which is not built there: barricades in its mouth. The lanes are shut a few metres in. For computers
  ...Array.from({ length: 9 }, (_, i) => ({ id: `kpm-${i + 1}` })), ...Array.from({ length: 13 }, (_, i) => ({ id: `kpe-${i + 1}`, ...(i === 12 ? { cap: 6 } : {}) })), { id: 'kpe-14', to: 9, shut: ['to'], dice: [8320, 0] },
  ...['kpm-lane', 'kpm-hall', 'kpe-north', 'kpe-temple', 'kpe-site', 'kpe-gate', 'kpe-drive'].map((id, i) => ({ id, to: ({ 'kpe-gate': 9, 'kpm-hall': 10.5 })[id] || 14, shut: ['to'], own: true, dice: [8380 + i * 10, 0] })),
  { id: 'pvs-kala', to: 60, shut: ['to'] }, { id: 'pvs-lali', to: 62, shut: ['to'] }, { id: 'pvs-nine', to: 44, shut: ['to'] }, { id: 'pvs-nara', to: 56, shut: ['to'] }, { id: 'pvs-nehru', to: 46, shut: ['to'] }, { id: 'pvs-fern' }, { id: 'pvs-lalbagh' },
  // George Fernandes Road on past the bus station, over the next junction and the stream to the garden wall past the lane with the red arch, and up past the tall flats to the old plaster wall, then past the side road at the corner bank to the market, where it meets the junction with L C Pai Road: from there one drives round. For computers
  ...[1, 2, 3, 4, 5, 6, 7].map((i) => ({ id: `georgefernandes-${i}`, side: 6 })), ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `georgefernandes2-${i}`, side: 6 })), ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `georgefernandes3-${i}`, side: 6 })), ...[1, 2, 3, 4, 5, 6, 7].map((i) => ({ id: `georgefernandes4-${i}`, side: 6 })),
  // Lalbagh Road on over Bejai Kavoor Road and the Bejai junction to Kapikad, opened on 26 December 2026 as far as the contributors built, the same evening on to the north end of Kapikad. For computers
  { id: 'pvs-lalbagh-2', side: 6 }, ...['lalbaghbejai', 'bejaikavoor', 'bejaijunction'].flatMap((id) => [1, 2, 3, 4, 5, 6].map((i) => ({ id: `${id}-${i}`, side: 6 }))), ...[1, 2, 3].map((i) => ({ id: `bejaikapikad-${i}`, side: 6 })), { id: 'kapikadroad-1', side: 6 }, { id: 'kapikadroad-2', side: 6 }, { id: 'kapikadroad-3', side: 6 }, ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `kapikadnorth-${i}`, side: 6 })),
  // on from there over Kuntikan to the highway NH 66: open as far as it is built. For computers
  ...[1, 2, 3, 4, 5].flatMap((p) => Array.from({ length: 6 }, (_, i) => `kuntikan${p}-${i + 1}`)).filter((id) => road(id)).map((id, i, all) => ({ id, side: 6, ...(i === all.length - 1 ? { shut: ['to'], dice: [7600, 0] } : {}) })), /* kuntikan2-west, the road to the north-west, stays shut: its end would lie beside the lane that leads on */ ...[{ id: 'kuntikan2-side', side: 4, to: 16, shut: ['to'], dice: [7700, 0] }].filter((o) => road(o.id)),
  // NH 66 at Kuntikan: the flyover from end to end, each carriageway the way it is driven (the parapet stops one up there, side: 9 as at Surathkal); the highway on the ground at both feet as far as it is built; the roads beside it and the passage under it. For computers
  ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `kuntikanfly1-flyover${i}`, side: 9 })), { id: 'kuntikanfly2-1' }, { id: 'kuntikanfly2-2', shut: ['to'], dice: [7800, 0] }, { id: 'kuntikanfly3-1' }, { id: 'kuntikanfly5-1' }, { id: 'kuntikanfly6-1' },
  { id: 'kuntikan5-east', side: 4 }, { id: 'kuntikanfly1-west', side: 4 }, { id: 'kuntikanfly2-west1', side: 4 }, { id: 'kuntikanfly2-west2', side: 5, shut: ['to'], dice: [7900, 0] }, { id: 'kuntikanfly1-under', side: 4 }, { id: 'kuntikanfly1-east', side: 4 }, { id: 'kuntikanfly2-east1', side: 4 }, { id: 'kuntikanfly2-east2', side: 5, shut: ['to'], dice: [7950, 0] },
  ...['kuntikan5-west', 'kuntikanfly4-west', 'kuntikanfly3-west', 'kuntikanfly5-west', 'kuntikanfly6-west', 'kuntikanfly4-east', 'kuntikanfly3-east', 'kuntikanfly5-east', 'kuntikanfly6-east'].map((id) => ({ id, side: 4 })),
  { id: 'orn-1' }, { id: 'orn-2' }, { id: 'orn-3' }, { id: 'orn-4' }, { id: 'orn-n', to: 20, shut: ['to'] }, { id: 'orn-w', to: 13, shut: ['to'] }, { id: 'orn-sw', to: 20, shut: ['to'], own: true },
  // up to Light House Hill: Balmatta Road over Jyoti Circle, for computers
  { id: 'jyoti-n1' }, { id: 'jyoti-n2' }, { id: 'jyoti-n3' }, { id: 'jyoti-n4' }, { id: 'jyoti-hill3' }, { id: 'jyoti-hill2' }, { id: 'jyoti-hill1' }, { id: 'jyoti-link' }, { id: 'jyoti-sw' }, { id: 'balmattacross-1', side: 6 }, { id: 'balmattacross-2', side: 6 }, { id: 'balmattacross-3', side: 6 }, { id: 'balmattacross-4', side: 6 }, { id: 'balmattacross-5', side: 6 }, { id: 'jyoti-e', to: 58, shut: ['to'], dice: [438, 0] }, { id: 'jyoti-bridge' }, { id: 'bridgeroad-1', to: 84, shut: ['to'], dice: [8460, 257] } /* Bridge Road goes on to Balmatta Road, which stays shut until it has been looked at: src/places/balmatta.open.js */,
  // and on down Balmatta Road to Hampankatta, 310 m: the gap between the two is closed. For computers
  ...[1, 2, 3, 4].map((i) => ({ id: `balmattaroad-${i}`, side: 6 })),
  // Karangalpady Cross Road from KRR Road at Bunts Hostel to its fork, and both arms on to Jail Road, 620 m. No traffic. For computers
  ...['1', '2', '3', '4', 'north1', 'north2', 'west1', 'west2'].map((w) => ({ id: `karangalpady-${w}`, side: 6 })),
  // KS Rao Road on to Hampankatta Junction, and from there up to Light House Hill; shut in Market Road. For computers
  { id: 'ksr-3' }, { id: 'hampan-ksr' }, { id: 'hampan-ksr2' }, { id: 'hampan-mid' }, { id: 'hampan-bal' }, { id: 'hampan-hill4' }, { id: 'hampan-hill3' }, { id: 'hampan-hill2' }, { id: 'hampan-hill' }, { id: 'hampan-link' },
  { id: 'hampan-east' }, { id: 'hampan-mallya' }, { id: 'hampan-theresa' }, { id: 'hampan-market', to: 52, shut: ['to'] },
  // on to the clock tower, as far as the corner of Gandhi Park, a piece of Bunder Road and of Maidan 1st Cross Road. For computers
  { id: 'ct-bal0' }, { id: 'ct-bal' }, { id: 'ct-bal2' }, { id: 'ct-bal3' }, { id: 'ct-mid' }, { id: 'ct-maidan' }, { id: 'ct-bunder' }, { id: 'ct-cross', to: 34, shut: ['to'] },
  // State Bank: Maidan Road along the big ground, its junction with Telecom House Road, that road and Hamilton Circle; a piece of each road that leaves it, and Railway Station Road over the first 159 m of a contributor. For computers. What the roads beyond need to be opened: docs/STATEBANK-LOOK-maidan.md
  { id: 'sb-maidan' }, { id: 'sb-station', from: 10 }, ...[1, 2, 3, 4, 5].map((i) => ({ id: `stationroad-${i}`, ...(i === 5 ? { shut: ['to'] } : {}) })), { id: 'sb-south', to: 276, shut: ['to'] }, { id: 'sb-temple', to: 50, shut: ['to'] },
  { id: 'sb-hamilton' }, { id: 'sb-circle-w', from: 8 }, { id: 'sb-southwest', to: 46, shut: ['to'] }, { id: 'sb-cross4' }, { id: 'sb-service' },
  // State Bank: Bunder Road from the clock tower to Rao and Rao Circle; 4th Cross Road and the road of the bus stand lead from it down to Hamilton Circle. The lanes to the market stay shut at their mouths. For computers
  { id: 'sb-bunder' }, { id: 'sb-rao' }, { id: 'sb-west', to: 30, shut: ['to'] }, { id: 'sb-nellikai', to: 32, shut: ['to'] }, { id: 'sb-cross3', to: 34, shut: ['to'] }, { id: 'sb-central', to: 26, shut: ['to'] },
  // Anegundi Road from Bejai Kavoor Road at Kapikad to the east, to the north end of Bejai New Road. No traffic. For computers
  ...[1, 2, 3, 4].flatMap((p) => Array.from({ length: 6 }, (_, i) => `anegundi${p}-${i + 1}`)).filter((id) => road(id)).map((id) => ({ id, side: 5 })),
  // Bejai New Road from there past the circle and up the hill to the lane past Mathais Mullers Court; shut 20 m past the bend to the church, 20 m north of the corner and in the mouths of two side lanes. No traffic. For computers
  ...[1, 3, 4, 5].map((i) => ({ id: `bejainew-${i}`, side: 4 })), ...[[2, 4, 40, 8800], [6, 3, 20, 8810], [7, 1, 10, 8820], [8, 1, 10, 8830]].map(([i, side, to, d]) => ({ id: `bejainew-${i}`, side, to, shut: ['to'], dice: [d, 0] })),
  // The lane over the hill at Kapikad past Mathais Mullers Court, from the north end of Bejai New Road; shut in the west, where only a path goes on. No traffic. For computers
  ...[1, 2, 3].map((i) => `mullerslane-${i}`).filter((id) => road(id)).map((id, i, all) => ({ id, side: 3, ...(i === all.length - 1 ? { shut: ['to'], dice: [7100 + i * 50, 0] } : {}) })), ...['mullerscourt-1'].filter((id) => road(id)).map((id) => ({ id, side: 1, to: 22, shut: ['to'], own: true, dice: [7300, 0] })),
  // Car Street Cross Road in the old town, from Central Market to Temple Square, and round the square as far as the mouth of Car Street: a street of its own until the lanes of the market are opened, so one gets there over the map. No traffic. For computers
  ...[['carstreetcross', 5], ['carstreetnorth', 4]].flatMap(([name, k]) => Array.from({ length: k }, (_, i) => ({ id: `${name}-${i + 1}`, side: 6, ...(name === 'carstreetcross' && !i ? { shut: ['from'] } : {}) }))), ...[1, 2, 3, 4].map((i) => ({ id: `templesquare-${i}`, side: i % 2 ? 8 : 6 /* the roads west and east of the great tree: so far that the open square between them is one piece */, })),
  // From Balmatta Road down Milagres Cross Road to Mother Theresa Road, and along that from the junction to just past this corner. For computers
  { id: 'hampan-milagres', side: 4 }, { id: 'hampan-theresa2', to: 118, shut: ['to'], side: 6 },
  // Kulai and Surathkal: NH 66 from 500 m south of Honnakatte junction to the north, a street of its own far from the others. Its traffic: src/highway.js. Its walls are not in the files of scripts/bake-walls.mjs: src/main.js reads them from the street itself. For computers
  ...[6, 5, 4, 3, 2, 1].map((i) => ({ id: `honnakattesouth-${i}` })), ...[...[['honnakatte', 1, 3], ['honnakattenorth', 1, 2], ['hosabettu', 1, 7], ['regentpark', 1, 6], ['iddya', 1, 6], ['surathkal', 1, 7], ['surathkalnorth', 1, 7], ['subhashitanagar', 1, 5], ['thadambail', 1, 3], ['munchur', 1, 3], ['nitkhostels', 1, 5], ['srinivasnagar', 1, 10]].flatMap(([name, a, b]) => Array.from({ length: b - a + 1 }, (_, i) => ({ id: `${name}-${a + i}` })))].filter((o) => road(o.id)).map((o, i, all) => (i && i === all.length - 1 ? { ...o, shut: ['to'] } : i > 3 && i === all.length - 2 ? { ...o, cap: 6 } : o)), // the last one that is built ends at the barricades, and the one before it does not reach past them; those that are not built yet are left out
  // Its flyover, from north to south, the way it is driven. Up there the parapet stops one, not the edge of the open area (side: 9, reported 28 December 2026: with the edge at the parapet itself the soft brake before every edge held one to 30 km/h as soon as one drove a little to the side)
  ...[{ id: 'subhashitanagar-flyover1' }, { id: 'surathkalnorth-flyover1' }, { id: 'surathkalnorth-flyover2' }, { id: 'surathkal-flyover1' }, { id: 'surathkal-flyover2' }].filter((o) => road(o.id)).map((o) => ({ ...o, side: 9 })),
  // Roads that join NH 66 in Surathkal: open as far as they are built. For computers
  ...[['munchurroad', 2], ['beachroad', 2], ['subhashitaroad', 2], ['fieldroad', 2]].flatMap(([name, k]) => Array.from({ length: k }, (_, i) => ({ id: `${name}-${i + 1}`, side: 6, ...(i === k - 1 ? { shut: ['to'] } : {}) }))),
  { id: 'munchur-road', side: 6 },
  // Roads that join NH 66 in Surathkal: open as far as they are built. For computers
  ...[['marketroad', 3], ['vidyanagar', 3], ['shivagiri', 3], ['cross2nd', 2], ['fisheries', 2], ['regentroad', 2], ['marutiroad', 2], ['campusroad', 2]].flatMap(([name, k]) => Array.from({ length: k }, (_, i) => ({ id: `${name}-${i + 1}`, side: 6, ...(i === k - 1 ? { shut: ['to'] } : {}) }))),
  { id: 'surathkalnorth-market', side: 6 }, { id: 'surathkalnorth-south', side: 5 }, { id: 'honnakatte-vidya', side: 6 }, { id: 'hosabettu-shivagiri', side: 6 } /* the mouth of Shivagiri Nagar Road: 2.5 m of it lay between the edge of NH 66 and the open street */,
  // Pumpwell: the flyover, NH 66 as far as it is built, the service roads, the circle under the bridge, the mouths of the roads that join. For computers
  ...['pumpwell-north1', 'pumpwell-north2', 'pumpwell-north3', 'pumpwell-south1', 'pumpwell-south2', 'pumpwell-south3'].map((id) => ({ id, side: 9 })),
  { id: 'pumpwell-1', side: 6, shut: ['from'] }, { id: 'pumpwell-2', side: 6, shut: ['to'] }, { id: 'pumpwell-west1', side: 6, shut: ['from'] }, { id: 'pumpwell-west2', side: 6 }, { id: 'pumpwell-west3', side: 6, shut: ['to'] }, { id: 'pumpwell-east1', side: 6, shut: ['from'] }, { id: 'pumpwell-east2', side: 6 }, { id: 'pumpwell-east3', side: 6, shut: ['to'] },
  { id: 'pumpwell-under1', side: 6 }, { id: 'pumpwell-under2', side: 6 }, { id: 'pumpwell-in', side: 6 }, { id: 'pumpwell-out', side: 6 }, { id: 'pumpwell-bypass', side: 6 }, { id: 'pumpwellbypass-1', side: 6, shut: ['to'] }, { id: 'pumpwell-old', side: 6 }, { id: 'pumpwelloldroad-1', side: 6, shut: ['to'] }, { id: 'pumpwell-east', side: 6 }, { id: 'pumpwelleast-1', side: 6, shut: ['to'] },
  // Its bridges and flyovers, each the way it is driven; the parapet stops one up there (side: 9, as at Surathkal)
  ...['thokurbridge-east1', 'thokurbridge-east2', 'thokurbridge-east3', 'thokurbridge-west1', 'thokurbridge-west2', 'thokurbridge-west3', 'kulurbridge-east1', 'kulurbridge-east2', 'kulurbridge-east3', 'kulurbridge-west1', 'kulurbridge-west2', 'kulurbridge-west3', 'kulur-flyover1', 'kulur-flyover2', 'kulur-flyover3', 'kottara-flyover1', 'kottara-flyover2'].map((id) => ({ id, side: 9 })),
  // NH 66 from Honnakatte junction to the south, towards Kottara Chowki, where the piece at Kulai ends. For computers
  ...[['gokulanagar', 4], ['baikampady', 4], ['thokurbridge', 8], ['baikampadysouth', 4], ['panambur', 4], ['panambursouth', 4], ['panamburport', 4], ['panamburgate', 4], ['panamburyard', 5], ['kulurbridge', 3], ['kulur', 4], ['kulursouth', 4], ['fourthmile', 4], ['kottara', 3]].flatMap(([name, k]) => Array.from({ length: k }, (_, i) => ({ id: `${name}-${i + 1}` }))),
  // The carriageway towards the south where the two part, from the north to the south
  ...['panamburyard-south1', 'panamburyard-south2', 'kulurbridge-south1', 'kulurbridge-south2', 'kulurbridge-south3', 'kulurbridge-south4', 'kulur-south1', 'kulur-service1', 'kulur-service2', 'kulur-south2', 'kulursouth-service1', 'kulursouth-service2', 'fourthmile-service1', 'kottara-foot', 'kottara-service2', 'kottara-service3'].map((id) => ({ id })),
  // NH 66 from the Kuntikan descent to Kottara Chowki
  { id: 'nhkottara1-1' },
  { id: 'nhkottara2-1' },
  { id: 'nhkottara3-1' },
  { id: 'nhkottara4-1' },
  { id: 'nhkottara5-1' },
  { id: 'nhkottara5-west' },
  { id: 'policelane-1', side: 5.8, shut: ['to'], tail: 'sbs-east', dice: [981, 0] },
  { id: 'nhkottara5-approach' },
  { id: 'nhkottara5-east' },
  { id: 'nhkottara5-slabs' },
  { id: 'nhkottara5-flyover', side: 9 },
  { id: 'nhkottara6-west' },
  { id: 'nhkottara6-slabs' },
  { id: 'nhkottara6-ramp', side: 9 },
  { id: 'nhkottara6-flyover', side: 9 },
  // End of Kuntikan descent
  // Kulur Ferry Road from Kottara Chowki over Urva Store and Chilimbi to Ladyhill Circle, 2.2 km: it joins NH 66 to the middle of the city. Its side roads have no way in yet. No traffic. For computers
  { id: 'kottara-under', side: 6 } /* the way under the flyover, from the service road to the other side */, ...[[1, 4], [2, 4], [3, 4], [4, 4], [5, 2]].flatMap(([p, k]) => Array.from({ length: k }, (_, i) => ({ id: `ferryroad${p}-${i + 1}`, side: 11 }))),
  // Kadri Road from Bunts Hostel past the great rain tree and Mallikatta; the lanes are shut at their mouths, the one by the rain tree stands above beside `kadri`, whose barricades it took. No traffic. For computers
  ...[1, 2, 3].map((i) => ({ id: `kadriroad1-${i}`, side: 6 })), ...['office', 'height', 'arya', 'ramp'].map((w, i) => ({ id: `kadriroad1-${w}`, to: 9, shut: ['to'], dice: [8520 + i * 12, 0] })),
  // On past Mallikatta, round the garden at Kadri Temple Road and past the market; shut at the fork with Balmatta Road
  ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `kadriroad2-${i}`, side: 6 })), { id: 'kadriroad2-west' }, { id: 'kadriroad2-east' }, ...['flats', 'glass', 'south', 'bank', 'mallikatta', 'brown', 'hall', 'lobo', 'temple', 'southeast'].map((w, i) => ({ id: `kadriroad2-${w}`, to: w === 'southeast' ? 16 : 9 /* it leaves so slantwise that the strip of Kadri Road goes past barricades at 9 m */, shut: ['to'], dice: [8600 + i * 20, 0] })),
  ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `kadriroad3-${i}`, side: 6, ...(i === 6 ? { shut: ['to'], dice: [8900, 0] } : {}) })), ...['george', 'north', 'park', 'market'].map((w, i) => ({ id: `kadriroad3-${w}`, to: 9, shut: ['to'], dice: [8800 + i * 20, 0] })), { id: 'kadriroad3-balmatta', side: 6 },
  // Balmatta Road from the fork with Kadri Road down to the junction with the road to Shivbagh
  ...[1, 2, 3, 4].map((i) => ({ id: `bendoorwell1-${i}`, side: 6 })), ...['southeast', 'market', 'drive'].map((w, i) => ({ id: `bendoorwell1-${w}`, to: 9, shut: ['to'], dice: [9020 + i * 20, 0] })),
  // on down past the great gate of the school to Bendoorwell
  ...[1, 2, 3, 4, 5].map((i) => ({ id: `bendoorwell2-${i}`, side: 6 })), ...['shivbagh', 'southeast', 'lobo', 'school', 'garden'].map((w, i) => ({ id: `bendoorwell2-${w}`, to: 9, shut: ['to'], dice: [9120 + i * 20, 0] })),
  // Bendoorwell, where Lower Bendoor Road leaves, and the straight past the hospital drive
  ...[1, 2, 3, 4].map((i) => ({ id: `bendoorwell3-${i}`, side: 6 })), ...['lower', 'northwest', 'hospital', 'north'].map((w, i) => ({ id: `bendoorwell3-${w}`, to: w === 'lower' ? 16 : 9, shut: ['to'], dice: [9260 + i * 20, 0] })),
  // up to where the arm of Collector's Gate Circle begins: shut as long as that circle is (balmatta.open.js)
  ...[1, 2, 3].map((i) => ({ id: `bendoorwell4-${i}`, side: 6, ...(i === 3 && !CIRCLE ? { shut: ['to'], dice: [9340, 0] } : {}) })),
]);
/** Phones keep to the one route for now, Bunts Hostel, Court Road, City Centre: KRR Road ends just past the mouth of Court Road, KS Rao Road by Bishop's House. PVS Circle and Inland Ornate are for computers (decided on 2026-12-23, until a phone has shown that it can carry both). */
const ENDS = { kadri: { to: 46, shut: ['to'] }, balmatta: { to: 46, shut: ['to'] }, 'krr-1': { from: 90, shut: ['from'] }, 'ksr-1': { from: 5, shut: ['from'] }, 'ksr-2': { to: 348, shut: ['to'] } }, PHONES = (o) => !/^(bendoorwell|kadriroad|ferryroad|kambalaroad|kuloorferry|kudrolilane|pumpwell|balmattaroad|bridgeroad|karangalpady|gfr|gfn|gfk|kpr|kpm|kpe|pintoslane|kadrikambala|kodialguttu|anegundi|mullers|kottara|fourthmile|kulursouth|kulur|kulurbridge|panamburyard|panamburgate|panamburport|panambursouth|panambur|baikampadysouth|thokurbridge|baikampady|gokulanagar|fieldroad|subhashitaroad|beachroad|munchurroad|campusroad|marutiroad|regentroad|fisheries|cross2nd|shivagiri|vidyanagar|marketroad|carstreet|templesquare|honnakatte|hosabettu|regentpark|iddya|surathkal|subhashitanagar|thadambail|munchur|nitkhostels|srinivasnagar|pvs|lalbaghbejai|bejai|kapikad|kuntikan|jail|lcpai|georgefernandes|ladyhill|orn|jyoti|balmattacross|hampan|ct-|sb-|stationroad|policelane|bm-|ksr-3|nhkottara)/.test(o.id);
/** What is open on phones, whatever this page runs on: the map of the whole city says so (scripts/bake-mapgo.mjs). */
export const ON_PHONES = ALL.filter(PHONES).map((o) => ({ ...o, ...ENDS[o.id] })); const ONE = LEAN.on ? ON_PHONES : null;
export const OPEN = ONE || ALL;
/** Is this place left out on phones? */
export const beyond = (e, n) => !!ONE && room(e, n, true) < -25;
// A gate or a forecourt can open right at the survey seam. Put the game
// boundary beyond it, at the next point on the unfinished road. This changes
// only the play area. The two road lines and their counts remain separate.
function playable(o) {
  const r = road(o.id);
  if (!o.tail) return r;
  const next = SIDE.find(q => q.id === o.tail);
  return next ? new Road({ ...r, pts: [...r.pts, next.pts[1]] }) : r;
}
const R = OPEN.map((o) => { const r = playable(o), a = o.from ?? 0, b = o.to ?? r.length, x = r.line.map((p) => p[0]), y = r.line.map((p) => p[1]); return { r, a, b, sa: !!o.shut?.includes('from'), sb: !!o.shut?.includes('to'), dice: o.dice, past: o.past, cap: o.cap ?? 1e9, most: o.side ?? 99, level: r.level || 0, w: Math.max(r.left, r.right), box: [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)] }; });
/** Closed streets marked `own` above: how far their ground reaches to each side. */
const OWN = R.filter((_, i) => OPEN[i].own).map((q) => ({ ...q, half: q.w + 1.4 }));
/** At least this far is a point from the middle of a road whose line lies inside this box. */
const off = (B, e, n) => Math.hypot(Math.max(B[0] - e, 0, e - B[1]), Math.max(B[2] - n, 0, n - B[3]));
/** Ways for feet only, besides the open roads: the loop from City Centre up to Light House Hill, along St Aloysius College Road and down past the courts to Court Road. w = width in metres, name = what the map calls it. Wheels have a list of their own (WHEELS), the barricades know nothing of them, and phones, which do not have the hill, have none.
 *  Checked by scripts/check-loop.mjs. The upper half of College Road lies inside the college's Gate 1, and the last 20 m to the yard of the courts are in no picture: see the records of the hill and of the PU college. */
const flat = (id) => (road(id)?.pts || []).map((p) => [p[0], p[1]]);
export const WALKS = LEAN.on ? [] : [
  { id: 'clocktower-corner', name: 'Clock tower', w: 26, pts: [[-508, -1110], [-522, -1119], [-538, -1127.5], [-550, -1137], [-560, -1146], [-574, -1155]] },
  { id: 'citycentre-road', name: 'City Centre Road', w: 9, pts: [...flat('mall-drive'), ...flat('mall-lane'), [-192.7, -543.5], [-183, -540.4], [-163.8, -533.7], [-145.1, -525.8], [-128.2, -520.5], [-114, -521]] },
  { id: 'hill-road', name: 'Light House Hill Road', w: 26, pts: [[-125.4, -564], [-122.1, -544.4], [-119, -534.6], [-114.8, -525], [-101, -508], [-80, -490], [-64, -475.5], [-50, -468], [-20, -466], [10, -468.5], [40, -473], [66, -476], [88, -477]] },
  { id: 'hill-road-down', name: 'Light House Hill Road', w: 24, pts: [[-119, -534.6], [-124.6, -548], [-127, -564], [-126.4, -582], [-125.2, -600], [-123, -616]] }, // on to where the open roads of Hampankatta begin
  { id: 'college-road', name: 'St Aloysius College Road', w: 20, pts: [[-50, -462], [-36, -443], [-20, -421], [-7, -404], [-3, -388]] },
  { id: 'gate-loop', name: 'College gate', w: 20, pts: [[-7, -404], [16, -406], [33, -410], [46, -415], [57, -429], [63, -445], [70, -460], [78, -474]] },
  { id: 'gate-lot', name: 'College gate', w: 38, pts: [[39, -410], [40, -396], [46, -384], [66, -388]] },
  { id: 'tagore-park', name: 'Tagore Park', w: 24, pts: [[-66.6, -466], [-73.6, -459.5], [-83.6, -453.6], [-96.4, -457.6], [-101, -464.4], [-110, -474], [-108.6, -486]] },
  { id: 'tagore-park-back', name: 'Tagore Park', w: 16, pts: [[-96.4, -457.6], [-94, -447.6], [-103, -439], [-86, -445.4], [-69.6, -447], [-57.6, -448.4], [-60.4, -442], [-56.4, -429]] },
  { id: 'college-road-up', name: 'St Aloysius College Road', w: 11, pts: [[-3, -388], [-0.4, -382.4], [4.6, -376.5], [7.8, -369.5], [10.6, -362.5], [14, -354], [17.4, -344.5], [20.6, -334], [23, -323], [23.8, -312], [22.6, -300], [19.5, -289], [16.3, -278], [13.6, -269], [12, -262], [14, -246], [13.8, -236], [11, -226], [0.4, -219], [-13.7, -205], [-23.5, -191], [-39.2, -167.5], [-48.8, -158.5], [-57.5, -152.2], [-69.1, -146.4], [-81.6, -140.3], [-90.8, -135.8], [-103, -134.4]] },
  { id: 'courts-way', name: 'Way past the District Courts', w: 11, pts: [[-103, -134.4], [-114, -131], [-126, -125], [-130.4, -113], [-134, -102], [-147, -98.8], [-160, -99.2], [-190, -98.2], [-213, -92.6], [-232, -84.6], [-249.6, -75.2], [-257.4, -71]] },
  { id: 'courts-yard', name: 'Way past the District Courts', w: 9, pts: [[-207, -96], [-190, -98.2], [-175, -102.3], [-160, -106.6], [-146, -109.5], [-134.6, -109.4], [-130.4, -113]] },
  { id: 'courts-pass', name: 'Way past the District Courts', w: 4.5, pts: [[-203, -96.5], [-201.6, -101.8], [-204.7, -107], [-206.6, -113], [-208.9, -121], [-211.6, -130], [-214.4, -137.2]] },
  /* Kadri Park, the inside (src/places/kadripark/plan.js) */ { id: 'kadripark-in', name: 'Kadri Park', w: 14, pts: [[-0.4, -8], [-0.6, 20], [-1, 39.6], [-1.6, 60]].map((q) => parkAt(...q)) }, { id: 'kadripark-station', name: 'Kadri Park', w: 10, pts: [[-13, 11.6], [14, 11.8], [41, 12.6]].map((q) => parkAt(...q)) }, { id: 'kadripark-ring', name: 'Kadri Park', w: 12, pts: Array.from({ length: 41 }, (_, i) => parkAt(...parkRing(i * Math.PI / 20))) }, { id: 'kadripark-plaza', name: 'Kadri Park', w: 34, pts: [[-1.8, 58], [-2, 84], [-1, 112]].map((q) => parkAt(...q)) }, { id: 'kadripark-arms', name: 'Kadri Park', w: 12, pts: [[-43, 78], [-14, 79], [10, 83.6], [42, 84]].map((q) => parkAt(...q)) }, { id: 'kadripark-stage', name: 'Kadri Park', w: 26, pts: [[-119, 29], [-84, 20]].map((q) => parkAt(...q)) }, { id: 'kadripark-play', name: 'Kadri Park', w: 30, pts: [[98, 42], [98, 110]].map((q) => parkAt(...q)) }, ...PARK_ROWS.map((q, i) => ({ id: 'kadripark-all' + (i + 1), name: 'Kadri Park', w: 11, pts: q.map((p) => parkAt(...p)) })), ...PARK_LOOPS.map((L) => ({ id: 'kadripark-' + L.id, name: 'Kadri Park', w: 9, pts: L.p.filter((_, i) => i % 2 === 0 || i === L.p.length - 1).map((q) => parkAt(...q)) })),
  { id: 'courts-drive', name: 'Way past the District Courts', w: 6, pts: [[-291.8, -110.6], [-287.6, -112], [-279, -115], [-270, -118.1], [-255, -123.2], [-239, -128.7], [-230, -132], [-215, -137], [-206, -139.7], [-191, -143], [-172.8, -147.1], [-160, -150.4], [-150, -153], [-141, -155.2], [-134.6, -154], [-131.6, -148], [-131, -140], [-131, -126], [-130.4, -113]] },
];
/** Open to wheels too, for whoever drives there in the race over the hill or in the open city; ordinary traffic does not come here. On from Balmatta Road: Light House Hill Road to the court of Lobo Prabhu, the foot of College Road as far as Gate 1, and the loop by the gate with its parking.
 *  City Centre Road behind the mall, College Road above Gate 1 and Tagore Park stay for feet. w = the paved width and a little of the verge; kerbs and walls stop a vehicle before that. */
export const WHEELS = LEAN.on ? [] : [
  { id: 'hill-road', name: 'Light House Hill Road', w: 17, pts: [[-129, -520.6], [-114, -517], [-101, -506.5], [-80, -489], [-64, -475.5], [-50, -468], [-20, -466], [10, -468.5], [40, -473], [66, -476], [88, -477], [100, -474.5]] },
  { id: 'hill-road-down', name: 'Light House Hill Road', w: 15, pts: [[-101, -506.5], [-111, -519], [-117.6, -529], [-123.6, -543], [-127, -556], [-127.6, -570], [-126.6, -590], [-124.6, -607], [-121.3, -623]] },
  { id: 'college-road', name: 'St Aloysius College Road', w: 14, pts: [[-52, -466], [-36, -443], [-20, -421], [-7, -402]] },
  { id: 'gate-loop', name: 'College gate', w: 15, pts: [[-14, -411], [-6, -404], [16, -406], [33, -410], [46, -415], [57, -429], [63, -445], [70, -460], [78, -474]] },
  { id: 'gate-lot', name: 'College gate', w: 26, pts: [[39, -410], [42, -400]] },
];
const wide = (list) => list.map(({ pts, w }) => ({ P: pts, w: w / 2 + 2, E: Math.min(...pts.map((p) => p[0])) - 60, F: Math.max(...pts.map((p) => p[0])) + 60, N: Math.min(...pts.map((p) => p[1])) - 60, O: Math.max(...pts.map((p) => p[1])) + 60 })), W = wide(WALKS), V = wide(WHEELS);
/** What belongs to Hampankatta alone is fetched only when somebody comes near: a page that starts at Bunts Hostel and goes as far as City Centre has nothing to do with it. e, n = middle of a 120 m square of houses, of an 80 m tile of ground. */
export const southSquare = (e, n) => n < -840 || (n < -600 && e > -240), southTile = (e, n) => n < -700 || (n < -600 && e > -240), nearSouth = (n) => n < -505;
/** The code for the houses and the life of the south (src/places/south.js): which squares need it, j = row of 120 m squares, and from where on it is fetched. A square there is not built before it has come. */
export const southRow = (j) => j <= -6, southSoon = (n) => n < -240;
/** The same for the houses between Lalbagh and the mall (src/places/mgroad.mall.build.js): which squares need the code, i, j = column and row of 120 m squares, and from where on it is fetched. */
export const mallSquare = (i, j) => i >= -5 && i <= -3 && j >= 8 && j <= 11 /* further north are other streets, which need nothing of it */, mallSoon = (e, n) => Math.hypot(e + 470, n - 1090) < 460;
/** The same for Jail Road and the far view of MG Road beyond the jail: from Bunts Hostel, Court Road and City Centre nobody sees it. */
export const northSquare = (e, n) => n > 330 || (n > 110 && e < 0), /** the ground there, laid within sight of whoever comes */ northTile = (e, n) => e < 0 && (n > 160 || (n > 110 && e < -400)), nearNorth = (e, n) => (n > -190 && e < -130) || (n > 160 && e < 0); // the second half: whoever stands in Jail Road itself
/** Which 32 m squares of walls a page needs (scripts/bake-walls.mjs): 1 on the route of the phones, 2 only on computers, 3 at State Bank, 0 nobody gets there. e, n = middle of the square. */
export function wallsFor(e, n) { const D = 75, near = (o) => { const r = road(o.id), q = r.near(e, n); return q.d < D + Math.max(r.left, r.right) && q.s > (o.from ?? 0) - D && q.s < (o.to ?? r.length) + D; }; if (ALL.some((o) => PHONES(o) && near(o.id === 'ksr-2' ? { ...o, ...ENDS['ksr-2'] } : o))) return 1; /* the phones' part ends where it did before Hampankatta was opened */ return ALL.some(near) || onWay(e, n) > -D || onWay(e, n, V) > -D ? (n < WEST ? 3 : 2) : 0; }
/** South of this line, at the clock tower, begins State Bank. Its walls are a file of their own (src/places/walls.west.js), fetched 400 m before anybody can get there, 24 s for a car at 60 km/h; a page that starts at Bunts Hostel does without it. */
const WEST = -1160; export const westSoon = (n) => n < WEST + 400;
/** Metres left on the ways for feet; two metres more than their width, so that nobody sticks to the edge. */
function onWay(e, n, ways = W) { let best = -1e9; for (const { P, w, E, F, N, O } of ways) { if (e < E || e > F || n < N || n > O) continue; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], x = P[i][0] - a, y = P[i][1] - b, t = Math.max(0, Math.min(1, ((e - a) * x + (n - b) * y) / (x * x + y * y))), d = w - Math.hypot(a + x * t - e, b + y * t - n); if (d > best) best = d; } } return best; }
/** The limits of each way of going. side = how far off the edge of a road one may be, short = how long before a closed end the middle of it stops (half its length and a little more).
 *  All of WHEELS is open to everything on wheels: a bus may drive the loop by the college gate, but is too long for the corner at the foot of College Road (-46, -455) and has to shunt there. Everything here follows ALL above, so a street that is opened there is open to every way of going that fits. */
export const LIMITS = { walk: { side: 14, short: 1, feet: true }, car: { side: 8, short: 3.5 }, auto: { side: 8, short: 3 }, bus: { side: 6, short: 6.5 },
  truck: { side: 6, short: 4.5 }, ape: { side: 8, short: 3 }, ace: { side: 8, short: 3.5 }, bike: { side: 8, short: 3 }, scooter: { side: 8, short: 3 } };
for (const k of ['sedan', 'tall', 'suv', 'bigsuv', 'mpv', 'van']) LIMITS[k] = LIMITS.car; // the longest of them is 4.4 m: 3.5 m from the middle still keeps its nose off the barricades
let hint = null; // the road that decided last time: asked first, it leaves nearly every other one out
/** Metres left before the edge of the open area: above 0 inside, below 0 outside. how: 'walk' or a vehicle of LIMITS (or true for feet, false for any wheels). walks: count the ways for feet as well. level: of the road one is on (src/route/decks.js), 0 on the ground; the streets of another level lead nobody on. */
export function room(e, n, how = 'car', walks = null, level = 0) {
  const M = LIMITS[how === true ? 'walk' : how || 'car'] || LIMITS.car, feet = !!M.feet, { side: wide, short } = M; let best = level ? -1e9 : feet ? ((walks ?? true) ? onWay(e, n) : -1e9) : onWay(e, n, V); if (!feet && walks && !level) best = Math.max(best, onWay(e, n));
  const first = hint, ask = (o) => { const { r, a, b, sa, sb, past, cap, most, w: half, box } = o; if (o.level !== level) return; const side = Math.min(wide, most), far = half + side - best; if (box[0] - e >= far || e - box[1] >= far || box[2] - n >= far || n - box[3] >= far) return; /* side of an open street: houses close by, so nobody gets further off its edge than that */ if (half + side - off(box, e, n) <= best) return; /* asked many times in every picture: a road that cannot be the nearest is not measured */ const q = r.near(e, n), w = (q.r > 0 ? r.right : r.left) + side; let d = w - q.d; if (d <= best || (q.over || 0) > cap) return;
    if (sa) d = Math.min(d, q.s - a - short - (q.s <= 0 ? q.over || 0 : 0)); if (sb) d = Math.min(d, b - short - q.s - (q.s >= r.length - 1e-6 ? q.over || 0 : 0)); if (past !== undefined && q.s >= r.length - 1e-6) d = Math.min(d, past - short - (q.over || 0)); if (d > best) { best = d; hint = o; } }; if (first) ask(first); for (const o of R) if (o !== first) ask(o);
  if (!level) for (const { r, b, half, box } of OWN) { if (off(box, e, n) > half) continue; const q = r.near(e, n), d = Math.max(b - short - q.s, q.d - half); if (d < best) best = d; } // up to the barricades, or out of the closed street to the side
  return best;
}
/** The nearest place on an open street, a little in from its edge and from a closed end: where somebody on foot runs back to. */
export function nearestStreet(e, n, level = 0, least = 0 /* only pieces that are open for so many metres */) {
  let best = null; for (const { r, a, b, sa, sb, level: of } of R) { if (of !== level || b - a < least) continue; const q = r.near(e, n), s = Math.max(a + (sa ? 9 : 0.5), Math.min(b - (sb ? 9 : 0.5), q.s)); if (s < 0) continue; const x = Math.max(0.5 - r.left, Math.min(r.right - 0.5, q.r)), [E, N] = r.at(s, x), d = Math.hypot(E - e, N - n); if (!best || d < best.d) best = { e: E, n: N, h: r.at(s)[3], d, road: r.id, s, ...(level ? { y: r.at(s, x)[2] } : {}) }; }
  return best;
}
/** Is this far from the city, as in Surathkal? There the lanes of the city do not reach (the highway has its own traffic, src/highway.js), and the files made for the city (walls, skyline) do not reach. */
export const farOut = (e, n) => Math.hypot(e, n) > 1900;
/** The way back far out: the middle of that side of the open street one is on, looking the way its traffic would go. ok(e, n, h, y): can one stand there? level: that of the road one is on. null in the city, where the lanes of the traffic lead back. */
export function backFar(e, n, ok, level = 0, lonely = false /* no traffic for a long way round: the streets that are open without it, like Kadri Park Road */) {
  const q = (lonely || farOut(e, n)) && nearestStreet(e, n, level, lonely ? 30 : 0), r = q && road(q.road); if (!r) return null; const x = !r.oneway && r.near(e, n).r > 0 ? r.right / 2 : -r.left / 2;
  for (let d = 0; d < 60; d += 4) for (const g of d ? [-d, d] : [0]) { const s = q.s + g; if (s < 3 || s > r.length - 3) continue; const p = r.at(s, x), h = p[3] + (x > 0 ? Math.PI : 0); const y = level ? p[2] : undefined; if (room(p[0], p[1], 'bus', null, level) > 1 && ok(p[0], p[1], h, y)) return { e: p[0], n: p[1], h, ...(level && { y }) }; } return null;
}
/** Where each closed end lies: {R, s, out}, R.level for one on a flyover; out = 1 if the closed side is further along the road, -1 if it is back towards its start. */
export const CLOSED = R.flatMap(({ r, a, b, sa, sb, dice }) => [...(sa ? [{ R: r, s: a, out: -1, dice }] : []), ...(sb ? [{ R: r, s: b, out: 1, dice }] : [])]);
/** Where a way for feet goes through a closed end: metres to the right of the middle of the road, or null. There the barricades leave a gap for one person, too narrow for anything on three or four wheels. */
const footGap = (r, s) => { for (const { pts } of WALKS) for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], x = pts[i][0] - a, y = pts[i][1] - b, L = Math.hypot(x, y); for (let q = 0; q < L; q += 0.5) { const o = r.near(a + x * q / L, b + y * q / L); if (Math.abs(o.s - s) < 0.4 && o.d < (o.r > 0 ? r.right : r.left)) return o.r; } } return null; };
/** Does this place lie in a house? Asked only for ends with a dice of their own: at the older ones everything stays where it stands. */
const housed = (e, n) => BUILDINGS.some(({ p }) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; });
/** Barricades across the closed ends, a little uneven, leaving the lanes of the passing traffic free. paths = the lines vehicles follow. */
export function barriers(paths, busy = (e, n) => LAMPS_ALL.some((l) => Math.hypot(l.e - e, l.n - n) < 0.7)) {
  const P = Object.values(paths).flatMap((p) => p.p), out = []; let k = 0; const j = (a, b) => { k += 1; const f = Math.sin(k * 78.233) * 43758.5453; return a + (b - a) * (f - Math.floor(f)); };
  for (const { R: r, s, out: o, dice } of CLOSED) { const kept = k; if (dice) k = dice[0]; const up = !!r.level, x0 = -r.left - (up ? 0 : 1.4), x1 = r.right + (up ? 0 : 1.4); /* on a flyover they stand between the parapets */ const mid = r.at(s), near = P.filter(([e, n]) => Math.hypot(e - mid[0], n - mid[1]) < 30); let gap = footGap(r, s);
    for (let x = x0; x < x1; x += 0.35) { const w = j(1.45, 1.75), at = s + j(-0.55, 0.55), c = r.at(Math.max(0, Math.min(r.length, at)), x + w / 2), yaw = c[3] + (o > 0 ? 0 : Math.PI) + j(-0.16, 0.16); // it faces the open side
      const u = [Math.cos(yaw), -Math.sin(yaw)], ends = [-w / 2, -w / 4, 0, w / 4, w / 2].map((t) => [c[0] + u[0] * t, c[1] + u[1] * t]);
      if (ends.some(([e, n]) => near.some((q) => Math.hypot(q[0] - e, q[1] - n) < 2.15) || (!up && busy(e, n)) || (dice && housed(e, n)))) continue; if (up && x + w > x1) break; out.push({ road: r.id, e: c[0], n: c[1], yaw, w, kind: out.length % 3, ...(up && { y: r.at(s)[2] }) }); const on = j(0.1, 0.7); x += w + on; if (gap !== null && x > gap - 0.6) { x += 0.9 - on; gap = null; } } if (dice) k = kept + dice[1]; }
  return out;
}
