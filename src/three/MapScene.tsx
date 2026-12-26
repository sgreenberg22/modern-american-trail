// A tilted tabletop map of the lower 48 with the route, stops and a little van.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { GameState } from "../engine";
import { box, build, cone, cyl, ball, material, type Part } from "./geo";
import { cached, vanBody } from "./models";
import { project } from "./project";
import states from "./usmap.json";

const SAFE = new Set(["Oregon", "Washington", "Minnesota", "Illinois", "Maryland", "Vermont"]);
const HOSTILE = new Set(["Idaho", "Montana", "North Dakota", "Indiana", "Kentucky", "West Virginia", "Virginia"]);

function countryGeometry(): THREE.BufferGeometry {
  const pos: number[] = [], col: number[] = [];
  const c = new THREE.Color();
  (states as { n: string; p: number[][] }[]).forEach((st, si) => {
    const h = SAFE.has(st.n) ? 0.62 : HOSTILE.has(st.n) ? 0.42 : 0.3 + (si % 3) * 0.05;
    c.set(st.n === "Vermont" ? "#3fae5a" : SAFE.has(st.n) ? "#7cc08a" : HOSTILE.has(st.n) ? "#d98a72" : ["#d9cfae", "#cfc4a0", "#e0d8bd"][si % 3]);
    const side = c.clone().multiplyScalar(0.62);
    for (const flat of st.p) {
      let pts = Array.from({ length: flat.length / 2 }, (_, i) => new THREE.Vector2(flat[i * 2], flat[i * 2 + 1]));
      if (THREE.ShapeUtils.area(pts) < 0) pts = pts.reverse();
      for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(pts, [])) for (const i of [a, d, b]) { pos.push(pts[i].x, h, pts[i].y); col.push(c.r, c.g, c.b); }
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        for (const [v, y] of [[p, 0], [p, h], [q, h], [p, 0], [q, h], [q, 0]] as [THREE.Vector2, number][]) { pos.push(v.x, y, v.y); col.push(side.r, side.g, side.b); }
      });
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

const mapMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
let country: THREE.BufferGeometry | null = null;

export function vanOnMap(state: GameState): [number, number] {
  const a = project(state.stops[state.stopIndex].lon, state.stops[state.stopIndex].lat);
  const next = state.stops[state.stopIndex + 1], leg = state.legs[state.stopIndex];
  if (!next || !leg) return a;
  const b = project(next.lon, next.lat), f = state.milesIntoLeg / leg.miles;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

export function MapScene({ state, still }: { state: GameState; still: boolean }) {
  country ??= countryGeometry();
  const here = vanOnMap(state);
  const next = state.stops[state.stopIndex + 1];
  const heading = next ? (() => { const [x, z] = project(next.lon, next.lat); return Math.atan2(-(z - here[1]), x - here[0]); })() : 0;
  const route = useMemo(() => {
    const list: Part[] = [];
    const seg = (a: [number, number], b: [number, number], c: string, w: number) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len > 0.01) list.push(box(c, (a[0] + b[0]) / 2, 0.64, (a[1] + b[1]) / 2, len, 0.12, w, -Math.atan2(b[1] - a[1], b[0] - a[0])));
    };
    const pts = state.stops.map(s => project(s.lon, s.lat));
    pts.forEach((p, i) => {
      if (i && i <= state.stopIndex) seg(pts[i - 1], p, "#ffc72c", 0.26);
      if (i > state.stopIndex) seg(i - 1 === state.stopIndex ? here : pts[i - 1], p, "#4a5358", 0.13);
      const s = state.stops[i];
      if (s.kind === "waypoint") list.push(cyl("#4a5358", p[0], 0.62, p[1], 0.17, 0.18));
      else if (s.kind === "hostile") list.push(cone("#c8372d", p[0], 0.62, p[1], 0.36, 0.95));
      else list.push(cyl("#0b6b4f", p[0], 0.62, p[1], 0.09, 0.9), ball("#19a06f", p[0], 1.65, p[1], s.kind === "goal" ? 0.46 : 0.34));
    });
    seg(pts[state.stopIndex], here, "#ffc72c", 0.26);
    return build(list);
  }, [state.stopIndex, here[0], here[1]]);
  useEffect(() => () => route.dispose(), [route]);
  const van = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (van.current && !still) van.current.position.y = 0.72 + Math.abs(Math.sin(clock.elapsedTime * 3)) * 0.16; });
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[160, 120]} /><meshLambertMaterial color="#5aa7cc" /></mesh>
      <mesh geometry={country} material={mapMaterial} receiveShadow />
      <mesh geometry={route} material={material} castShadow />
      <group ref={van} position={[here[0], 0.72, here[1]]} rotation-y={heading} scale={0.42}><mesh geometry={cached("van", () => vanBody)} material={material} castShadow /></group>
    </>
  );
}
