// The same survey supplies the map, the ground and the details drawn from nearby.
import { put } from '../anegundi1/street.js';
import { divider, greens } from '../kuntikan1/street.js';
import { railings, tar } from '../kuntikanfly1/street.js';
import land from './land.json' with { type: 'json' };

export function dress(p, records, survey) {
  if (p.id === 'nhkottara1') { p.lands = [land]; p.filling = 'bank'; }
  for (const r of p.roads) {
    r.flatL = r.left + 0.9;
    r.flatR = r.right + 0.9;
    // The existing level yard of Kottara extends over the descent.
    // Let this surveyed road keep its slope through the old pad.
    r.holds = true;
    r.blend = p.id === 'nhkottara1' ? 6 : 22;
    if (p.id === 'nhkottara2' && r.median) r.flatL = r.flatR = 23;
  }
  divider(p);
  const asphalt = p.roads.filter(r => r.surface === 'asphalt' && !r.level);
  put(p, { ...survey, records, own: n => n.startsWith('Pier below'),
    marks: [...tar(p, asphalt.map(r => r.id), 'rgba(54,54,53,.68)'), ...survey.marks] });
  greens(p);
  // A cable on slim steel supports runs lower than the power lines.
  p.drawnPoles = p.poles.filter(q=>q.map.material==='steel');
  p.poles = p.poles.filter(q=>q.map.material!=='steel');

  railings(p);
  p.mine.survey = survey;
  for (const t of p.trees) {
    const m = t.map;
    if (m.note.startsWith('Palm with')) {
      delete m.species;
      delete m.basis_species;
    }
    if (t.kind === 'palm') continue;
    // Borrow the broad oval leaf shape without assigning a species.
    if (m.note.includes('Large glossy leaves')) t.plant = 'badamroad';
    const spread = m.note.startsWith('Open spreading');
    Object.assign(t, { W: m.crown_radius_m, H: m.height_m, low: spread ? .49 : m.height_m > 8 ? .36 : .17,
      fine: 1, thick: spread ? 1.42 : 1.56, leaves: spread ? 1.21 : 1.26, tone: .87, flower: 0 });
    if (m.note.includes('Above the fruit stall')) Object.assign(t,{low:.49,fork:.34,thick:1.32,tone:.94});
  }
  p.mine.shortPalms = p.trees.filter(t=>t.map.note.startsWith('Palm with'));
  p.mine.pods = p.trees.filter(t=>t.map.note.includes('Hanging brown pods'));
  p.drawnTrees.push(...p.mine.shortPalms, ...p.mine.pods);
  p.trees = p.trees.filter(t=>!p.mine.pods.includes(t));
  p.trees = p.trees.filter(t=>!p.mine.shortPalms.includes(t));
  if (p.id === 'nhkottara1') {
    p.lamps[0].drawn = true;
    // Only the upper floors clear the bank in nh0580l and nh0620l.
    for (const b of p.buildings) {
      if (b.id === 'nhkc5') b.dh = -2.35;
      if (b.id === 'nhkc8') b.dh = -2.1;
    }
  }
  return p;
}
