// City Centre mall, back block and back doors: corner points and levels which the outside (ksr.back.js) and the inside (citycentre.f5.js) share. Metres of the scene; heights are heights in the city.
// Corners from Street View positions C1 to C13 (May 2025) and the outline in OpenStreetMap; about 1 m. TOP: the walls stand about 9 m over the lane by the back doors (Street View C3, May 2025); ESTIMATED to 1 m.
/** Floor behind the back doors: one step above the lane, which is at 26.9 there. */ export const SILL = 27.3, TOP = 35;
/** Wall of the back doors from A to B, seen from the lane left to right. */ export const A = [-222.5, -529.5], B = [-186, -504.5];
/** Car park side, from A to the south. */ export const M1 = [-229.5, -548], M2 = [-238, -556], M3 = [-250, -553];
/** From B round the bend and down along the lane to the blue block. */ export const W4 = [-184, -498], W3 = [-188, -489], W2 = [-203, -477.6], F = [-226.5, -462.9];
/** Corners of the higher part over the front block that holds the fifth floor, 10.6 m behind the glass front, where the set-back storey of the front ends (ESTIMATED: from the street nobody can see it). */ export const UP5 = [[-266, -481.9], [-288.4, -477.5], [-285.9, -465]];
/** Metres along A to B: s = glass front, open = the two leaves that stand open, apron = the stone floor before them. */ export const DOORS = { s: [8.9, 17.9], open: [11.9, 14.9], apron: [7.6, 18.6], h: 3.6 };
/** Edge of the roof of the higher part, once round. */ export const OUTLINE = [[-282.9, -445.4], F, W2, W3, W4, B, A, M1, M2, M3, [-279, -544.7], [-271, -505], ...UP5];
