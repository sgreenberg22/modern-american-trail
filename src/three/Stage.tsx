// The 3D canvas behind the whole game. Loaded lazily; the game runs without it.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { GameState, Hazard } from "../engine";
import { Cast, PartyOnFoot } from "./Actors";
import { DIORAMAS, type SpotId } from "./dioramas";
import { cyl, material, scatter } from "./geo";
import { MapScene, vanOnMap } from "./MapScene";
import { cached, geometry, type ModelName } from "./models";
import { signTexture } from "./signs";
import type { SceneSpec } from "./spec";
import { labelEls, live } from "./store";
import { Van } from "./Van";
import { Precipitation, Road, SKY } from "./World";

export interface DodgeRun { hazard: Hazard; skilled: boolean; seed: number; onHit: (hits: number) => void; onTime: (left: number) => void; onDone: (score: number) => void }
export interface Crate { id: number; prize: string | null; open: boolean; rattle: boolean }
export interface ScavengeRun { crates: Crate[]; onTap: (id: number) => void }

export interface StageProps {
  spec: SceneSpec;
  state: GameState;
  driving: boolean;
  quality: "high" | "low";
  still: boolean;
  dodge: DodgeRun | null;
  scavenge: ScavengeRun | null;
  onReady: () => void;
}

const DODGE_SECONDS = 20;
type View = { focus: [number, number, number]; dir: [number, number, number]; w: number; h: number; spin: boolean };

function viewFor(p: StageProps, wide: boolean): View {
  if (p.dodge) return { focus: [5, 0.6, 0], dir: [-1, 0.62, 0], w: 8, h: 8, spin: false };
  if (p.scavenge) return { focus: [0, 0.5, 0], dir: [0, 1.25, 1], w: 7.6, h: 7.4, spin: false };
  if (p.spec.kind === "map") {
    const [x, z] = vanOnMap(p.state);
    return wide ? { focus: [0, 0, 0], dir: [0, 1.15, 1], w: 52, h: 30, spin: true } : { focus: [Math.max(-13, Math.min(13, x + 6)), 0, Math.max(0, Math.min(4, z + 9))], dir: [0, 1.3, 1], w: 27, h: 24, spin: true };
  }
  if (p.spec.kind === "stop") return { focus: p.spec.cast.length ? [0.4, 0.9, 1.4] : [0, 1.3, -1], dir: [0, 0.62, 1], w: p.spec.cast.length ? 11.5 : 13.6, h: 8.6, spin: true };
  if (p.spec.cast.length) return { focus: [2.7, 1.25, 0.4], dir: [-0.16, 0.36, 1], w: 11.2, h: 6.2, spin: true };
  return { focus: [0.9, 1.3, 0], dir: [-0.42, 0.34, 1], w: 8.4, h: 5.6, spin: true };
}

/** Frames the subject inside the part of the screen the UI leaves free. */
function Rig(props: StageProps) {
  const { camera, size, scene } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const cur = useRef<{ focus: THREE.Vector3; pos: THREE.Vector3; ox: number; oy: number } | null>(null);
  const shot = `${props.spec.kind}|${props.spec.stopId}|${!!props.dodge}|${!!props.scavenge}`;
  const lastShot = useRef(shot);
  const tmp = useMemo(() => ({ dir: new THREE.Vector3(), focus: new THREE.Vector3(), pos: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) }), []);

  useFrame(({ clock }, dt) => {
    const v = viewFor(props, size.width > 900);
    const vw = Math.max(120, size.width - live.insetLeft), vh = Math.max(120, size.height - live.insetBottom - live.insetTop);
    const k = 2 * Math.tan((cam.fov * Math.PI) / 360);
    const d = Math.max((v.w * size.height) / (vw * k), (v.h * size.height) / (vh * k));
    tmp.dir.set(...v.dir).normalize();
    const sway = props.still || props.dodge || props.scavenge ? 0 : Math.sin(clock.elapsedTime * 0.25) * (props.spec.kind === "stop" ? 0.12 : 0.04);
    if (v.spin) tmp.dir.applyAxisAngle(tmp.up, live.spin + sway);
    tmp.focus.set(...v.focus);
    tmp.pos.copy(tmp.focus).addScaledVector(tmp.dir, d);
    const ox = size.width / 2 - (live.insetLeft + vw / 2), oy = size.height / 2 - (live.insetTop + vh / 2);
    const c = cur.current;
    // Cut between places; glide within one.
    if (!c || lastShot.current !== shot || props.still) cur.current = { focus: tmp.focus.clone(), pos: tmp.pos.clone(), ox, oy };
    else { const a = 1 - Math.exp(-dt * 5); c.focus.lerp(tmp.focus, a); c.pos.lerp(tmp.pos, a); c.ox += (ox - c.ox) * a; c.oy += (oy - c.oy) * a; }
    lastShot.current = shot;
    // Haze starts behind the subject, however far back a tall phone pushes the camera.
    const fog = scene.fog as THREE.Fog | null;
    if (fog) { const foggy = props.spec.weather === "fog" && props.spec.kind === "road"; fog.near = props.spec.kind === "map" ? 900 : d + (foggy ? 2 : 24); fog.far = props.spec.kind === "map" ? 1000 : d + (foggy ? 24 : 85); }
    const n = cur.current!;
    cam.position.copy(n.pos);
    cam.lookAt(n.focus);
    cam.setViewOffset(size.width, size.height, n.ox, n.oy, size.width, size.height);
  });
  return null;
}

