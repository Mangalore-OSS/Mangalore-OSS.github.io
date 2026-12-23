// The one place that turns longitude and latitude into metres of the scene and back.
// Metres: x to the east, y to the north, from the junction of Court Road and KRR Road. Good to a few centimetres anywhere in the city.
export const ZERO = { lon: 74.8450592, lat: 12.87586, perLon: 108530, perLat: 110620 };
/** (lon, lat) in degrees (WGS84) -> [east, north] in metres. */
export const toMetres = (lon, lat) => [+((lon - ZERO.lon) * ZERO.perLon).toFixed(3), +((lat - ZERO.lat) * ZERO.perLat).toFixed(3)];
/** (east, north) in metres -> [lon, lat], 7 places after the point (about 1 cm). */
export const toLonLat = (e, n) => [+(ZERO.lon + e / ZERO.perLon).toFixed(7), +(ZERO.lat + n / ZERO.perLat).toFixed(7)];
