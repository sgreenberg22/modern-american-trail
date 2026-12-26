import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { glass, material } from "./geo";
import {
  cached, cargoBox, PARTY_LOOK, person, vanBody, vanBullbar, vanComms, vanDamage, vanGlass, vanPantry, vanRack, vanWheel
} from "./models";
import type { SceneSpec } from "./spec";

const SEATS: [number, number, number][] = [[1.1, 1.02, 0.45], [-0.05, 1.02, 0.45], [-1.4, 1.02, 0.45]];
const WHEELS: [number, number][] = [[-1.35, 0.86], [1.35, 0.86], [-1.35, -0.86], [1.35, -0.86]];
const DEFAULT_LOOK = { shirt: "#6c8a4f", pants: "#4c5a68", skin: "#e4b48a", hair: "#54331f" };
export const lookOf = (id: string) => PARTY_LOOK[id] ?? DEFAULT_LOOK;

/** The van. `speed` is read every frame, in world units per second. */
export function Van({ spec, speed, inside, still }: { spec: SceneSpec; speed: React.MutableRefObject<number>; inside: boolean; still: boolean }) {
  const body = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Mesh | null)[]>([]);
  const smoke = useRef<THREE.Group>(null);
  const heads = useRef<(THREE.Group | null)[]>([]);
  const extras = useMemo(() => {
    const up = spec.van.upgrades;
    const list = [...(up.includes("rack") || spec.van.cargo > 0 ? vanRack : []), ...(up.includes("comms") ? vanComms : []), ...(up.includes("vehicle") ? vanBullbar : []), ...(up.includes("pantry") ? vanPantry : [])];
    for (let i = 0; i < spec.van.cargo; i++) list.push(...cargoBox(i));
    if (spec.van.condition < 60) list.push(...vanDamage);
    return { key: `van-x-${up.join()}-${spec.van.cargo}-${spec.van.condition < 60}`, list };
  }, [spec.van.upgrades, spec.van.cargo, spec.van.condition < 60]);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime, v = speed.current;
    for (const w of wheels.current) if (w) w.rotation.z -= (v / 0.4) * Math.min(dt, 0.05);
    if (still) return;
    const shake = Math.min(1, v / 14);
    if (body.current) {
      body.current.position.y = Math.abs(Math.sin(t * 9)) * 0.05 * shake;
      body.current.rotation.z = Math.sin(t * 5.3) * 0.012 * shake + (spec.van.condition < 30 ? -0.035 : 0);
    }
    heads.current.forEach((h, i) => { if (h) { h.position.y = SEATS[i][1] + Math.sin(t * (7 + i) + i * 2) * 0.03 * (shake + 0.15); h.rotation.y = Math.PI / 2 + Math.sin(t * 0.7 + i * 2.1) * 0.5; } });
    if (smoke.current) smoke.current.children.forEach((c, i) => {
      const k = (t * 0.5 + i / 4) % 1;
      c.position.set(1.9 - k * (1.5 + v * 0.12), 1.4 + k * 1.8, Math.sin(i * 9) * 0.3);
      c.scale.setScalar(0.15 + k * 0.5);
    });
  });

  return (
    <group>
      <group ref={body}>
        <mesh geometry={cached("van", () => vanBody)} material={material} castShadow />
        <mesh geometry={cached("van-glass", () => vanGlass)} material={glass} />
        {extras.list.length > 0 && <mesh key={extras.key} geometry={cached(extras.key, () => extras.list)} material={material} castShadow />}
        {inside && spec.party.map((m, i) => m.alive && (
          <group key={m.id} ref={el => { heads.current[i] = el; }} position={SEATS[i]} rotation-y={Math.PI / 2} scale={0.86}>
            <mesh geometry={cached(`bust-${m.id}`, () => person(lookOf(m.id), true))} material={material} rotation-x={m.low ? 0.35 : 0} />
          </group>
        ))}
        {spec.van.condition < 30 && <group ref={smoke}>{[0, 1, 2, 3].map(i => <mesh key={i}><icosahedronGeometry args={[1, 0]} /><meshLambertMaterial color="#6b7074" transparent opacity={0.75} /></mesh>)}</group>}
      </group>
      {WHEELS.map(([x, z], i) => <mesh key={i} ref={el => { wheels.current[i] = el; }} position={[x, 0.4, z]} geometry={cached("van-wheel", () => vanWheel)} material={material} castShadow />)}
    </group>
  );
}
