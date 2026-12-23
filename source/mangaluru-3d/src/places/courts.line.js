// Middle line of the south drive to the courts, alone in a small file: the street loads it to keep its trees off the drive, the court grounds to draw it. [e, n, h]
export const DRIVE = [[-287.6, -112, 17.2], [-279, -115, 17.7], [-270, -118.1, 18.4], [-255, -123.2, 19.9], [-239, -128.7, 21.5], [-230, -132, 22.4], [-215, -137, 23.8], [-206, -139.7, 24.6], [-191, -143, 25.2], [-180, -145.2, 25.2], [-172.8, -147.1, 25.2], [-160, -150.4, 25.2], [-150, -153, 25.2], [-141, -155.2, 25.2], [-134.6, -154, 25.2], [-131.6, -148, 25.2], [-131, -140, 25.2]]; // mouth m, rest a, heights between them v
const ROW = [[-219.8, -84.6], [-200.4, -92.8], [-184.8, -93.7], [-168.9, -99], [-150, -102], [-134, -101]]; // cars parked in the north yard, then the way over from the college
const reach = (L, e, n, r) => L.some((b, i) => { if (!i) return false; const a = L[i - 1], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y))); return Math.hypot(e - a[0] - x * t, n - a[1] - y * t) < r; });
/** Is a point within reach of the drive? */
export const onDrive = (e, n, r = 3.6) => e > -300 && e < -120 && n > -165 && n < -100 && reach(DRIVE, e, n, r);
/** Would a wild tree here stand on the parked cars or on the way beside them? */
export const onRow = (e, n) => e > -228 && e < -126 && n > -110 && n < -76 && reach(ROW, e, n, 6);
