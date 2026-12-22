// Where each drawing sits on the shared sheet, in pixels at full size (2048 x 1132): x, y (from the top), w, h.
const PX = {
  hair: [1540, 568, 250, 276], plait: [1792, 568, 80, 276], skin: [1330, 568, 206, 276],
  // whole-body cloth drawings: u runs round the body from the middle of the back, v from hem to collar
  shirt: [4, 2, 336, 280], shirtcheck: [344, 2, 336, 280], shirtstripe: [684, 2, 336, 280], tee: [1024, 2, 336, 280], kurti: [1364, 2, 336, 280], kurtiprint: [1704, 2, 336, 280],
  trouser: [4, 286, 200, 276], jeans: [208, 286, 200, 276], sleeve: [412, 286, 150, 276], sleevecheck: [566, 286, 150, 276], sleevestripe: [720, 286, 150, 276], sleeveprint: [874, 286, 150, 276], saree: [1028, 286, 250, 276], sareeprint: [1282, 286, 250, 276], mundu: [1536, 286, 250, 276], lungi: [1790, 286, 250, 276],
  // saris: a pallu lies along v (0 = its loose end) and across u; 'work' is the embroidered blouse
  sareecheck: [4, 852, 250, 276], sareework: [258, 852, 250, 276], pallu: [512, 852, 200, 276], palluprint: [716, 852, 200, 276], pallucheck: [920, 852, 200, 276], palluwork: [1124, 852, 200, 276], work: [1328, 852, 250, 276],
  plain: [4, 568, 200, 276], weave: [208, 568, 200, 276], shoe: [412, 568, 200, 276], bag: [616, 568, 250, 276], umbrella: [870, 568, 250, 276], tie: [1124, 568, 100, 276], blank: [1228, 568, 98, 276],
};
export const PIXELS = PX, SHEET = [2048, 1132];
const pad = 2.5;
/** name -> [u, v, width, height] with v measured from the bottom, a little inside the drawing. */
export const CELL = Object.fromEntries(Object.entries(PX).map(([k, [x, y, w, h]]) => [k, [(x + pad) / SHEET[0], 1 - (y + h - pad) / SHEET[1], (w - 2 * pad) / SHEET[0], (h - 2 * pad) / SHEET[1]]]));
