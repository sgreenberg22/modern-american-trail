import { useEffect, useRef, useState } from "react";
import type { Crate } from "../../three/Stage";
import { play } from "../audio";
import { shuffle, useCountdown } from "./useCountdown";

const PRIZES = ["Granola bars", "Canned soup", "Spark plugs", "Peanut butter", "Good socks", "Batteries", "Trail mix", "Dried mango"];
const GOOD = 6, SECONDS = 20;

/** Rules for the crate game. The 3D scene draws the crates; without 3D, they're a grid of buttons. */
export function Scavenge({ skilled, flat, onDone, publish }: { skilled: boolean; flat: boolean; onDone: (score: number) => void; publish: (run: { crates: Crate[]; onTap: (id: number) => void } | null) => void }) {
  const [crates, setCrates] = useState<Crate[]>(() => {
    const good = new Set(shuffle(Array.from({ length: 16 }, (_, i) => i)).slice(0, GOOD));
    const names = shuffle(PRIZES);
    let n = 0;
    return Array.from({ length: 16 }, (_, id) => ({ id, prize: good.has(id) ? names[n++] : null, open: false, rattle: false }));
  });
  const [note, setNote] = useState("Shh. Listen.");
  const latest = useRef(crates), over = useRef(false);
  latest.current = crates;
  const found = crates.filter(c => c.open && c.prize).length;
  const finish = () => { if (!over.current) { over.current = true; onDone(latest.current.filter(c => c.open && c.prize).length / GOOD); } };
  const timer = useCountdown(SECONDS, finish);

  function tap(id: number) {
    const c = latest.current[id];
    if (over.current || c.open) return;
    latest.current = latest.current.map(x => (x.id === id ? { ...x, open: true, rattle: false } : x));
    setCrates(latest.current);
    if (c.prize) { play("coin"); setNote(`${c.prize}!`); }
    else { play("bump"); setNote(id % 5 === 0 ? "Raccoon. It's as surprised as you are." : "Hats."); timer.penalty(2); }
    if (latest.current.filter(x => x.open && x.prize).length >= GOOD) finish();
  }
  // Every beat, a different closed good crate rattles.
  useEffect(() => {
    let off: ReturnType<typeof setTimeout>;
    const beat = () => {
      const live = latest.current.filter(c => c.prize && !c.open);
      if (!live.length) return;
      const pick = live[Math.floor(Math.random() * live.length)].id;
      setCrates(cs => cs.map(c => ({ ...c, rattle: c.id === pick })));
      play("tick");
      off = setTimeout(() => setCrates(cs => cs.map(c => ({ ...c, rattle: false }))), skilled ? 900 : 620);
    };
    beat();
    const id = setInterval(beat, skilled ? 1250 : 1650);
    return () => { clearInterval(id); clearTimeout(off); };
  }, [skilled]);
  useEffect(() => { publish({ crates, onTap: tap }); }, [crates]);
  useEffect(() => () => publish(null), []);

  return (
    <div className="game">
      <div className="timer"><div style={{ width: `${(timer.left / SECONDS) * 100}%` }} /></div>
      <p className="ask"><span className="muted small">Found {found} of {GOOD}</span><span aria-live="polite">{note}</span></p>
      {flat && <div className="crates">{crates.map(c => <button key={c.id} className={`btn crate${c.rattle ? " rattle" : ""}`} disabled={c.open} onClick={() => tap(c.id)}>{c.open ? c.prize ?? "Hats" : c.rattle ? "rattle" : ""}<span className="sr">Crate {c.id + 1}</span></button>)}</div>}
    </div>
  );
}
