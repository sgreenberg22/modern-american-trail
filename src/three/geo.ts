// Tiny model kit. A model is a list of colored primitives merged into one
// geometry with vertex colors, so each model costs a single draw call.
import * as THREE from "three";

export type Part = { k: "box" | "cyl" | "ball" | "roof"; c: string; p: [number, number, number]; s: [number, number, number]; r?: [number, number, number]; t?: number };

/** Box, cylinder, cone and roof are anchored at the bottom center; balls at the center. */
export const box = (c: string, x: number, y: number, z: number, w: number, h: number, d: number, ry = 0, rz = 0, rx = 0): Part => ({ k: "box", c, p: [x, y, z], s: [w, h, d], r: [rx, ry, rz] });
export const cyl = (c: string, x: number, y: number, z: number, r: number, h: number, top = r, rx = 0, ry = 0, rz = 0): Part => ({ k: "cyl", c, p: [x, y, z], s: [r, h, r], r: [rx, ry, rz], t: top / r });
export const cone = (c: string, x: number, y: number, z: number, r: number, h: number): Part => cyl(c, x, y, z, r, h, 0.001);
export const ball = (c: string, x: number, y: number, z: number, r: number, sy = 1, sx = 1, sz = 1): Part => ({ k: "ball", c, p: [x, y, z], s: [r * sx, r * sy, r * sz] });
/** Gable roof with its ridge along x. */
export const roof = (c: string, x: number, y: number, z: number, w: number, h: number, d: number, ry = 0): Part => ({ k: "roof", c, p: [x, y, z], s: [w, h, d], r: [0, ry, 0] });

/** Moves, turns and scales a whole list of parts. */
export function at(parts: Part[], x: number, y: number, z: number, ry = 0, s = 1): Part[] {
  const cos = Math.cos(ry), sin = Math.sin(ry);
  return parts.map(q => {
    const [px, py, pz] = q.p;
    const [rx, qy, rz] = q.r ?? [0, 0, 0];
    return { ...q, p: [x + (px * cos + pz * sin) * s, y + py * s, z + (-px * sin + pz * cos) * s], s: [q.s[0] * s, q.s[1] * s, q.s[2] * s], r: [rx, qy + ry, rz] };
  });
}

const flat = (g: THREE.BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; return n.getAttribute("position").array as Float32Array; };
const UNIT_BOX = flat(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
const UNIT_BALL = flat(new THREE.IcosahedronGeometry(1, 1));
const UNIT_ROOF = new Float32Array([
  -.5,0,.5, .5,0,.5, .5,1,0, -.5,0,.5, .5,1,0, -.5,1,0,
  .5,0,-.5, -.5,0,-.5, -.5,1,0, .5,0,-.5, -.5,1,0, .5,1,0,
  -.5,0,-.5, -.5,0,.5, -.5,1,0, .5,0,.5, .5,0,-.5, .5,1,0
]);
const cylCache = new Map<number, Float32Array>();
function unitCyl(top: number) {
  let g = cylCache.get(top);
  if (!g) cylCache.set(top, (g = flat(new THREE.CylinderGeometry(top, 1, 1, 9).translate(0, 0.5, 0))));
  return g;
}

const color = new THREE.Color(), mat = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();

export function build(parts: Part[]): THREE.BufferGeometry {
  const srcs = parts.map(p => (p.k === "box" ? UNIT_BOX : p.k === "ball" ? UNIT_BALL : p.k === "roof" ? UNIT_ROOF : unitCyl(p.t ?? 1)));
  const total = srcs.reduce((a, s) => a + s.length, 0);
  const pos = new Float32Array(total), col = new Float32Array(total);
  let o = 0;
  parts.forEach((p, i) => {
    e.set(...(p.r ?? [0, 0, 0]), "YXZ");
    mat.compose(v.set(...p.p), q.setFromEuler(e), new THREE.Vector3(...p.s));
    color.set(p.c);
    const src = srcs[i];
    for (let j = 0; j < src.length; j += 3) {
      v.set(src[j], src[j + 1], src[j + 2]).applyMatrix4(mat);
      pos[o] = v.x; pos[o + 1] = v.y; pos[o + 2] = v.z;
      col[o] = color.r; col[o + 1] = color.g; col[o + 2] = color.b;
      o += 3;
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals(); // non-indexed, so this is flat shading
  return g;
}

export const material = new THREE.MeshLambertMaterial({ vertexColors: true });
export const glass = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.28 });

/** Small deterministic PRNG for scattering scenery. */
export function scatter(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