function Lights({ spec, low }: { spec: SceneSpec; low: boolean }) {
  const { scene } = useThree();
  const sky = spec.kind === "map" ? "#bfe3f0" : SKY[spec.weather];
  useEffect(() => {
    scene.background = new THREE.Color(sky);
    scene.fog = new THREE.Fog(sky, 60, 140);
  }, [scene, sky, spec.kind, spec.weather]);
  const dim = spec.kind === "map" ? 1 : spec.weather === "storm" ? 0.62 : spec.weather === "rain" || spec.weather === "fog" ? 0.8 : 1;
  const s = spec.kind === "map" ? 34 : 13;
  return (
    <>
      <hemisphereLight args={["#ffffff", "#b8a98a", 1.75 * dim]} />
      <directionalLight key={spec.kind} position={[-9, 17, 11]} intensity={2.5 * dim} color={spec.weather === "heat" ? "#ffdf9e" : "#fff4e0"} castShadow={!low}
        shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-camera-left={-s} shadow-camera-right={s} shadow-camera-top={s} shadow-camera-bottom={-s} shadow-camera-near={1} shadow-camera-far={70} />
    </>
  );
}

function RoadScene(p: StageProps) {
  const speed = useRef(0);
  const dist = useRef(0);
  const van = useRef<THREE.Group>(null);
  const low = p.quality === "low";
  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05);
    const target = p.dodge ? 19 : p.driving ? 30 : p.spec.cast.length || p.still ? 0 : 3.2;
    speed.current += (target - speed.current) * (1 - Math.exp(-step * 3.5));
    dist.current += speed.current * step;
    if (van.current) {
      const z = p.dodge ? live.steer * 2.15 : 0;
      const dz = z - van.current.position.z;
      van.current.position.z += dz * (1 - Math.exp(-step * 9));
      van.current.rotation.y = p.dodge ? -dz * 0.16 : 0;
    }
  });
  const away = p.spec.mood !== null || p.spec.cast.length > 0;
  return (
    <>
      <Road spec={p.spec} dist={dist} low={low} />
      <Precipitation weather={p.spec.weather} low={low} still={p.still} />
      <group ref={van} position={[0, 0, 0]}><Van spec={p.spec} speed={speed} inside={!away} still={p.still} /></group>
      {away && !p.dodge && <PartyOnFoot spec={p.spec} origin={[0.5, 0, 2]} still={p.still} />}
      {!p.dodge && <Cast key={p.spec.castKey} spec={p.spec} origin={[3.9, 0, 1.3]} still={p.still} />}
      {p.dodge && <Dodge run={p.dodge} speed={speed} van={van} />}
    </>
  );
}

const OBSTACLE: Record<Hazard["props"][number], ModelName> = { coal: "coalTruck", pothole: "pothole", drone: "drone", cow: "cow", cone: "cone1", tumbleweed: "tumbleweed" };

