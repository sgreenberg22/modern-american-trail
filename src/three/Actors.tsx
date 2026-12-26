import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { material } from "./geo";
import { cached, geometry, person, type ModelName } from "./models";
import { live } from "./store";
import type { SceneSpec } from "./spec";
import { lookOf } from "./Van";

const FLOATS = new Set<ModelName>(["drone", "balloon", "inflatable", "cloud", "tornado"]);
/** Vehicles and animals face +x as built; turn them toward the van. */
const SIDEWAYS = new Set<ModelName>(["coalTruck", "pickup", "sedan", "copcar", "semi", "bookmobile", "tank", "tractor", "bus", "beagle", "dog", "cow", "goat", "coyote", "bison", "elk", "emu", "raccoon"]);
const BIG = new Set<ModelName>(["semi", "bus", "diner", "store", "motel", "library", "jail", "tank", "coalTruck", "bookmobile", "clinic", "garage", "barn", "church", "stage", "tent", "slide", "inflatable", "water", "protest", "crowd"]);

function Actor({ name, pos, rot, delay, still }: { name: ModelName; pos: [number, number, number]; rot: number; delay: number; still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const born = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    if (still) { g.scale.setScalar(1); return; }
    born.current ??= clock.elapsedTime + delay;
    const t = Math.max(0, clock.elapsedTime - born.current);
    // Pop up with a little overshoot, then idle.
    const k = Math.min(1, t / 0.45);
    g.scale.setScalar(Math.max(0.001, k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2));
    if (FLOATS.has(name)) { g.position.y = pos[1] + Math.sin(t * 1.8 + delay * 9) * 0.14; g.rotation.y = rot + Math.sin(t * 0.8) * 0.2; }
    else if (name === "beagle") { g.position.x = pos[0] + 1.6 - live.beagle * 3.2; g.position.y = Math.abs(Math.sin(t * 7)) * 0.08; }
    else if (!BIG.has(name)) g.rotation.z = Math.sin(t * 2.2 + delay * 11) * 0.025;
  });
  return <group ref={ref} position={pos} rotation-y={rot} scale={0.001}><mesh geometry={geometry(name)} material={material} castShadow receiveShadow /></group>;
}

/** Event actors, small ones up front and big ones behind. */
export function Cast({ spec, origin, still }: { spec: SceneSpec; origin: [number, number, number]; still: boolean }) {
  const big = spec.cast.filter(n => BIG.has(n) || n === "booth" || n === "home" || n === "gas" || n === "statue");
  const small = spec.cast.filter(n => !big.includes(n));
  const place = (n: ModelName): [number, number, number] => {
    if (big.includes(n)) { const i = big.indexOf(n); return n === "booth" ? [origin[0] + 1.5, 0, origin[2] - 0.7] : [origin[0] + 1.6 + i * 0.6, 0, origin[2] - 2.6 - i * 2.2]; }
    const i = small.indexOf(n);
    return [origin[0] + 0.2 + i * 1.75, 0, origin[2] + 0.7 + (i % 2) * 0.45];
  };
  return <>{spec.cast.map((n, i) => <Actor key={`${n}-${i}`} name={n} pos={place(n)} rot={SIDEWAYS.has(n) ? Math.PI + 0.45 : BIG.has(n) ? -0.12 : -0.35} delay={0.1 + i * 0.14} still={still} />)}</>;
}

/** The party on foot. They hop when it goes well and slump when it doesn't. */
export function PartyOnFoot({ spec, origin, still }: { spec: SceneSpec; origin: [number, number, number]; still: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const good = spec.mood === "good" && !still, bad = spec.mood === "bad";
      g.position.y = good ? Math.abs(Math.sin(t * 6 + i * 1.1)) * 0.38 : 0;
      g.rotation.x = bad ? 0.22 : 0;
      g.rotation.z = still ? 0 : Math.sin(t * 1.9 + i * 2) * 0.03;
    });
  });
  return <>{spec.party.map((m, i) => m.alive && (
    <group key={m.id} ref={el => { refs.current[i] = el; }} position={[origin[0] + i * 0.95, 0, origin[2] + (i % 2) * 0.35]} rotation-y={0.45}>
      <mesh geometry={cached(`person-${m.id}`, () => person(lookOf(m.id)))} material={material} castShadow />
    </group>
  ))}</>;
}
