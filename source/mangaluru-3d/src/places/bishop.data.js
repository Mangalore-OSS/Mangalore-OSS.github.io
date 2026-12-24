// Court Road from the hilltop down to KS Rao Road, Bishop's House, and KS Rao Road in front of it.
const M = { line: 'measured', width: 'estimated', height: 'measured' };
/** Pavements that are laid stone by stone in the drawing, beside or over the strip a road calls its footpath: a = kerb line, b = back line, h = metres above the bare ground, rim = metres its kerb stands outside a (the pavement lies to the left of a). One list for the drawing and for the ground that feet and wheels rest on (src/terrain.js). */
export const PAVED = {
  corner: { a: [[-332.4, -274.9], [-331.4, -276.2], [-330.4, -277.4], [-329, -279.5], [-327.4, -282.9], [-325.4, -286], [-324.4, -287.8], [-323.3, -290.4], [-322.2, -292.2], [-321.55, -293.4]], b: [[-329.8, -272.8], [-328, -273.8], [-327, -278], [-325.3, -282.2], [-323.6, -286.4], [-323, -288], [-321.6, -290], [-320.2, -291.6], [-319.4, -292.6]], h: 0.13 }, // KS Rao Road, corner at the foot of Court Road
};
export default {
  paves: Object.values(PAVED),
  id: 'bishop', label: "Bishop's House", source: 'bishop',
  roads: [
    { id: 'court-4', name: 'Court Road', pts: [[-272, -84, 19.8], [-288.4, -104.7, 17.6], [-305.6, -119.6, 15.2], [-323.1, -134, 12.6], [-331, -147, 11], [-336.8, -163, 9.6], [-339.8, -182, 8.2], [-340.1, -205, 6.8], [-339.2, -232, 5.1], [-338.9, -250, 4], [-338.4, -270, 2.95]], left: 3, right: 3, surface: 'asphalt', edge: true, verge: 2.4, foot: {}, flatL: 6, flatR: 5, basis: M },
    // The line is the middle of the black and yellow divider, which is missing between 53 and 75 m, at the mouth of VT Road.
    { id: 'ksr-1', name: 'KS Rao Road', pts: [[-450, -229.6, 1.4], [-438, -236.7, 1.8], [-426, -243.2, 2.2], [-412, -251.7, 2.5], [-398, -257.8, 2.8], [-382.5, -262.9, 2.95], [-368, -266.5, 3], [-355, -269.6, 3], [-345.7, -273.3, 2.9], [-338.8, -278.9, 2.75], [-334.6, -283.3, 2.68], [-333.1, -285.7, 2.63], [-332.3, -288, 2.6]], left: 6.9, right: 7.6, surface: 'concrete', slab: true, grey: 0.5, median: { w: 0.5, h: 0.4, paint: 'plain', from: 0, gaps: [[52.5, 75.5]] }, foot: { l: { w: 2, mat: 'conc', to: 103, h: 0.15 }, r: { w: 2, mat: 'conc', from: 8, to: 49, gaps: [[31, 34.5], [46.2, 49]], h: 0.15 } }, flatL: 16, flatR: 18, basis: M },
  ],
  // Darker asphalt of Court Road's mouth meets the concrete of KS Rao Road in a curve (positions A, B, F; bus ride 4:53). The dark strip under the crossing by the church building is a mark.
  areas: [
    { p: [[-353.5, -262.9], [-348.8, -264.8], [-342, -267.4], [-336.5, -273], [-332, -271], [-331, -268.4], [-332.5, -261.3], [-335.8, -255], [-336, -245], [-341.8, -245], [-342.5, -255.5], [-347.5, -258], [-352, -259.5]], surface: 'asphalt' },
    { p: [[-352, -259.5], [-347.5, -258], [-342.6, -255.6], [-342.4, -249], [-346, -246], [-350.4, -256.6]], surface: 'worn' },
    { p: [[-403.2, -270.8], [-411.4, -266.4], [-414.6, -275.4], [-419.4, -284], [-431, -302], [-426, -305], [-413.4, -287.4], [-405.6, -277.8]], surface: 'asphalt' },
    { p: [[-381.6, -276], [-389, -274], [-390, -281], [-391.6, -300.6], [-385.4, -301.2], [-382.6, -290]], surface: 'cobble' },
    { p: [[-383.1, -252.3], [-392, -238], [-394, -229], [-381, -221.6], [-357, -225], [-357.4, -231], [-377.5, -254.2]], surface: 'cobble' },
  ],
  // The six lamps on the divider have their own model (rust brown, uneven arms, boards), so they are only counted here. LED heads, cool white (night walk of August 2025).
  lamps: [
    { e: -339.2, n: -278.5, H: 8.7, arm: 45, double: true, drawn: true, basis: 'measured' }, { e: -360.2, n: -268.7, H: 8.7, arm: 20, double: true, drawn: true, basis: 'measured' }, { e: -382, n: -263.5, H: 8.7, arm: 200, double: true, drawn: true, basis: 'measured' },
    { e: -406.4, n: -254.3, H: 8.7, arm: 25, double: true, drawn: true, basis: 'measured' }, { e: -427.7, n: -242.6, H: 8.7, arm: 210, double: true, drawn: true, basis: 'measured' }, { e: -445.7, n: -232.2, H: 8.7, arm: 30, double: true, drawn: true, basis: 'measured' },
    { e: -335.3, n: -191.5, H: 7.4, arm: 268, basis: 'measured' }, { e: -343.4, n: -165, H: 7.6, arm: 88, basis: 'seen' }, { e: -314.5, n: -115, H: 7.6, arm: 225, basis: 'seen' },
  ],
  marks: [
    // Court Road's own asphalt is darker than the worn KRR Road surface it is drawn with
    { k: 'joint', pts: [[-272, -84], [-280.4, -94.6], [-288.4, -104.7], [-297, -112.4], [-305.6, -119.6], [-314.4, -126.6], [-323.1, -134], [-331, -147], [-336.5, -163], [-338.2, -172.6], [-339.2, -182], [-339.5, -193], [-339.5, -205], [-339.3, -218], [-339, -232], [-338.9, -241.8]], w: 5.7 },
    { k: 'patch', pts: [[-353.5, -262.9], [-348.8, -264.8], [-342, -267.4], [-336.5, -273], [-332, -271], [-331, -268.4], [-332.5, -261.3], [-335.8, -255], [-336, -244.8], [-341.8, -244.8], [-342.5, -255.5], [-347.5, -258], [-352, -259.5]], c: 'rgba(34,31,29,.5)' },
    // joints of the concrete that do not follow the even grid
    { k: 'joint', pts: [[-344.3, -270.2], [-352.2, -266.7]] }, { k: 'joint', pts: [[-350.6, -263.6], [-352.1, -266.2]] }, { k: 'joint', pts: [[-353.9, -262.7], [-354.3, -263.6]] }, { k: 'joint', pts: [[-333.8, -278.7], [-331, -283.2]] }, { k: 'joint', pts: [[-412.7, -253.7], [-415.5, -256.9]] }, { k: 'joint', pts: [[-385, -261], [-388.6, -269]] },
    { k: 'crack', pts: [[-349, -268.4], [-347.2, -271], [-346.8, -273.4]] }, { k: 'crack', pts: [[-376.2, -261], [-374.6, -259.4], [-374.8, -258]] }, { k: 'crack', pts: [[-398.6, -262.2], [-400.2, -264.4]] }, { k: 'crack', pts: [[-430.6, -236.6], [-433, -234.8]] },
    // white line round the mouth of Court Road, worn away in pieces; stub of a line by the gap in the divider
    { k: 'paint', pts: [[-352.6, -263], [-347.8, -261.5], [-343.7, -258.9], [-341.3, -250.7]], w: 0.13, a: 0.62 }, { k: 'paint', pts: [[-335.6, -246], [-335.2, -255], [-333.4, -261]], w: 0.13, a: 0.4 }, { k: 'paint', pts: [[-383, -262], [-381, -262.8]], w: 0.5, a: 0.9 },
    // dark new tar under the crossing by the church building
    { k: 'patch', pts: [[-415.2, -250.4], [-411, -252.6], [-407.4, -246.3], [-411.5, -244.2]], c: 'rgba(44,43,43,.62)' },
    // iron covers, tar and concrete patches
    { k: 'cover', pts: [[-345.9, -265]], w: 0.36 }, { k: 'cover', pts: [[-345.5, -275.3]], w: 0.36 }, { k: 'cover', pts: [[-366.8, -273.6]], w: 0.34 }, { k: 'cover', pts: [[-368.7, -271.7]], w: 0.34 },
    { k: 'patch', pts: [[-337.8, -258.4], [-336.4, -257.4], [-336.6, -252.6], [-338.2, -253]], c: 'rgba(46,45,45,.5)' }, { k: 'patch', pts: [[-345.2, -263.8], [-341.2, -265.6], [-340.4, -263.6], [-344.4, -261.9]], c: 'rgba(52,50,49,.45)' }, { k: 'patch', pts: [[-392.4, -266.4], [-389.8, -267.4], [-389.4, -265.2], [-391.8, -264.4]], c: 'rgba(88,84,80,.5)' }, { k: 'patch', pts: [[-339.8, -214], [-338.2, -214.2], [-338, -206.4], [-339.9, -206]], c: 'rgba(48,46,45,.5)' }, { k: 'patch', pts: [[-341.4, -181.4], [-339.9, -181.8], [-340.3, -176.6], [-341.6, -177]], c: 'rgba(50,48,46,.5)' },
    // dust lies along the divider and at the kerb foot, sand is washed out of Court Road's mouth, oil under the waiting autos
    { k: 'silt', pts: [[-449, -230.9], [-437, -238], [-425, -244.4], [-411, -252.9], [-399, -258.1]], w: 0.4 }, { k: 'silt', pts: [[-376, -265.4], [-367, -267.4], [-355, -270.6], [-345.8, -274.2]], w: 0.42 }, { k: 'silt', pts: [[-377, -263.8], [-367, -265.9], [-355, -268.9]], w: 0.35 }, { k: 'silt', pts: [[-446, -224.8], [-434.6, -231.4], [-422.8, -237.6], [-409, -246], [-396, -251.8]], w: 0.4 }, { k: 'silt', pts: [[-352.4, -262.2], [-347.4, -260.4], [-343.4, -256.6]], w: 0.8 }, { k: 'silt', pts: [[-379, -255.8], [-381, -258.4]], w: 0.9 }, { k: 'silt', pts: [[-341.6, -244], [-341.8, -222], [-342, -196]], w: 0.7 }, { k: 'silt', pts: [[-336.4, -244], [-336.5, -222], [-336.8, -200]], w: 0.6 }, { k: 'silt', pts: [[-380, -273.4], [-366, -275.6], [-357, -277]], w: 0.7 },
    { k: 'stain', pts: [[-349.2, -259.6], [-345.2, -256.6], [-344.8, -251]], w: 0.45 }, { k: 'stain', pts: [[-388, -273.4], [-384, -274]], w: 0.5 }, { k: 'stain', pts: [[-440, -244.6], [-428, -251.4]], w: 0.35 },
  ],
  // Mapped outlines replaced by the ones below: centres in the map's own coordinates.
  replaces: [[-305, -144], [-272, -252], [-372, -218], [-316, -289], [-377, -292], [-353, -297], [-455, -275], [-428, -330], [-406, -203], [-503, -219]],
  buildings: [
    // Nearly everything has its own model in bishop.build.js. Outlines run left to right along the front as seen from the road.
    { id: 'cornerhouse', name: 'Rounded corner building at Court Road', p: [[-368.2, -256.6], [-352.9, -260], [-346.3, -244.8], [-355.5, -240.7], [-360, -249.7], [-366.6, -250.4]], custom: true, fl: 2, gh: 3, fh: 3.3, basis: 'measured' },
    { id: 'churchbuilding', name: 'Church building with a gallery', p: [[-423.6, -233.2], [-408.2, -242], [-403.6, -234], [-419, -225.2]], custom: true, fl: 3, gh: 3.75, fh: 3, basis: 'measured' },
    { id: 'churchrow', name: 'Row of motor and copy shops', p: [[-450.5, -220.8], [-423.7, -233.1], [-420.2, -225.5], [-446.9, -213]], custom: true, fl: 1, gh: 3.7, fh: 2.4, basis: 'measured' },
    { id: 'westrow', name: 'Two-storey row of shops beyond the compound', p: [[-475.5, -221], [-511.5, -192], [-520.5, -203], [-484.5, -232]], custom: true, fl: 1, gh: 3.4, fh: 3.3, basis: 'seen' },
    { id: 'kbankblock', name: 'Karnataka Bank, Kodialbail', p: [[-413.1, -262.1], [-448.4, -241.3], [-454.5, -251.6], [-419.2, -272.4]], custom: true, fl: 4, gh: 4.3, fh: 3.3, basis: 'measured' },
    { id: 'polyclinic', name: 'Ashwini Polyclinic', p: [[-360.6, -281], [-380.3, -278.3], [-381.9, -290.2], [-362.2, -292.9]], custom: true, fl: 1, gh: 3.9, fh: 3.7, basis: 'measured' },
    { id: 'lowshops', name: 'Low coloured shops at VT Road', p: [[-389.4, -281.4], [-402.8, -277.6], [-405.8, -288.2], [-392.4, -292]], custom: true, fl: 1, gh: 2.2, fh: 2.6, basis: 'measured' },
    { id: 'archhotel2', name: 'Old hotel with arched balconies', p: [[-392.3, -310], [-434, -302], [-437, -317.7], [-395.3, -325.7]], custom: true, fl: 8, gh: 3.4, fh: 3.1, basis: 'measured' },
    { id: 'silks', name: 'Silk store behind green net (July 2026)', p: [[-342.6, -304.6], [-346, -295.5], [-348.5, -290], [-350.1, -285.8], [-355.5, -282.8], [-357.2, -297], [-353, -309]], custom: true, fl: 4, gh: 4.4, fh: 4.4, basis: 'measured' },
    { id: 'bishopshouse', name: 'Our Lady of Sorrows Chapel, Bishop\'s House', p: [[-381, -222.2], [-360.1, -225.4], [-356.1, -199.7], [-377, -196.5]], custom: true, fl: 2, gh: 5, fh: 5, basis: 'measured' },
    { id: 'residence', name: 'Residence behind the chapel drive', p: [[-401, -226.4], [-388.4, -229.8], [-385.6, -219.4], [-398.2, -216]], fl: 1, gh: 3.4, fh: 3.3, style: 'balcony', bay: 3.2, wall: '#d9ccb0', trim: '#8a5a44', frame: '#5d3a24', glass: '#33383a', roof: 'tile', shops: 0, basis: 'seen' },
    { id: 'tallcream', name: 'Tall cream and brown block behind the row', p: [[-447, -200], [-425, -209], [-419, -194.4], [-441, -185.4]], fl: 7, gh: 3.4, fh: 3.1, style: 'balcony', bay: 3.7, wall: '#ddd0b6', trim: '#7d5a45', glass: '#39444b', roof: 'flat', shops: 0, basis: 'estimated' },
    { id: 'backwhite', name: 'White building behind the policlinic lane', p: [[-377.6, -303], [-390.4, -301.6], [-392, -317], [-379.2, -318.4]], fl: 3, gh: 3.4, fh: 3.2, style: 'balcony', bay: 3.2, wall: '#e4e3dd', trim: '#8a3d33', frame: '#6b4a3a', glass: '#3a4449', roof: 'overhang', shops: 0, basis: 'seen' },
    { id: 'collegegate', name: 'Gate of the Pre-University College', p: [[-332.5, -261.3], [-331, -268.4], [-329, -268], [-330.5, -260.9]], custom: true, fl: 0, gh: 5.2, basis: 'measured' },
    { id: 'pucollege', name: 'St Aloysius Pre-University College', p: [[-317, -217], [-322, -252.5], [-308.1, -254.4], [-303.1, -218.9]], custom: true, fl: 6, gh: 3.6, fh: 3.6, basis: 'measured' },
    { id: 'verandah', name: 'Long house with a carved balcony', p: [[-335, -190.6], [-334.3, -213], [-325.2, -213.3], [-325.9, -190.3]], custom: true, fl: 1, gh: 3.6, fh: 3, basis: 'seen' },
    { id: 'greyhall', name: 'Grey hall on the lower plot', p: [[-350, -225], [-348.5, -182], [-357, -181.7], [-358.5, -224.7]], custom: true, fl: 0, gh: 5.6, basis: 'seen' },
    { id: 'balconies', name: 'Five-storey flats at the bend', p: [[-320.4, -139.9], [-320.5, -155.3], [-303, -156], [-302.4, -135.4], [-314.3, -134.3], [-318.8, -136.6]], custom: true, fl: 4, gh: 3.25, fh: 3.25, basis: 'seen' },
    { id: 'yellowhouse', name: 'Yellow lime-washed house', p: [[-274.8, -93.8], [-283.7, -103.3], [-278.6, -108.1], [-269.7, -98.6]], custom: true, fl: 0, gh: 3.3, basis: 'seen' },
    { id: 'orangehouse', name: 'Orange house behind the brick pillars', p: [[-291, -122], [-299.4, -129.4], [-294.8, -134.6], [-286.4, -127.2]], custom: true, fl: 0, gh: 3.3, basis: 'seen' },
    // white, five storeys, a long low strip of dark louvres in each: Street View xeiVPBVZns247wYodWI3uA, January 2023, 60 degrees. Its other sides are drawn the same: estimated
    { id: 'gonzaga', name: 'St Aloysius Gonzaga School', p: [[-297, -236], [-297.4, -253.4], [-236, -258], [-233, -240]], faces: ['main', 'main', 'side', 'side'], fl: 4, gh: 3.7, fh: 3.6, style: 'ribbon', bay: 3.4, wall: '#e9e8e4', trim: '#c9c6bd', glass: '#45484a', roof: 'flat', shops: 0, basis: 'seen' },
  ],
  walls: [
    { pts: [[-342.3, -248.8], [-342.6, -240], [-343, -215], [-343.2, -190], [-342.6, -181], [-343.8, -167]], h: 0.85, thick: 0.5, mat: 'laterite', color: '#a9afa6', note: 'low laterite wall above the lower plot' },
    { pts: [[-334.5, -258.4], [-333.3, -245], [-332.8, -232], [-331.6, -224.6]], h: 1.5, thick: 0.3, mat: 'plaster', color: '#ece2cb', cap: '#a89f8c', note: 'college compound' },
    { pts: [[-347.8, -237.9], [-352.6, -241.6]], h: 1.9, thick: 0.25, mat: 'plaster', color: '#cdc3ae' },
    { pts: [[-291.6, -102], [-287.6, -97.4], [-283, -92.1], [-277.6, -85.4]], h: 0.75, thick: 0.45, mat: 'rubble', color: '#d8cab6', note: 'stone edge above the drop, west side (position I, 320 degrees); east side below' },
    { pts: [[-303.6, -124.2], [-294, -115.6], [-292.4, -113.9]], h: 0.85, thick: 0.4, mat: 'rubble', color: '#c9b9a6' }, { pts: [[-313.4, -130.4], [-308.8, -127.6]], h: 1.2, thick: 0.4, mat: 'laterite' },
    { pts: [[-451.8, -243.4], [-456.4, -238.8], [-466, -232.6], [-473.6, -227]], h: 1.3, thick: 0.3, mat: 'plaster', color: '#dba878', cap: '#b98a5c' },
  ],
  pads: [
    { p: [[-383.5, -228.5], [-358, -231], [-352.5, -205], [-354.6, -196], [-380.5, -194]], h: 3.9 }, { p: [[-331, -226], [-331.4, -258], [-303, -258.6], [-300, -214], [-323.6, -214]], h: 4.9 }, { p: [[-352, -226], [-346.6, -226], [-346, -178], [-360, -178], [-360, -194], [-352, -196]], h: 4.2 },
  ],
  // Invented deposit and loan boards in place of the two of a co-operative bank seen beside the gate (bus ride of December 2026, 4:52).
  hoardings: [{ a: [-328.7, -272.8], b: [-322.6, -272.6], h0: 2, h: 6.8, art: 'deposit', basis: 'seen' }, { a: [-321.8, -272.6], b: [-308.6, -272.2], h0: 2, h: 5.6, art: 'loans', basis: 'seen' }],
  trees: [
    { e: -343.8, n: -255.9, kind: 'broad', s: 0.6 }, { e: -343.1, n: -251.9, kind: 'broad', s: 0.72 }, { e: -345, n: -246.6, kind: 'rain', s: 0.8 }, { e: -347.4, n: -231.8, kind: 'broad', s: 0.75 }, { e: -346.4, n: -227.2, kind: 'fine', s: 0.8 }, { e: -346.2, n: -229.6, kind: 'palm', s: 0.95 },
    { e: -388.6, n: -231.6, kind: 'banyan', s: 0.85 }, { e: -389.5, n: -244.3, kind: 'palm', s: 1.15 }, { e: -398.4, n: -239.4, kind: 'banana', s: 0.55 }, { e: -394.6, n: -240.6, kind: 'palm', s: 0.9 }, { e: -359.6, n: -238.4, kind: 'palm', s: 1.05 }, { e: -364.6, n: -243.6, kind: 'palm', s: 1.1 }, { e: -369.6, n: -248.4, kind: 'palm', s: 0.7 }, { e: -361.4, n: -234.6, kind: 'palm', s: 1 },
    { e: -364.8, n: -248.2, kind: 'banana', s: 0.6 }, { e: -363.4, n: -246, kind: 'banana', s: 0.5 }, { e: -366.8, n: -249.6, kind: 'banana', s: 0.55 }, { e: -422.4, n: -281.4, kind: 'broad', s: 1.35 }, { e: -404.6, n: -238.8, kind: 'palm', s: 1.25 }, { e: -454, n: -247.6, kind: 'broad', s: 1.2 }, { e: -459.5, n: -243, kind: 'rain', s: 1.1 }, { e: -456.6, n: -255, kind: 'broad', s: 1.3 }, { e: -462, n: -250.4, kind: 'banyan', s: 1.05 }, { e: -459.4, n: -262, kind: 'broad', s: 1.25 }, { e: -452.6, n: -262.6, kind: 'fine', s: 1.2 }, { e: -466, n: -257.4, kind: 'broad', s: 1.2 }, { e: -466.6, n: -244.6, kind: 'broad', s: 1.05 }, { e: -459.6, n: -238.9, kind: 'broad', s: 1.05 }, { e: -465.4, n: -236.2, kind: 'rain', s: 0.9 }, { e: -470.2, n: -232.4, kind: 'broad', s: 1.15 }, { e: -475.4, n: -236.4, kind: 'broad', s: 1.25 }, { e: -471.4, n: -230.4, kind: 'broad', s: 1.05 }, { e: -473.6, n: -241.4, kind: 'broad', s: 1.35 }, { e: -480.6, n: -241, kind: 'broad', s: 1.2 }, { e: -456.4, n: -243.6, kind: 'broad', s: 0.95 }, { e: -467.6, n: -240.6, kind: 'broad', s: 1.3 }, 
    { e: -333.4, n: -217, kind: 'banyan', s: 1.3 }, { e: -281.6, n: -110.8, kind: 'fine', s: 0.75 }, { e: -290.2, n: -119.4, kind: 'broad', s: 0.7 }, { e: -274.6, n: -123.4, kind: 'broad', s: 0.85 }, { e: -274.6, n: -111.6, kind: 'fine', s: 0.9 }, { e: -283.4, n: -119, kind: 'broad', s: 0.9 }, { e: -289.4, n: -115.6, kind: 'fine', s: 0.7 },
    { e: -321.6, n: -208.6, kind: 'broad', s: 1.25 }, { e: -319.4, n: -200.4, kind: 'banyan', s: 0.95 }, { e: -326.4, n: -218.4, kind: 'broad', s: 1 }, { e: -345, n: -236.6, kind: 'broad', s: 0.8 }, { e: -345.3, n: -223.4, kind: 'broad', s: 0.85 }, { e: -345, n: -213.8, kind: 'broad', s: 0.8 }, { e: -323.2, n: -258.6, kind: 'broad', s: 0.8 }, { e: -315.4, n: -260.4, kind: 'fine', s: 0.9 }, { e: -323.4, n: -269.6, kind: 'broad', s: 0.75 }, { e: -315.6, n: -269.6, kind: 'broad', s: 0.95 }, { e: -307.4, n: -269.4, kind: 'broad', s: 1 }, { e: -299.6, n: -269, kind: 'fine', s: 1 }, { e: -307.6, n: -260.6, kind: 'broad', s: 1 }, { e: -299.4, n: -261, kind: 'broad', s: 0.9 }, { e: -291, n: -269, kind: 'broad', s: 1 }, { e: -291.4, n: -261.6, kind: 'fine', s: 0.95 }, { e: -318, n: -277.6, kind: 'flower', s: 0.6 }, { e: -311, n: -279, kind: 'broad', s: 0.75 }, { e: -304, n: -277.4, kind: 'broad', s: 0.9 }, { e: -296, n: -278.6, kind: 'fine', s: 0.9 }, { e: -310, n: -286.4, kind: 'flower', s: 0.6 },
    { e: -345.4, n: -219, kind: 'palm', s: 1 }, { e: -345.6, n: -208, kind: 'fine', s: 0.8 }, { e: -346, n: -199, kind: 'palm', s: 1.15 }, { e: -346, n: -184.6, kind: 'broad', s: 0.7 },
    { e: -293.4, n: -99.4, kind: 'rain', s: 1.5 }, { e: -311.1, n: -114.8, kind: 'banyan', s: 1.05 }, { e: -285.4, n: -83, kind: 'broad', s: 0.95 }, { e: -334, n: -132, kind: 'rain', s: 0.95 }, { e: -341.6, n: -148, kind: 'fine', s: 1.05 }, { e: -329.4, n: -172.6, kind: 'flower', s: 1.05 }, { e: -330.4, n: -181, kind: 'flower', s: 1 }, { e: -330, n: -186.6, kind: 'fine', s: 0.95 }, { e: -326.4, n: -159, kind: 'broad', s: 1.35 }, { e: -346, n: -160, kind: 'broad', s: 0.9 },
  ],
  // position E, 257 degrees: one thick dark line of trees behind the low orange wall, right up to the bank (seen, placed by bearing)
  // position G, 133 degrees: the great dark tree at the lower end of the verandah house; position I, 111 degrees: young trees against the yellow house
  woods: [['court-4', 'R', 0, 72, 4, 28, 5], ['court-4', 'R', 74, 118, 5, 40, 6], ['court-4', 'L', 0, 62, 9, 34, 4.4], ['court-4', 'L', 66, 112, 9, 34, 6.5]],
  poles: [[-446, -224.4], [-406.5, -242.8], [-347.2, -247.3], [-335.7, -188.4], [-343.4, -151], [-318.6, -118.2], [-404, -276.4]],
  // The two on KS Rao Road were painted on one carriageway each (r = from, to across the road).
  zebras: [{ road: 'court-4', s: 196, w: 2.4 }, { road: 'ksr-1', s: 43.1, w: 3.35, r: [-6.5, -0.6] }, { road: 'ksr-1', s: 84.2, w: 4.85, r: [0.6, 7.3] }],
  // [kind, e, n, compass degrees]: as people left them, from May 2025 and the two walks of 2026.
  standing: [
    ['auto', -349.4, -259.4, 118], ['auto', -346, -256.8, 141], ['eauto', -344.9, -250.6, 178], ['bike', -348.1, -249.6, 262], ['scooter', -348.4, -248.2, 279], ['bike', -347.4, -244.6, 256], ['auto', -350.2, -256.4, 131], ['auto', -347.6, -253.2, 152], ['scooter', -350.9, -250.6, 224],
    ['scooter', -414.1, -240.1, 152], ['scooter', -411.5, -241.2, 171], ['bike', -419.3, -236.9, 140], ['scooter', -422.4, -235.3, 149], ['bike', -408.4, -243, 149], ['scooter', -428.6, -232.4, 162], ['bike', -431.3, -231.2, 141], ['scooter', -438.6, -227.5, 156], ['bike', -443.8, -225.2, 168], ['scooter', -447.2, -223.2, 147],
    ['scooter', -416.3, -262.4, 330], ['scooter', -420.2, -260.2, 333], ['scooter', -418.7, -260.9, 341],
    ['hatch', -389.4, -274.6, 322, { color: '#e4e5e4' }], ['suv', -371.4, -274.2, 98, { color: '#e2e3e2' }], ['suv', -366.4, -274.9, 101, { color: '#b9bdc0' }], ['scooter', -376.6, -273.7, 128], ['scooter', -363.6, -277.6, 14], ['bike', -362.4, -277.9, 2], ['auto', -385.8, -279.6, 352], ['bike', -395.6, -273.2, 331], ['scooter', -397.2, -272.8, 318], ['ace', -352.2, -281.1, 122, { color: '#e6e6e2' }],
    ['hatch', -334.7, -229.6, 180, { color: '#e6e7e6' }], ['suv', -334.62, -234.8, 179, { color: '#dfe0dd' }], ['sedan', -334.6, -240, 181, { color: '#e2e3e2' }], ['hatch', -334.45, -247.9, 182, { color: '#e4e5e4' }],
    ['mpv', -396.8, -231.6, 74, { color: '#d9dbdc' }], ['hatch', -391.4, -233.4, 78, { color: '#8e1c1e' }], ['scooter', -388.4, -240.4, 160],
    ['hatch', -335.72, -198.8, 181, { color: '#a3231f' }], ['truck', -323, -142.6, 211, { color: '#2f4438', v: { closed: true } }], ['ace', -294.4, -104, 229, { color: '#e2dcc6' }],
  ],
  views: { courtdown: { label: 'Court Road, going down', e: -339.3, n: -188.1, heading: 185 }, bishops: { label: "Bishop's House", e: -385.8, n: -257.9, heading: 32 }, pucollege: { label: 'College gate', e: -337.4, n: -276.2, heading: 20 } },
};
