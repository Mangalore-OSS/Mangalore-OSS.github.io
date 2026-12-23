// The coarse run: what the rough town looks like where nobody has modelled it yet. Pure data; src/data/town.js puts it over the open building outlines (around.json).
// An area gets this layer first, then its own drawing, then its inside. Whatever is modelled later takes the place of the entry here by itself.
//
// Looked at 2026-12-23. [sat] Google satellite view, 290 m high, at 12.874414,74.843401 (court), 12.8709332,74.8440457 and 12.8709332,74.846257 (hill); "Map data 2026", picture date not given.
//   It leans: a roof h metres up lies about 0.42 h too far east and 0.19 h too far north. Taken off here.
// Google Street View: [H1] nWmypKsvpwNFYtZWejaWow [H2] GgTFQSaFH1nwuli2XUKqdg [H3] Z-MOzIX-riuWRIALwzLSZg on Light House Hill Road, [L1] Yx4L8L4TVmelfPfAcbfDUQ [L2] nNuBhHkR24iI5mstOyvmaA on its lower part,
//   City Centre Road, May 2025 (links in src/data/sources.js): [C1] back corner, [C6] the wide bend, [C8] by the drain, [C12] by the air ducts. Heights from the angle up to the roof edge out of two or three of them:
//   tower about 63 m over the road, some 20 floors, from [C6] and from the car park by the college gate; its outline fits the pictures without the shift of town.js, so it is taken off in its p; the deck keeps the shift, without it a corner lies on City Centre Road; flats 23 m, seven rows of balconies counted from [C12]; flats south of the gate 35 m, good to a floor or two.
//   [B1] u8tffvW9A3XbE6GbWaJrfg [B2] sDfByMPGRCxpM3AdBKKx_Q on Balmatta Road, all May 2025; [K1] xeiVPBVZns247wYodWI3uA on KS Rao Road, January 2023.
// l: floors. `seen`: counted in, or worked out from, a picture named in `src`. Otherwise the number of floors is a guess from the lean and the size, and wall colours are guesses unless `src` names a Street View.
// deck: open parking floors; crown: [upper floors, colour]; rail: colour of balcony rows, bays: [metres from one balcony to the next, share of that which is balcony], from: first floor with them; hat: colour of a roof slab standing out; blank: [e, n, r] in model metres, end walls without windows there.
// roof: colour from [sat]. tile: a pitched tiled roof; otherwise flat. band: colour of the ledges. Good to about 3 m in place and one floor in height where seen.

