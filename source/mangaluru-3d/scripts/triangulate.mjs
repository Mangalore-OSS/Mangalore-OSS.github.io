// Turns points read off Street View pictures into metres in this project's own coordinates.
// The camera stands about 2.1 m above the road: checked 2026-12-22 on five parked vehicles of known size (Court Road, KRR Road). Before that day 2.5 was used,
// so distances read off the ground in one picture came out 19% too long; places found from two pictures were right, their heights 0.4 m too high.
// A view is a picture taken at a known spot, heading and pitch, usually 90 degrees tall. ray(view, x, y) is where a pixel points.
const LAT0 = 12.87586, LON0 = 74.8450592, D = Math.PI / 180;
export const spot = (lat, lon) => [(lon - LON0) * 108530, (lat - LAT0) * 110620];
export const view = (at, heading, pitch = 12, fov = 90, W = 1240, H = 886) => ({ at, heading, pitch, W, H, f: H / 2 / Math.tan(fov / 2 * D) }); // fov = height of the picture in degrees
export function ray(v, x, y) { const dx = (x - v.W / 2) / v.f, dy = (v.H / 2 - y) / v.f, p = v.pitch * D, fw = Math.cos(p) - dy * Math.sin(p), up = Math.sin(p) + dy * Math.cos(p), a = v.heading * D + Math.atan2(dx, fw); return { a, t: up / Math.hypot(dx, fw) }; }
/** The same thing seen from two spots: [e, n, height above the road by each view]. */
export function both(v, p, w, q, eye = 2.1) { const a = ray(v, ...p), b = ray(w, ...q), [e1, n1] = v.at, [e2, n2] = w.at, s1 = Math.sin(a.a), c1 = Math.cos(a.a), s2 = Math.sin(b.a), c2 = Math.cos(b.a), det = s2 * c1 - s1 * c2, r = ((e2 - e1) * -c2 + (n2 - n1) * s2) / det; const e = e1 + s1 * r, n = n1 + c1 * r, d2 = Math.hypot(e - e2, n - n2); return { e: +e.toFixed(1), n: +n.toFixed(1), h: [+(eye + a.t * r).toFixed(1), +(eye + b.t * d2).toFixed(1)], r: +r.toFixed(1), angle: +((b.a - a.a) / D).toFixed(0) }; }
/** A point on the ground, h metres above the road at the camera. */
export function ground(v, x, y, h = 0, eye = 2.1) { const a = ray(v, x, y), r = (h - eye) / a.t; return [+(v.at[0] + Math.sin(a.a) * r).toFixed(1), +(v.at[1] + Math.cos(a.a) * r).toFixed(1), +r.toFixed(1)]; }
/** A point known to lie on the upright plane through a and b: where along it (metres from a) and how high. */
export function onWall(v, x, y, a, b, eye = 2.1) { const q = ray(v, x, y), s = Math.sin(q.a), c = Math.cos(q.a), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ue = (b[0] - a[0]) / L, un = (b[1] - a[1]) / L, de = a[0] - v.at[0], dn = a[1] - v.at[1], det = s * -un + ue * c, r = (de * -un + ue * dn) / det, u = (s * dn - c * de) / det; return [+u.toFixed(1), +(eye + q.t * r).toFixed(1), +r.toFixed(1)]; }