function Dodge({ run, speed, van }: { run: DodgeRun; speed: React.MutableRefObject<number>; van: React.RefObject<THREE.Group> }) {
  const group = useRef<THREE.Group>(null);
  const s = useRef({ t: 0, travelled: 0, hits: 0, done: false, last: -1, flash: 0 });
  const things = useMemo(() => {
    const rnd = scatter(run.seed);
    const gap = run.skilled ? 19 : 15.5;
    const list: { x: number; z: number; model: ModelName; hit: boolean; drift: number }[] = [];
    let lane = 1;
    for (let x = 34; x < DODGE_SECONDS * 19 - 14; x += gap * (0.8 + rnd() * 0.45)) {
      const next = (lane + 1 + Math.floor(rnd() * 2)) % 3; // never the same lane twice, so you have to keep moving
      lane = next;
      const kind = run.hazard.props[Math.floor(rnd() * run.hazard.props.length)];
      list.push({ x, z: (lane - 1) * 2.1, model: OBSTACLE[kind], hit: false, drift: kind === "tumbleweed" || kind === "cow" ? (rnd() - 0.5) * 0.9 : 0 });
      if (!run.skilled && rnd() < 0.3) list.push({ x: x + 1, z: (((lane + 1) % 3) - 1) * 2.1, model: OBSTACLE[run.hazard.props[0]], hit: false, drift: 0 });
    }
    return list;
  }, [run.seed, run.skilled, run.hazard]);

  useFrame((_, rawDt) => {
    const st = s.current;
    if (st.done) return;
    const dt = Math.min(rawDt, 0.05);
    st.t += dt;
    st.travelled += speed.current * dt;
    const left = Math.ceil(DODGE_SECONDS - st.t);
    if (left !== st.last) { st.last = left; run.onTime(Math.max(0, left)); }
    const vz = van.current?.position.z ?? 0;
    things.forEach((o, i) => {
      const x = o.x - st.travelled, z = Math.max(-2.4, Math.min(2.4, o.z + Math.sin(st.t * 1.4 + i) * o.drift));
      const mesh = group.current?.children[i];
      if (mesh) {
        mesh.visible = x > -9 && x < 62;
        mesh.position.set(x, o.hit ? mesh.position.y + dt * 7 : 0, z);
        if (o.hit) mesh.rotation.z += dt * 5;
        else if (o.model === "tumbleweed") mesh.rotation.z = st.t * 5;
      }
      const reach = o.model === "coalTruck" ? 3.6 : 2.4;
      if (!o.hit && Math.abs(x) < reach && Math.abs(z - vz) < 1.3) { o.hit = true; st.hits++; st.flash = 0.35; run.onHit(st.hits); }
    });
    if (st.flash > 0 && van.current) { st.flash -= dt; van.current.rotation.x = st.flash > 0 ? Math.sin(st.flash * 45) * 0.12 : 0; }
    if (st.t >= DODGE_SECONDS) { st.done = true; run.onDone(Math.max(0, 1 - st.hits / 7)); }
  });
  return <group ref={group}>{things.map((o, i) => <mesh key={i} visible={false} geometry={geometry(o.model)} material={material} rotation-y={o.model === "coalTruck" ? 0 : o.model === "cow" ? 1.6 : 0} scale={o.model === "coalTruck" ? 0.82 : o.model === "pothole" ? 1.25 : o.model === "drone" ? 0.95 : 1.15} castShadow />)}</group>;
}

function StopScene(p: StageProps) {
  const d = DIORAMAS[p.spec.stopId] ?? DIORAMAS.portland;
  const speed = useRef(0);
  return (
    <>
      <mesh geometry={cached(`base-${p.spec.stopId}`, () => [cyl(d.edge, 0, -1.6, 0, 7, 1.2, 8.8), cyl(d.ground, 0, -0.4, 0, 8.8, 0.4, 8.8)].map(q => ({ ...q, s: [q.s[0], q.s[1], q.s[2]] as [number, number, number] })))} material={material} receiveShadow />
      <mesh geometry={cached(`stop-${p.spec.stopId}`, () => d.parts)} material={material} castShadow receiveShadow />
      {d.signs.map((s, i) => (
        <group key={i} position={s.p} rotation-y={s.ry ?? 0}>
          <mesh position={[0, 0, -0.05]}><boxGeometry args={[s.w + 0.1, s.h + 0.1, 0.07]} /><meshLambertMaterial color="#4a4f52" /></mesh>
          <mesh><planeGeometry args={[s.w, s.h]} /><meshBasicMaterial toneMapped={false} map={signTexture(s.text, s.bg ?? "#ffffff", s.fg ?? "#23282b", s.w / s.h)} /></mesh>
        </group>
      ))}
      <group position={[-3.7, 0.04, 3.2]}><Van spec={p.spec} speed={speed} inside={false} still={p.still} /></group>
      <PartyOnFoot spec={p.spec} origin={[-0.9, 0, 4.7]} still={p.still} />
      <Cast key={p.spec.castKey} spec={p.spec} origin={[2.4, 0, 4.1]} still={p.still} />
      <Precipitation weather={p.spec.weather} low={p.quality === "low"} still={p.still} />
      {(Object.entries(d.spots) as [SpotId, [number, number, number]][]).map(([id, pos]) => <Label key={id} id={id} pos={pos} />)}
    </>
  );
}

