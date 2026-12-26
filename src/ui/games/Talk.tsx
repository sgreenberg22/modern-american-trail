import { useMemo, useState } from "react";
import { TALKS } from "../../engine";
import { play } from "../audio";
import { shuffle, useCountdown } from "./useCountdown";

const ROUNDS = 4, SECONDS = 9;
/** Rounds used this session, so the same question doesn't come up twice in a row. */
const used = new Set<string>();

export function Talk({ skilled, onDone }: { skilled: boolean; onDone: (score: number) => void }) {
  const rounds = useMemo(() => {
    if (TALKS.length - used.size < ROUNDS) used.clear();
    const picked = shuffle(TALKS.filter(t => !used.has(t.ask))).slice(0, ROUNDS);
    picked.forEach(p => used.add(p.ask));
    return picked.map(p => ({ ask: p.ask, replies: shuffle(p.replies) }));
  }, []);
  const [i, setI] = useState(0);
  const [sus, setSus] = useState(45);
  const [back, setBack] = useState<string | null>(null);
  const timer = useCountdown(SECONDS, () => answer(18, "You say nothing for too long. He starts saying things for you."), back === null);

  function answer(change: number, line: string) {
    if (back !== null) return;
    play(change < 0 ? "good" : change > 10 ? "bad" : "tap");
    setSus(s => Math.max(0, Math.min(100, s + change)));
    setBack(line);
  }
  function next() {
    if (sus >= 100) return onDone(0);
    if (i + 1 >= ROUNDS) return onDone(1 - sus / 100);
    setI(i + 1); setBack(null); timer.reset(SECONDS);
  }
  const r = rounds[i];
  return (
    <div className="game">
      <div className="meter-row"><span>Suspicion</span><div className="gauge" role="meter" aria-label="Suspicion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={sus}><div style={{ width: `${sus}%` }} className={sus > 55 ? "hot" : ""} /><i style={{ left: "50%" }} /></div></div>
      <div className="timer"><div style={{ width: `${(timer.left / SECONDS) * 100}%` }} /></div>
      <p className="ask"><span className="muted small">Question {i + 1} of {ROUNDS}</span>“{r.ask}”</p>
      {back === null ? (
        <ul className="stack">{r.replies.map(o => {
          const out = skilled && o.sus > 20;
          return <li key={o.text}><button className="btn wide" disabled={out} onClick={() => answer(o.sus, o.back)}><span className={out ? "struck" : ""}>{o.text}</span></button></li>;
        })}</ul>
      ) : (
        <><p className="prose" aria-live="polite">{back}</p><button className="btn primary wide" autoFocus onClick={next}>{sus >= 100 ? "Oh no" : i + 1 >= ROUNDS ? "Roll forward" : "Next question"}</button></>
      )}
    </div>
  );
}
