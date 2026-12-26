import { useMemo, useRef, useState } from "react";
import { play } from "../audio";
import { shuffle, useCountdown } from "./useCountdown";

interface PartShape { teeth: number; hole: "circle" | "square" | "hex" | "tri"; square: boolean }
const HOLES = ["circle", "square", "hex", "tri"] as const;
const NEED = 6;
const same = (a: PartShape, b: PartShape) => a.teeth === b.teeth && a.hole === b.hole && a.square === b.square;

function outline(p: PartShape): string {
  const n = p.teeth, pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, w = Math.PI / n;
    const steps: [number, number][] = p.square ? [[-0.95, 30], [-0.5, 30], [-0.5, 43], [0.5, 43], [0.5, 30]] : [[-0.95, 30], [0, 45]];
    for (const [f, r] of steps) pts.push(`${(50 + Math.cos(a + w * f) * r).toFixed(1)},${(50 + Math.sin(a + w * f) * r).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}
function hole(h: PartShape["hole"]): string {
  if (h === "circle") return "M50,37a13,13 0 1,0 0.01,0Z";
  const n = h === "square" ? 4 : h === "hex" ? 6 : 3, off = h === "square" ? Math.PI / 4 : -Math.PI / 2;
  return `M${Array.from({ length: n }, (_, i) => `${(50 + Math.cos(off + (i / n) * Math.PI * 2) * 15).toFixed(1)},${(50 + Math.sin(off + (i / n) * Math.PI * 2) * 15).toFixed(1)}`).join("L")}Z`;
}
const Gear = ({ p, ghost }: { p: PartShape; ghost?: boolean }) => <svg viewBox="0 0 100 100" className={ghost ? "gear ghost" : "gear"} aria-hidden><path fillRule="evenodd" d={outline(p) + hole(p.hole)} /></svg>;
const describe = (p: PartShape) => `${p.teeth} ${p.square ? "square" : "pointed"} teeth, ${p.hole === "tri" ? "triangle" : p.hole} hole`;

function deal(choices: number): { target: PartShape; options: PartShape[] } {
  const target: PartShape = { teeth: 5 + Math.floor(Math.random() * 4), hole: HOLES[Math.floor(Math.random() * 4)], square: Math.random() < 0.5 };
  // Decoys differ in exactly one thing, so you have to look.
  const near: PartShape[] = [...(target.teeth <= 6 ? [-1, 1, 2] : [-2, 2]).map(d => ({ ...target, teeth: target.teeth + d })).filter(p => p.teeth >= 4), ...HOLES.filter(h => h !== target.hole).map(h => ({ ...target, hole: h })), { ...target, square: !target.square }];
  return { target, options: shuffle([target, ...shuffle(near).slice(0, choices - 1)]) };
}

export function Patch({ skilled, onDone }: { skilled: boolean; onDone: (score: number) => void }) {
  const choices = skilled ? 3 : 4, seconds = 25;
  const hands = useMemo(() => Array.from({ length: NEED }, () => deal(choices)), []);
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const fixed = useRef(0), over = useRef(false);
  const finish = () => { if (!over.current) { over.current = true; onDone(fixed.current / NEED); } };
  const timer = useCountdown(seconds, finish);
  const hand = hands[i];
  function pick(k: number) {
    if (over.current) return;
    if (same(hand.options[k], hand.target)) {
      fixed.current++; play("coin"); setWrong(null);
      if (i + 1 >= NEED) finish(); else setI(i + 1);
    } else { play("bump"); setWrong(k); timer.penalty(2.5); }
  }
  return (
    <div className="game">
      <div className="timer"><div style={{ width: `${(timer.left / seconds) * 100}%` }} /></div>
      <div className="patch-target"><Gear p={hand.target} ghost /><p><span className="muted small">Part {i + 1} of {NEED}</span><br /><strong>Which one fits?</strong><span className="sr">{describe(hand.target)}</span></p></div>
      <div className="gears" style={{ gridTemplateColumns: `repeat(${choices}, 1fr)` }}>
        {hand.options.map((o, k) => <button key={`${i}-${k}`} className={`btn gear-btn${wrong === k ? " wrong" : ""}`} aria-label={describe(o)} onClick={() => pick(k)}><Gear p={o} /></button>)}
      </div>
    </div>
  );
}
