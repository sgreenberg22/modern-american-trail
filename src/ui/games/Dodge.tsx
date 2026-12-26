import { useEffect, useMemo, useRef, useState } from "react";
import type { Hazard } from "../../engine";
import type { DodgeRun } from "../../three/Stage";
import { live } from "../../three/store";
import { play } from "../audio";

/** Steering and score for the driving game. The road itself is in the 3D scene. */
export function Dodge({ hazard, skilled, onDone, publish }: { hazard: Hazard; skilled: boolean; onDone: (score: number) => void; publish: (run: DodgeRun | null) => void }) {
  const [hits, setHits] = useState(0);
  const [left, setLeft] = useState(20);
  const pad = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const run = useMemo<DodgeRun>(() => ({ hazard, skilled, seed: Math.floor(Math.random() * 1e9), onHit: h => { setHits(h); play("bump"); }, onTime: t => { setLeft(t); }, onDone: s => done.current(s) }), [hazard, skilled]);

  function steer(v: number) {
    live.steer = Math.max(-1, Math.min(1, v));
    if (knob.current) knob.current.style.left = `${50 + live.steer * 42}%`;
  }
  useEffect(() => {
    steer(0);
    publish(run);
    const keys = new Set<string>();
    const down = (e: KeyboardEvent) => { if (["ArrowLeft", "ArrowRight", "a", "d"].includes(e.key)) { e.preventDefault(); keys.add(e.key); } };
    const up = (e: KeyboardEvent) => keys.delete(e.key);
    // Drag anywhere on the screen, not only on the pad.
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !e.buttons) return;
      const r = pad.current?.getBoundingClientRect();
      if (r) steer(((e.clientX - r.left) / r.width - 0.5) * 2.5);
    };
    const id = setInterval(() => { const d = (keys.has("ArrowRight") || keys.has("d") ? 1 : 0) - (keys.has("ArrowLeft") || keys.has("a") ? 1 : 0); if (d) steer(live.steer + d * 0.09); }, 16);
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    window.addEventListener("pointermove", move); window.addEventListener("pointerdown", move);
    return () => { clearInterval(id); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", move); live.steer = 0; publish(null); };
  }, []);

  return (
    <div className="game">
      <div className="timer"><div style={{ width: `${(left / 20) * 100}%` }} /></div>
      <p className="ask"><span className="muted small">{left}s to go</span>{hits === 0 ? "Not a scratch" : hits <= 3 ? `${hits} dent${hits === 1 ? "" : "s"}` : `${hits} dents. The van has opinions.`}</p>
      <div className="steer" ref={pad} role="slider" aria-label="Steering. Use the left and right arrow keys." aria-valuemin={-100} aria-valuemax={100} aria-valuenow={0} tabIndex={0}><span aria-hidden>◀</span><div className="knob" ref={knob} /><span aria-hidden>▶</span></div>
    </div>
  );
}
