// Regenerates src/three/usmap.json from the us-atlas package (US Census Bureau
// boundaries, public domain): lower 48, projected, simplified, tiny islands dropped.
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { project } from "../src/three/project";

const topo = JSON.parse(readFileSync("node_modules/us-atlas/states-10m.json", "utf8"));
const fc = feature(topo, topo.objects.states) as unknown as { features: { properties: { name: string }; geometry: { type: string; coordinates: number[][][] | number[][][][] } }[] };
const SKIP = new Set(["Alaska", "Hawaii", "Puerto Rico", "Guam", "American Samoa", "United States Virgin Islands", "Commonwealth of the Northern Mariana Islands"]);

function area(r: number[][]) { let a = 0; for (let i = 0; i < r.length; i++) { const [x, y] = r[i], [u, v] = r[(i + 1) % r.length]; a += x * v - u * y; } return Math.abs(a / 2); }
/** Snap to a grid shared by neighbors, then drop repeats and straight-line points, so borders still meet. */
function simplify(ring: number[][]): number[][] {
  const g = 0.16;
  const pts = ring.map(([lon, lat]) => project(lon, lat)).map(([x, z]) => [Math.round(x / g) * g, Math.round(z / g) * g]);
  const out: number[][] = [];
  for (const p of pts) if (!out.length || p[0] !== out.at(-1)![0] || p[1] !== out.at(-1)![1]) out.push(p);
  if (out.length > 1 && out[0][0] === out.at(-1)![0] && out[0][1] === out.at(-1)![1]) out.pop();
  return out.filter((p, i) => {
    const a = out[(i + out.length - 1) % out.length], b = out[(i + 1) % out.length];
    return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-6;
  }).map(p => p.map(v => Math.round(v * 100) / 100));
}
const states = fc.features.filter(f => !SKIP.has(f.properties.name)).map(f => {
  const polys = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as number[][][][];
  return { n: f.properties.name, p: polys.map(p => simplify(p[0])).filter(r => r.length > 3 && area(r) > 0.12).map(r => r.flat()) };
});
writeFileSync("src/three/usmap.json", JSON.stringify(states));
console.log(`${states.length} states, ${(JSON.stringify(states).length / 1024).toFixed(0)} KB`);