/** [number in around.json, look] */
export const LOOKS = {
  // ---- court area
  50: { l: 2, wall: '#d9ceb6', roof: '#6d5b50', src: 'sat' }, 360: { l: 4, wall: '#d8cdb4', roof: '#b8ac96', name: 'College hostel', src: 'sat' }, 365: { l: 2, wall: '#cfc6b2', roof: '#7c8079', src: 'sat' },
  170: { l: 5, seen: true, wall: '#ebe9e4', band: '#b9a08c', roof: '#8c5147', name: 'St Aloysius Gonzaga School', src: 'K1 sat' },
  // ---- Light House Hill Road, lower part, west side
  35: { l: 7, seen: true, wall: '#8f8b7a', band: '#e4e0d2', roof: '#b9ad99', src: 'L1 sat' }, 39: { l: 4, seen: true, wall: '#a5a29d', band: '#7a2a3a', roof: '#7d6b5e', src: 'L1 sat' }, 34: { p: [-219, -592, -211, -627, -180.6, -621.9, -187, -586.3], l: 11, seen: true, wall: '#8f8a80', crown: [2, '#e8e0d2'], rail: '#a29c91', band: '#d9d0c0', roof: '#7a7872', name: 'Flats south of the red gate', src: 'C1 sat' }, 37: { l: 4, wall: '#d9ccb0', roof: '#8b8378', src: 'L2 sat' }, 36: { l: 4, wall: '#d9ccb0', roof: '#8b8378', src: 'sat' },
  166: { l: 2, wall: '#b9b0a0', roof: '#5f5a55', src: 'sat' }, 167: { l: 2, wall: '#d5c7ac', roof: '#a0503f', tile: true, src: 'sat' }, 168: { l: 2, wall: '#b9b0a0', roof: '#6a655e', src: 'sat' }, 69: { l: 7, seen: true, wall: '#b99f6e', rail: '#d9d5cb', bays: [4.6, 0.62], band: '#8a7a66', hat: '#6a5a4c', roof: '#6f6b66', name: 'Flats with rows of balconies', src: 'C6 C8 C12 sat' },
  124: { p: [-171.9, -475.5, -159.9, -476.3, -159.4, -467.9, -151.6, -468.4, -151.2, -461.8, -161.6, -461.1, -161.1, -453.4, -158.3, -453.6, -158, -450.5, -149.5, -455.3, -145.2, -447.6, -137.8, -451.7, -132.9, -443.2, -141.5, -438.4, -129.1, -427.6, -125.6, -431.6, -120.9, -434.3, -117, -434, -112.2, -432.3, -110.9, -428.5, -112, -420.8, -114.9, -418.7, -110.3, -412.4, -104.1, -416.9, -94.1, -415.9, -94.6, -410.3, -88.5, -409.7, -89.7, -398.1, -94.2, -398.5, -93.1, -394.2, -119.5, -400.1, -116.4, -404.8, -141.7, -421.4, -161, -447.4, -167, -447, -168.5, -469, -171.5, -468.8], l: 20, seen: true, wall: '#bfc0be', rail: '#b9b5a8', from: 4, band: '#b9b2a2', roof: '#a9a59c', blank: [-162, -465, 10], name: 'White tower on the parking deck', src: 'C6 C8 C12' }, /* only until the hill stands: drawn properly as TOWERS in aloysius.hill.data.js */ 125: { l: 3, keep: true, seen: true, deck: true, wall: '#aeb1b0', roof: '#8b8984', name: 'Parking deck under the tower', src: 'C6' },
  // ---- between the hill and Balmatta Road
  33: { l: 4, wall: '#ded5c3', roof: '#9c958a', name: 'Manipal College of Dental Sciences', src: 'L2 sat' }, 119: { l: 3, keep: true, wall: '#cfc8ba', roof: '#6d6f75', src: 'sat' }, 123: { l: 3, wall: '#c8bfae', roof: '#c6bca8', src: 'sat' }, 169: { l: 3, wall: '#d2c8b4', roof: '#64737f', src: 'sat' },
  199: { l: 11, seen: true, wall: '#e8dfd0', band: '#b5553a', roof: '#a05246', src: 'H1 B2 sat' }, 196: { l: 4, wall: '#cbbfa8', roof: '#8a7a66', src: 'sat' }, 197: { l: 5, wall: '#d9d2c4', roof: '#cfc8ba', src: 'sat' },
  198: { l: 7, seen: true, wall: '#807d76', band: '#5f5c57', roof: '#918b80', src: 'B2 sat' }, 200: { l: 7, seen: true, wall: '#ccd2d6', band: '#a83a40', roof: '#8d8a84', src: 'B2 sat' }, 201: { l: 4, wall: '#d3cab8', roof: '#7f7a72', src: 'sat' }, 231: { l: 3, wall: '#d8c8ae', roof: '#a5533f', tile: true, src: 'sat' }, 230: { l: 5, wall: '#c9c4ba', roof: '#87837c', src: 'sat' },
  228: { l: 7, seen: true, wall: '#e2d3ae', band: '#c9a55a', roof: '#4d5560', src: 'B1 sat' }, 229: { l: 7, seen: true, wall: '#dfd9cd', band: '#cfc8ba', roof: '#7f8a97', src: 'B1 sat' },
  // ---- Balmatta Road, south and east side
  193: { l: 6, seen: true, wall: '#cfcac2', band: '#4d3434', roof: '#9a4f44', src: 'B2 sat' }, 194: { l: 4, wall: '#ddd0b8', roof: '#a9503f', src: 'sat' }, 104: { l: 3, seen: true, wall: '#7d746a', roof: '#a24c3d', tile: true, src: 'B1 sat' }, 105: { l: 1, wall: '#8a8074', roof: '#a24c3d', src: 'sat' }, 232: { l: 5, seen: true, wall: '#ecebe8', band: '#b8463a', roof: '#a64a3c', src: 'B1 sat' }, 195: { l: 6, wall: '#d6cbb9', roof: '#8d6a5e', src: 'sat' },
};
/** Outlines in around.json that are wrong or stand for something else; MORE has them right. */
export const GONE = [32, 107];
/** Not in the open outlines. p in the same frame as around.json: [e, n, e, n ...]. keep: stands on ground of a modelled part that does not draw it. */
export const MORE = [
  // ---- court area [sat]
  { p: [-253, -175, -201, -179, -201, -188, -253, -187], l: 2, wall: '#d6ccb8', roof: '#50433e', tile: true, src: 'sat' }, { p: [-279, -205, -243, -209, -244, -222, -280, -219], l: 1, wall: '#cfc7b6', roof: '#c8c2b8', src: 'sat' }, { p: [-205, -281, -186, -278, -182, -299, -202, -303], l: 2, wall: '#d9cdb6', roof: '#9c5041', tile: true, src: 'sat' },
  // ---- lower Light House Hill Road: tower of the medical college on its low front building, the hotel with the pyramid roof, the old house with the pediment
  { p: [-88, -610, -80, -607, -60, -659, -78, -667, -91, -638, -81, -634], l: 12, seen: true, wall: '#e9e5db', band: '#d2ccbf', roof: '#a8a297', name: 'White tower of the medical college', src: 'L2 sat' }, { p: [-117, -583, -113, -573, -100, -560, -87, -574, -102, -578, -92, -602, -107, -621], l: 3, wall: '#d8d0c0', roof: '#7b766e', src: 'sat' },
  { p: [-150, -604, -131, -620, -146, -637, -168, -623], l: 9, seen: true, wall: '#c9b39c', band: '#a8937f', roof: '#cdbfa4', tile: true, src: 'L2 sat' }, { p: [-153, -647, -132, -654, -142, -675, -158, -666], l: 3, seen: true, wall: '#e3d6b8', band: '#cbbd9d', roof: '#9a5446', tile: true, src: 'L2 sat' },
  { p: [-85, -500, -62, -496, -58, -511, -81, -520], l: 1, seen: true, wall: '#e6d9c4', roof: '#b9603f', tile: true, keep: true, name: 'Ladies Club', src: 'H1 sat' }, { p: [-157.5, -507.5, -143, -504, -141, -520, -156.5, -522.5], l: 2, wall: '#d8ccb6', roof: '#a0503f', tile: true, keep: true, src: 'sat' }, { p: [-253, -575, -240, -573, -228, -584, -230, -598, -246, -602, -256, -592], l: 5, wall: '#b9b0a0', roof: '#7d776e', src: 'sat' },
  // ---- between the hill and Balmatta Road
  { p: [53, -553, 70, -549, 82, -575, 90, -592, 70, -596, 60, -572], l: 4, wall: '#c9c5bc', roof: '#7d8b99', src: 'sat' }, { p: [58, -513, 66, -513, 72, -532, 79, -553, 71, -555, 62, -534], l: 2, wall: '#cdbfa6', roof: '#a2513f', keep: true, src: 'sat' }, { p: [92, -522, 100, -517, 109, -526, 101, -535], l: 1, wall: '#cfc3ac', roof: '#a69883', tile: true, keep: true, src: 'sat' },
  // ---- low red roof below the flats on the hill road (the flats themselves: src/places/jyoti.data.js)
  { p: [195, -503, 214, -491, 222, -502, 203, -515], l: 2, wall: '#d8cab2', roof: '#a5503f', tile: true, src: 'sat' },
];
/** Open ground: painted on the town's ground, and no guessed trees on it. Same frame. */
export const OPEN = [
  { p: [-189, -212, -178, -210, -158, -206, -142, -212, -138, -232, -146, -247, -168, -250, -184, -242], color: '#8d5f45', name: 'Loyola Ground', src: 'sat' }, // red earth
  { p: [-240, -158, -152, -166, -152, -173, -240, -165], color: '#7f7a70', name: 'Yard south of the courts, cars side by side', src: 'sat' },
  { p: [163, -594, 178, -601, 190, -613, 176, -627, 158, -612], color: '#8d8a83', name: 'Petrol station on Balmatta Road', src: 'B1 sat' },
];
