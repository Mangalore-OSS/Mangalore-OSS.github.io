// Trees round Hampankatta Junction that stand singly, one record each. Read from the notes of the survey (survey/statebank/s1 to s4 and s15; Street View of May 2025, looked at on 23 and 24 December 2026), not from the pictures themselves.
// `kind` is only the group it is drawn from. `species` stands where a note names one and says how sure it is; else it is empty and `needs` says what a picture would have to show. Never fill it by guess.
const pano = (id, h) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${id}&heading=${h}`;
/** [e, n, group, size, basis] */
const LIST = [
  [-347.6, -768.6, 'broad', 1, 'estimated'], [-351, -775.6, 'fine', 1.1, 'estimated'], [-360, -771, 'broad', 1.3, 'estimated'], [-369.4, -775, 'broad', 1.2, 'estimated'], [-172, -749, 'banyan', 1.35, 'measured'],
  [-256.5, -861, 'banyan', 1.75, 'measured'], [-246.4, -859.6, 'broad', 1.4, 'seen'], [-108.6, -632, 'rain', 1.35, 'seen'], [-103, -652, 'fine', 0.9, 'seen'], [-266, -909.5, 'rain', 1.4, 'seen'],
  [-258, -916, 'rain', 1.2, 'seen'], [-249, -911, 'rain', 1.3, 'seen'], [-238, -912, 'broad', 1.5, 'seen'], [-226, -911.5, 'rain', 1.35, 'seen'], [-214, -913, 'broad', 1.4, 'seen'],
  [-201, -913.5, 'broad', 1, 'seen'], [-339.4, -849, 'broad', 1.3, 'measured'], [-341.4, -872, 'broad', 0.8, 'seen'], [-349.4, -917.4, 'broad', 1.7, 'seen'], [-243, -781, 'broad', 1.1, 'seen'],
  [-250, -775, 'fine', 1.2, 'estimated'], [-262, -772, 'broad', 1.2, 'estimated'], [-272, -786, 'broad', 1.3, 'estimated'], [-262, -795, 'palm', 1, 'estimated'], [-286, -800, 'broad', 1.2, 'estimated'],
  [-300, -812, 'broad', 1, 'estimated'], [-286, -815, 'palm', 1.1, 'estimated'], [-293, -780, 'broad', 1.2, 'estimated'], [-270, -756, 'broad', 1.1, 'estimated'], [-244, -757, 'broad', 1, 'estimated'],
  [-219, -742, 'broad', 1.1, 'estimated'], [-219, -706, 'broad', 1.2, 'estimated'], [-232, -716, 'broad', 1.3, 'estimated'],
  [-256.8, -879.6, 'palm', 0.85, 'seen'], [-253.6, -877.4, 'palm', 0.95, 'seen'], // two palms before the hotel (survey T1, heading 95)
];
/** One group of rain trees beyond the fence of Mother Theresa Road, named as a group by the survey; one of them singly (below). */
const ROW = { species: 'Samanea saman', sure: 'likely; named with the group, flowers or pods not seen', told_by: 'wide flat crown, fine divided leaves', link: pano('Y2QB70dfxiN0YFBIv_26yw', 95), seen_on: '2025-05', needs: 'pods or flowers' }, MAYBE = { needs: 'does it belong to the row of rain trees: divided leaves, flat crown' };
const HOTEL = { told_by: 'full feather crown before the hotel at the corner of Mother Theresa Road', link: pano('Y2QB70dfxiN0YFBIv_26yw', 95), seen_on: '2025-05', needs: 'stem, leaves and fruit from near' };
/** What a note says about single ones, by place: height and crown width in metres by eye. */
const KNOWN = {
  '-256.8,-879.6': HOTEL, '-253.6,-877.4': HOTEL,
  '-266,-909.5': ROW, '-249,-911': ROW, '-238,-912': MAYBE, '-226,-911.5': MAYBE, '-214,-913': MAYBE, '-201,-913.5': MAYBE,
  '-258,-916': { species: 'Samanea saman', sure: 'likely; flowers or pods not seen', H: 16, W: 22, told_by: 'wide flat crown over the road, fine divided leaves', link: pano('Y2QB70dfxiN0YFBIv_26yw', 280), seen_on: '2025-05', needs: 'pods or flowers' },
  '-172,-749': { sure: 'a fig (Ficus); which one is not settled', needs: 'a near picture of one leaf and of the hanging roots' },
  '-256.5,-861': { sure: 'a fig (Ficus); which one is not settled', W: 20, told_by: 'crown about 20 m wide over the round bed, large dark leaves', needs: 'a near picture of one leaf and of the trunk' },
};
export const TREES = LIST.map(([e, n, kind, s, basis], i) => ({ id: `hp-t${i + 1}`, e, n, kind, s, basis, species: '', needs: basis === 'estimated' ? 'a picture at all: that a tree stands about here is a guess from the map' : 'leaves and bark from near', ...KNOWN[`${e},${n}`] }));
