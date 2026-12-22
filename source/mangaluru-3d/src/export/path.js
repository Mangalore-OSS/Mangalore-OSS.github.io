// The slow drift of the camera on the homepage card. The exporter uses it to find what can be seen; the numbers travel in the GLB file, and the card works out the same way from them.
// Metres: e east, n north, h height. t runs 0..1 round the loop; mx, my = the pointer, -1..1. The lamp post with the board (e -314.8, n -440.9) stays behind the eye.
export const PATH = { seconds: 56, eye: [-312.6, -446.6, 8.1], drift: [3, 3, 1.4], phase: 0.7, lean: [1.1, 0.6], at: [-326.4, -505, 1.6], follow: 1.1, turn: [-0.9, 0.5], tall: [2.2, -6.2, 9], fov: 53 };
export function shot(t, mx = 0, my = 0, aspect = 1.4, P = PATH) {
  const a = t * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), tall = aspect < 0.9 ? 1 : 0;
  return { eye: [P.eye[0] + P.drift[0] * c + P.lean[0] * mx, P.eye[2] + P.drift[2] * Math.cos(a + P.phase) - P.lean[1] * my, -(P.eye[1] + P.drift[1] * s)],
    at: [P.at[0] + P.follow * c + P.turn[0] * mx + P.tall[0] * tall, P.at[2] + P.turn[1] * my + P.tall[1] * tall, -P.at[1]], fov: P.fov + P.tall[2] * tall };
}
