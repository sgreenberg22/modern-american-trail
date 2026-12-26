// The road: scenery chunks that scroll past the van, plus weather.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Region, Season, Weather } from "../engine";
import { at, ball, box, build, cone, cyl, material, scatter, type Part } from "./geo";
import { parts, pine, tree } from "./models";
import { signTexture } from "./signs";
import type { SceneSpec } from "./spec";

export const CHUNK = 44;
const LEAF: Record<Season, string[]> = { spring: ["#7dbb5a", "#93c96a", "#e9a9bd"], summer: ["#4f9a46", "#5fab50", "#3f8a3f"], fall: ["#e07a2f", "#d9472c", "#f0a92c"], winter: ["#8a7a68", "#9a8b78", "#7a6b5a"] };
const GROUND: Record<Region, string> = { northwest: "#6f9d62", mountain: "#b9a873", plains: "#d5bf72", midwest: "#94b45f", south: "#7faa58", east: "#86b066" };

export function groundColor(region: Region, season: Season, weather: Weather) {
  if (weather === "snow") return "#eef4f7";
  return season === "winter" ? "#b7b294" : GROUND[region];
}

function scenery(region: Region, season: Season, rnd: () => number): (() => Part[])[] {
  const leaf = () => LEAF[season][Math.floor(rnd() * 3)];
  const size = () => 0.85 + rnd() * 0.7;
  const pines = () => pine(["#2f6b4c", "#3a7a55", "#28603f"][Math.floor(rnd() * 3)], size());
  const trees = () => tree(leaf(), size());
  const rock = () => [ball("#9a978e", 0, 0.2, 0, 0.5 + rnd() * 0.6, 0.7)];
  const fence = () => [...[0, 1, 2, 3].map(i => box("#a88a62", i * 1.1 - 1.6, 0, 0, 0.12, 0.7, 0.12)), box("#a88a62", 0, 0.45, 0, 3.6, 0.08, 0.06)];
  const bale = () => [cyl("#e3c36a", 0, 0.5, -0.4, 0.5, 0.8, 0.5, Math.PI / 2)];
  const bush = () => [ball("#6b8f4a", 0, 0.2, 0, 0.5, 0.8)];
  const turbine = () => [cyl("#f4f6f6", 0, 0, 0, 0.13, 5, 0.07), ...[0, 2.09, 4.19].map(a => box("#f4f6f6", Math.sin(a) * -0.05, 4.95, 0.14, 0.16, 1.7, 0.05, 0, a))];
  const cam = () => [cyl("#23282b", 0, 0, 0, 0.07, 2.6), box("#dfe5e6", 0.3, 2.4, 0, 0.6, 0.24, 0.24), ball("#c8372d", 0.62, 2.52, 0, 0.09)];
  const flag = () => [cyl("#c9d2d6", 0, 0, 0, 0.09, 5), box("#c8372d", 1.25, 3.4, 0, 2.4, 1.5, 0.05), box("#ffffff", 1.25, 3.7, 0.01, 2.4, 0.25, 0.06), box("#ffffff", 1.25, 4.3, 0.01, 2.4, 0.25, 0.06)];
  switch (region) {
    case "northwest": return [pines, pines, pines, pines, rock, bush, trees];
    case "mountain": return [pines, pines, rock, rock, bush, fence, cam, () => parts("elk")];
    case "plains": return [bale, bale, fence, bush, turbine, flag, () => parts("cow"), () => parts("corn"), () => parts("barn")];
    case "midwest": return [trees, trees, () => parts("corn"), () => parts("corn"), fence, () => parts("barn"), () => parts("cow"), flag];
    case "south": return [trees, trees, trees, () => parts("church"), flag, () => parts("statue"), bush, fence];
    case "east": return [trees, trees, trees, trees, () => parts("home"), fence, bush, rock];
  }
}

function chunkParts(region: Region, season: Season, weather: Weather, seed: number, density: number): Part[] {
  const rnd = scatter(seed);
  const props = scenery(region, season, rnd);
  const list: Part[] = [box(groundColor(region, season, weather), 0, -0.5, -8, CHUNK + 0.1, 0.5, 62), box(weather === "snow" ? "#8d979d" : "#565c61", 0, 0, 0, CHUNK + 0.1, 0.03, 6.4)];
  for (let i = 0; i < 11; i++) for (const z of [-1.05, 1.05]) list.push(box("#f4e9b8", -CHUNK / 2 + 2 + i * 4, 0.03, z, 1.7, 0.015, 0.14));
  for (const z of [-3, 3]) list.push(box("#f7f7f2", 0, 0.03, z, CHUNK, 0.015, 0.1));
  const pick = () => props[Math.floor(rnd() * props.length)]();
  for (let i = 0; i < 17 * density; i++) list.push(...at(pick(), (rnd() - 0.5) * CHUNK, 0, -6 - rnd() * 13, (rnd() - 0.5) * 0.9));
  for (let i = 0; i < 6 * density; i++) list.push(...at(rnd() < 0.5 ? [ball(weather === "snow" ? "#ffffff" : "#6b8f4a", 0, 0.12, 0, 0.35, 0.7)] : [ball("#9a978e", 0, 0.1, 0, 0.3, 0.6)], (rnd() - 0.5) * CHUNK, 0, 5 + rnd() * 3.5));
  // telephone poles along the shoulder
  for (let i = 0; i < 4; i++) list.push(...at([cyl("#7a5b3f", 0, 0, 0, 0.09, 3.6), box("#7a5b3f", 0, 3.1, 0, 0.1, 0.1, 1.3)], -CHUNK / 2 + 5 + i * 11, 0, -8.4));
  return list;
}

