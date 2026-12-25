// Where the clock tower was read from: Street View of May 2025, looked at on 24 December 2026. More positions, 7 to 15 m apart, stand in film-out/survey-statebank/ (s4, s6, s7).
// After dark: held against the lines of a night film (`newer` below). In rain: ESTIMATED, no picture was compared.
const pano = (id, lat, lon, heading) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${id}&viewpoint=${lat},${lon}&heading=${heading}`;
export const CLOCKTOWER = {
  file: 'src/places/clocktower.data.js, clocktower.build.js, clocktower.street.js, clocktower.wall.js, clocktower.palm.js, clocktower.trees.js, clocktower.kerb.js, clocktower.fronts.js, clocktower.things.js, clocktower.art.js, clocktower.shapes.js, clocktower.light.js, clocktower.records.js', what: 'Clock tower junction with Balmatta Road from Hampankatta, and the first metres of Maidan Road and Bunder Road by Gandhi Park', imagery: '2025-05', looked: '2026-12-24',
  views: [
    { at: 'E6: Balmatta Road, by the ochre shop house', link: pano('lRUmQAmmFWPJdpbuvNagkg', 12.8672286, 74.8415978, 310), headings: [310] },
    { at: 'E7: Balmatta Road, by the festival hoarding', link: pano('iCcDZnR_SNWHUHxXMjMXEg', 12.8671673, 74.8415294, 130), headings: [130] },
    { at: 'E9: Balmatta Road, by the low shops', link: pano('sgMqmKngECemzOoUSUKUCA', 12.8669772, 74.8413197, 310), headings: [310] },
    { at: 'E11: Balmatta Road, by the crossing', link: pano('TZcHWWVC4G8Dgurb0nbl7g', 12.8668472, 74.8411659, 130), headings: [130] },
    { at: 'J3: Balmatta Road, by the old white house', link: pano('l82k8LinIIUTC2sgxuFMug', 12.8664992, 74.8409836, 290), headings: [290] },
    { at: 'J5: Balmatta Road, at the college gate', link: pano('AcmmqH5DabML5geb8fsKAA', 12.8663672, 74.8409057, 130), headings: [130] },
    { at: 'J8: Balmatta Road, by the blue glass hotel', link: pano('vUR5OoydQYd07JlPLheK_w', 12.8661226, 74.8407638, 300), headings: [300] },
    { at: 'J9: Balmatta Road, by the painted wall', link: pano('ONKcHByL2_US85RVYo2QZA', 12.8660416, 74.840718, 130), headings: [130] },
    { at: 'J12: Balmatta Road, before the island', link: pano('BfYKGifjkMrOgEajIrEwiA', 12.8657873, 74.8405704, 300), headings: [300] },
    { at: 'J13: Balmatta Road, by the brick-red college house', link: pano('noxJQVkH60q5jZwr96ahlA', 12.8657085, 74.8405211, 120), headings: [120] },
    { at: 'J14: Balmatta Road, at the worn crossing', link: pano('r7andWloSKlpG2X9cngkJA', 12.8656228, 74.8404688, 215), headings: [215, 300] },
    { at: 'J16: Balmatta Road, east of the clock tower', link: pano('uSRnZuNnkH5UQSuAuDFMZg', 12.8654381, 74.8403736, 120), headings: [120] },
    { at: 'J17: Balmatta Road, south-east of the clock tower', link: pano('PLwVbbrkEttCIt1a9U5kmQ', 12.8653595, 74.8403161, 330), headings: [330, 190] },
    { at: 'J19: Balmatta Road, south of the clock tower', link: pano('QBRtRdLv0phnuoCu9zZJlQ', 12.865388, 74.8401317, 195), headings: [195, 250, 280] },
    { at: 'U3: Maidan Road, beside Gandhi Park', link: pano('BWlKLFV5pIh3bdoV8TGk3w', 12.8650601, 74.8401959, 280), headings: [280, 100] },
    { at: 'W1: Bunder Road, by Gandhi Park', link: pano('iYM-eGTpxGeYvLMD8CjisQ', 12.8652095, 74.8396342, 245), headings: [245] },
    { at: 'W2: Bunder Road, by the underpass', link: pano('XzZav8lR-0jyW-RizDjMlA', 12.8651562, 74.839557, 330), headings: [330, 160] },
    { at: 'the junction from the air (map data 2026)', link: 'https://www.google.com/maps/@12.8654470,74.8402458,19z/data=!3m1!1e3', headings: [] },
  ], newer: [{ kind: 'video', at: 'the road from the bus stop to the clock tower after dark: lamps, lit boards, buses, how dark walls and trees are; festival lights left out', title: 'MANGALORE CITY FESTIVE NIGHT WALK | PVS Circle to Clock Tower | Beautiful Street Decorations | 4K', by: 'WALK IN CITY', link: 'https://www.youtube.com/watch?v=v--gZPzMwf0', posted: null, looked: '2026-12-24', times: ['14:20', '14:55', '15:30', '16:05', '16:35'] }],
};