/** Moves a DOM button to sit over a 3D point. */
function Label({ id, pos }: { id: string; pos: [number, number, number] }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const el = labelEls.get(id);
    if (!el) return;
    v.set(...pos).project(camera);
    // Keep labels on screen and clear of the panel, whatever the camera is doing.
    const half = el.offsetWidth / 2 + 6;
    const x = Math.max(live.insetLeft + half, Math.min(size.width - half, ((v.x + 1) / 2) * size.width));
    const y = Math.max(live.insetTop + 26, Math.min(size.height - live.insetBottom - 26, ((1 - v.y) / 2) * size.height));
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    el.style.opacity = "1";
  });
  return null;
}

function ScavengeScene({ run, still }: { run: ScavengeRun; still: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    run.crates.forEach((c, i) => {
      const g = refs.current[i];
      if (g) g.rotation.z = c.rattle && !c.open ? Math.sin(clock.elapsedTime * (still ? 12 : 34)) * 0.13 : 0;
    });
  });
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[60, 60]} /><meshLambertMaterial color="#b7a27a" /></mesh>
      {run.crates.map((c, i) => {
        const x = ((i % 4) - 1.5) * 1.75, z = (Math.floor(i / 4) - 1.5) * 1.75;
        return (
          <group key={c.id} position={[x, 0, z]}>
            <group ref={el => { refs.current[i] = el; }}>
              <mesh castShadow receiveShadow position={[0, c.open ? 0.2 : 0.5, 0]}><boxGeometry args={[1.15, c.open ? 0.4 : 1, 1.05]} /><meshLambertMaterial color={c.open ? "#8d7450" : ["#c89b62", "#b98a52", "#d2a86e"][i % 3]} /></mesh>
              {!c.open && <mesh position={[0, 0.5, 0]}><boxGeometry args={[1.19, 0.16, 1.09]} /><meshLambertMaterial color="#8b6a3f" /></mesh>}
              {c.open && c.prize && <mesh geometry={geometry("snack")} material={material} position={[0, 0.1, 0]} scale={1.1} castShadow />}
              {c.open && !c.prize && <mesh geometry={geometry(i % 5 === 0 ? "raccoon" : "hats")} material={material} position={[0, 0.38, 0]} scale={i % 5 === 0 ? 1.1 : 0.5} castShadow />}
            </group>
            {/* generous invisible target for thumbs */}
            <mesh position={[0, 0.55, 0]} onPointerDown={e => { e.stopPropagation(); run.onTap(c.id); }}><boxGeometry args={[1.72, 1.2, 1.72]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
          </group>
        );
      })}
    </>
  );
}

function Ready({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    live.capture = () => { gl.render(scene, camera); return gl.domElement.toDataURL("image/jpeg", 0.88); };
    onReady();
    return () => { live.capture = null; };
  }, [gl, scene, camera, onReady]);
  return null;
}

/** Drops resolution if the device can't keep up. */
function Adaptive({ max }: { max: number }) {
  const { setDpr } = useThree();
  const s = useRef({ n: 0, t: 0, dpr: max });
  useFrame((_, dt) => {
    const a = s.current;
    if (dt > 0.2) return; // tab was in the background
    a.n++; a.t += dt;
    if (a.t < 2) return;
    const fps = a.n / a.t;
    a.n = 0; a.t = 0;
    if (fps < 32 && a.dpr > 0.8) { a.dpr = Math.max(0.75, a.dpr - 0.35); setDpr(a.dpr); }
  });
  return null;
}

export default function Stage(props: StageProps) {
  const low = props.quality === "low";
  const max = low ? 1 : Math.min(2, window.devicePixelRatio || 1);
  return (
    <Canvas className="stage-canvas" shadows={!low} dpr={max} camera={{ fov: 34, near: 0.5, far: 420, position: [0, 6, 16] }} gl={{ antialias: !low, powerPreference: "high-performance" }} aria-hidden>
      <Rig {...props} />
      <Lights spec={props.spec} low={low} />
      <Adaptive max={max} />
      <Ready onReady={props.onReady} />
      {props.scavenge ? <ScavengeScene run={props.scavenge} still={props.still} />
        : props.spec.kind === "map" ? <MapScene state={props.state} still={props.still} />
        : props.spec.kind === "stop" && !props.dodge ? <StopScene key={props.spec.stopId} {...props} />
        : <RoadScene {...props} />}
    </Canvas>
  );
}