function backdropParts(region: Region, weather: Weather): Part[] {
  const list: Part[] = [];
  const cold = weather === "snow";
  for (let i = 0; i < 9; i++) {
    const x = -56 + i * 14 + (i % 3) * 3;
    if (region === "mountain" || region === "northwest") {
      const h = 9 + (i % 4) * 3;
      list.push(cone(region === "mountain" ? "#8595a0" : "#6f8d8a", x, -1, -33 - (i % 2) * 3, 9.5, h), cone("#ffffff", x, h * 0.62 - 1, -33 - (i % 2) * 3, 9.5 * 0.385, h * 0.385));
    } else if (region === "plains") list.push(ball(cold ? "#dfe8ee" : "#c7b36c", x, -4, -36, 11, 0.5, 1.3));
    else list.push(ball(cold ? "#dfe8ee" : ["#7fa66a", "#8fb277", "#739a62"][i % 3], x, -2.5, -34 - (i % 2) * 4, 10, 0.62, 1.2));
  }
  return list;
}

export const SKY: Record<Weather, string> = { clear: "#a9dcf2", rain: "#93a9b5", storm: "#6d7c88", heat: "#f6d79a", snow: "#d6e3ea", fog: "#cfd6d6" };

export function Road({ spec, dist, low }: { spec: SceneSpec; dist: React.MutableRefObject<number>; low: boolean }) {
  const { region, season, weather, seed, billboards } = spec;
  const geos = useMemo(() => [0, 1, 2].map(i => build(chunkParts(region, season, weather, seed + i * 977, low ? 0.6 : 1))), [region, season, weather, seed, low]);
  const back = useMemo(() => build(backdropParts(region, weather)), [region, weather]);
  useEffect(() => () => { geos.forEach(g => g.dispose()); }, [geos]);
  useEffect(() => () => back.dispose(), [back]);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const boards = useRef<(THREE.Mesh | null)[]>([]);
  const laps = useRef<number[]>([-1, -1, -1]);
  useEffect(() => { laps.current = [-1, -1, -1]; }, [billboards]);

  useFrame(() => {
    const span = CHUNK * 3;
    groups.current.forEach((g, i) => {
      if (!g) return;
      const raw = i * CHUNK - dist.current + CHUNK;
      const lap = Math.floor(-raw / span) + 1;
      g.position.x = ((raw % span) + span) % span - CHUNK;
      if (laps.current[i] !== lap) {
        laps.current[i] = lap;
        const m = boards.current[i]?.material as THREE.MeshBasicMaterial | undefined;
        if (m) { m.map = signTexture(billboards[(((lap * 3 + i + seed) % billboards.length) + billboards.length) % billboards.length], (lap + i) % 2 ? "#ffffff" : "#ffc72c", "#23282b", 2.1); m.needsUpdate = true; }
      }
    });
  });

  return (
    <>
      <mesh geometry={back} material={material} />
      {geos.map((g, i) => (
        <group key={i} ref={el => { groups.current[i] = el; }}>
          <mesh geometry={g} material={material} receiveShadow castShadow={!low} />
          <group position={[4 + i * 3, 0, -6.2]} rotation-y={0.12}>
            <mesh position={[-1.6, 1, 0]}><boxGeometry args={[0.16, 2, 0.16]} /><meshLambertMaterial color="#6b5a48" /></mesh>
            <mesh position={[1.6, 1, 0]}><boxGeometry args={[0.16, 2, 0.16]} /><meshLambertMaterial color="#6b5a48" /></mesh>
            <mesh position={[0, 3, -0.06]}><boxGeometry args={[5, 2.5, 0.1]} /><meshLambertMaterial color="#6b5a48" /></mesh>
            <mesh ref={el => { boards.current[i] = el; }} position={[0, 3, 0]}><planeGeometry args={[4.8, 2.28]} /><meshBasicMaterial toneMapped={false} /></mesh>
          </group>
        </group>
      ))}
    </>
  );
}

/** Rain, snow or a storm. One draw call; the pattern repeats vertically so it wraps without a seam. */
export function Precipitation({ weather, low, still }: { weather: Weather; low: boolean; still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const snow = weather === "snow";
  const H = 12;
  const geo = useMemo(() => {
    const rnd = scatter(42), n = low ? 90 : 220, pos: number[] = [];
    for (let i = 0; i < n; i++) {
      const x = (rnd() - 0.5) * 26, y = rnd() * H, z = (rnd() - 0.6) * 16;
      for (const dy of [0, H]) { pos.push(x, y + dy, z); if (!snow) pos.push(x - 0.1, y + dy - 0.55, z); }
    }
    return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  }, [snow, low]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => { if (ref.current && !still) { ref.current.position.y = -((clock.elapsedTime * (snow ? 1.6 : 15)) % H); if (snow) ref.current.position.x = Math.sin(clock.elapsedTime * 0.7) * 0.8; } });
  if (weather !== "rain" && weather !== "storm" && !snow) return null;
  return (
    <group ref={ref}>
      {snow ? <points geometry={geo}><pointsMaterial color="#ffffff" size={0.16} /></points> : <lineSegments geometry={geo}><lineBasicMaterial color="#dff0f7" transparent opacity={0.6} /></lineSegments>}
    </group>
  );
}
