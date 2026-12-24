// Where the second and third look at MG Road came from: Street View of May 2025, looked at on 24 December 2026. The sight lines of each position stand in survey/mgroad/.
// The positions of the first look and the evening video are in src/data/sources.js under `mgroad`.
const pano = (id, lat, lon, heading) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${id}${lat ? `&viewpoint=${lat},${lon}` : ''}&heading=${heading}`;
export const MGROAD = {
  file: 'src/places/mgroad.data.js, mgroad.build.js, mgroad.kit.js, mgroad.art.js, mgroad.junc.js, mgroad.mid.js, mgroad.lal.js, mgroad.light.js, mgroad.far.js, mgroad.palm.js, mgroad.green.js, mgroad.trees.js, mgroad.north.js, mgroad.north.build.js, mgroad.records.js', what: 'MG Road from PVS Circle to Lalbagh, both sides', imagery: '2025-05', looked: '2026-12-24',
  views: [
    { at: 'MG Road, by the law college, south end', link: pano('mtROhuuSBILT_YeHE9YJGA', 12.8793078, 74.8408816, 68), headings: [68, 248, 90, 235, 208, 215, 290] },
    { at: 'MG Road, by the law college, north end', link: pano('9Lom7Em7_q4h4zX_zA_HdA', 12.8795049, 74.8408152, 68), headings: [68, 248, 55, 75, 225, 262] },
    { at: 'MG Road, by the corner house with the red band', link: pano('yWr1eInxY_GtPXAaC-vD7g', 12.8797607, 74.8407093, 248), headings: [248, 68] },
    { at: 'MG Road, by the houses south of the building site', link: pano('vBZf9PzeVUt6aDnWadRpJA', 12.8799470, 74.8406291, 68), headings: [68, 36] },
    { at: 'MG Road, by the yellow hotel', link: pano('xQn_wews6uUBqHje9hfzVA', 12.8839010, 74.8392018, 258), headings: [258, 78, 74, 128] },
    { at: 'MG Road, mouth of Nehru Avenue', link: pano('Z9SKjezJ6ZvinT62kW22zw', 12.8841659, 74.8391438, 256), headings: [256, 76, 60, 346] },
    { at: 'MG Road, City Corporation, middle entrance', link: pano('qMjm-GrgZ6HrhTRG9DyZrg', 12.8847517, 74.8389982, 256), headings: [256, 205, 303, 70] },
    { at: 'MG Road, City Corporation, south end', link: pano('caUmzDoXEJPmgCA9989eog', 12.8844904, 74.8390664, 290), headings: [290, 76] },
    { at: 'MG Road, City Corporation, north end', link: pano('NAhbestamFUbx0O3izmbSw', 12.8850301, 74.8389263, 222), headings: [222, 290, 85] },
    { at: 'MG Road, middle of Lalbagh junction', link: pano('W-l-munWJGsgmXU6QknHPA', 12.8853248, 74.8388775, 310), headings: [310, 80, 350] },
    { at: 'MG Road, by the terracotta complex', link: pano('k688JHTgnQ6pE_-CoW7bEw', 12.8861330, 74.8387070, 78), headings: [78, 250, 272, 275] },
    { at: 'MG Road, by the terracotta complex, south end', link: pano('RlBkSQeVCFKJSVIIXWc5pw', 12.8858528, 74.8387651, 258), headings: [258] },
    { at: 'MG Road, by the bank corner', link: pano('1DvLZCDtIvFi8qfPaX2HpQ', 12.8864223, 74.8386352, 250), headings: [250, 70, 108, 75, 265] },
    { at: 'MG Road, at the bend, looking on', link: pano('xAQf_uc_9VpMqh1PeDPm0g', 12.8866673, 74.8385154, 330), headings: [330] },
    { at: 'MG Road, Ballalbagh junction, only looked at', link: pano('xvCMvR14SAgXKF6a7CkfbA', null, null, 350), headings: [350] },
    { at: 'MG Road, 501 m west and 497 m north of Radha Medicals', link: pano('bF-QuL2q0knVvUy3MreLkA', 12.8803538, 74.8404420, 246), headings: [246, 66] },
    { at: 'MG Road, 528 m west and 552 m north of Radha Medicals', link: pano('P5rhBukWDzwE7JSvS6c3sg', 12.8808473, 74.8401979, 246), headings: [246] },
    { at: 'MG Road, 554 m west and 606 m north of Radha Medicals', link: pano('M_48etQLKQcc93TYaFzl8A', 12.8813382, 74.8399583, 246), headings: [246, 66] },
    { at: 'MG Road, 570 m west and 643 m north of Radha Medicals', link: pano('gua8bml575usFu8VqliSeg', 12.8816763, 74.8398090, 246), headings: [246, 66] },
    { at: 'MG Road, 587 m west and 679 m north of Radha Medicals', link: pano('e2zUc8gdnoSkfcF0YiyqXQ', 12.8820008, 74.8396506, 246), headings: [246, 66] },
    { at: 'MG Road, 602 m west and 718 m north of Radha Medicals', link: pano('5WJ2vHjkBS7Y6aQOsenFjw', 12.8823498, 74.8395170, 256), headings: [256, 76] },
    { at: 'MG Road, 610 m west and 758 m north of Radha Medicals', link: pano('p8th-YmOvv8jQJBa7JGCvA', 12.8827159, 74.8394340, 258), headings: [258, 78] },
    { at: 'MG Road, under the rain trees', link: pano('CHESh2dSBaH4EEB4iAtZpw', 12.8830856, 74.8393787, 258), headings: [258, 78, 350] },
    { at: 'MG Road, 625 m west and 839 m north of Radha Medicals', link: pano('R8nN4Psm9OZxp1grayemmA', 12.8834463, 74.8392977, 258), headings: [258, 78] },
    { at: 'MG Road, 485 m west and 461 m north of Radha Medicals', link: pano('KWoZ1yBRqJh1MRDd639GaA', 12.8800310, 74.8405922, 337), headings: [337] },
    { at: 'MG Road, 540 m west and 579 m north of Radha Medicals', link: pano('z4SeTaqgMTgU6GZACX0nuw', 12.8810923, 74.8400790, 337), headings: [337] },
    { at: 'MG Road, 595 m west and 698 m north of Radha Medicals', link: pano('J6gFC35vIDPXe9dV0VQH2g', 12.8821690, 74.8395750, 340), headings: [340] },
    { at: 'MG Road, at Nehru Avenue, along the road', link: pano('cCxAGCGQmKnO-waZ-GNleA', 12.8840827, 74.8391631, 350), headings: [350] },
  ], newer: [],
};
/** Night, evening and rain: what a picture tells and what is estimated. Lamps are cool white; the only warm light is the wash on the front of the hotel. */
export const LIGHT = [
  { what: 'Lamps on the divider from PVS Circle to the petrol station: cool white, on most posts one of the two heads burns', basis: 'seen', source: 'https://www.youtube.com/watch?v=Mz_vjAGaP7I', seen_on: '2025-09-30' },
  { what: 'Lamps on the divider from Nehru Avenue to the bend: drawn the same way, no night picture was looked at', basis: 'estimated' },
  { what: 'High mast at Lalbagh junction: whether and how brightly it burns', basis: 'estimated' },
  { what: 'Lit windows, shops and boards north of the petrol station, the lamps over the large boards', basis: 'estimated' },
  { what: 'Five small lamps on arms over the pictures of the silk shop: they stand there, that they burn at night is estimated', basis: 'estimated', source: 'survey/mgroad/s3-mid.jsonl', seen_on: '2025-05' },
  { what: 'City Corporation: the office windows stay mostly dark after hours, the boards with the name shine', basis: 'estimated' },
  { what: 'Which signal head shows green, amber or red', basis: 'estimated' },
  { what: 'Evening: people, vehicles and light at dusk follow the rest of the city', basis: 'estimated' },
  { what: 'Rain: wet road, water at the foot of the kerbs and in the sunken joints; no picture in rain was looked at', basis: 'estimated' },
];
