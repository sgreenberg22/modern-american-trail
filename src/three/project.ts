// Albers equal-area conic for the lower 48, scaled so the country is about 40 units wide.
// Shared by the map builder script and the map scene, so stops land in the right place.
const rad = Math.PI / 180;
const p1 = 29.5 * rad, p2 = 45.5 * rad, p0 = 38 * rad, l0 = -96 * rad;
const n = (Math.sin(p1) + Math.sin(p2)) / 2;
const c = Math.cos(p1) ** 2 + 2 * n * Math.sin(p1);
const r0 = Math.sqrt(c - 2 * n * Math.sin(p0)) / n;
const SCALE = 54;

/** Returns [x, z]: x grows east, z grows south. */
export function project(lon: number, lat: number): [number, number] {
  const r = Math.sqrt(c - 2 * n * Math.sin(lat * rad)) / n;
  const t = n * (lon * rad - l0);
  return [r * Math.sin(t) * SCALE, -(r0 - r * Math.cos(t)) * SCALE];
}
