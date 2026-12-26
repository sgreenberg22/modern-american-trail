import { useEffect, useMemo, useRef, useState } from "react";
import { play } from "../audio";
import { shuffle, useCountdown } from "./useCountdown";

interface Item { name: string; size: number; ok?: boolean }
const CONTRABAND: Item[] = [
  { name: "Library card", size: 1 }, { name: "Oat milk", size: 2 }, { name: "Insulin", size: 1 }, { name: "Banned novel", size: 1 }, { name: "Seed library", size: 2 }, { name: "Union pamphlets", size: 1 },
  { name: "Heirloom sourdough", size: 2 }, { name: "Climate data", size: 1 }, { name: "Atlas with all the countries", size: 2 }, { name: "Yoga mat", size: 3 }, { name: "Kombucha mother", size: 2 }, { name: "Public radio tote", size: 2 },
  { name: "Drag wig", size: 2 }, { name: "Ukulele", size: 3 }, { name: "Vaccination cards", size: 1 }, { name: "Compost bucket", size: 3 }, { name: "Voter forms", size: 1 }, { name: "Telescope", size: 3 }
];
const APPROVED: Item[] = [{ name: "Tiny flag", size: 1, ok: true }, { name: "Jerky", size: 1, ok: true }, { name: "The hat", size: 1, ok: true }, { name: "Commemorative cup", size: 1, ok: true }, { name: "Truck magazine", size: 1, ok: true }, { name: "Loyalty coupons", size: 1, ok: true }];
const SPOTS = [{ name: "Spare tire", cap: 5 }, { name: "Cooler", cap: 6 }, { name: "Under the seat", cap: 4 }];
const TOTAL = 9;

export function Stash({ skilled, onDone, onProgress }: { skilled: boolean; onDone: (score: number) => void; onProgress: (closeness: number) => void }) {
  const seconds = skilled ? 34 : 27;
  // Deal a hand that fits: total contraband size leaves a little slack.
  const items = useMemo(() => {
    for (;;) {
      const c = shuffle(CONTRABAND).slice(0, 6);
      const size = c.reduce((a, x) => a + x.size, 0);
      if (size >= 9 && size <= 12) return shuffle([...c, ...shuffle(APPROVED).slice(0, 3)]);
    }
  }, []);
  const [i, setI] = useState(0);
  const [full, setFull] = useState([0, 0, 0]);
  const [note, setNote] = useState("");
  const good = useRef(0), over = useRef(false);
  const finish = () => { if (!over.current) { over.current = true; play("bark"); onDone(good.current / TOTAL); } };
  const timer = useCountdown(seconds, finish);
  useEffect(() => onProgress(1 - timer.left / seconds), [timer.left]);
  const item = items[i];

  function put(spot: number | "dash") {
    if (!item || over.current) return;
    let right = false;
    if (spot === "dash") { right = !!item.ok; setNote(right ? "Displayed with pride." : `The ${item.name.toLowerCase()} is on the dash. The beagle can see that.`); }
    else if (item.ok) setNote(`Hiding the ${item.name.toLowerCase()} looks worse than having nothing.`);
    else if (full[spot] + item.size > SPOTS[spot].cap) { setNote(`It won't fit in the ${SPOTS[spot].name.toLowerCase()}. The beagle hears you try.`); timer.penalty(2.5); play("bark"); return; }
    else { right = true; setFull(f => f.map((v, k) => (k === spot ? v + item.size : v))); setNote("Hidden."); }
    if (right) { good.current++; play("tap"); } else { timer.penalty(2.5); play("bark"); }
    if (i + 1 >= TOTAL) finish(); else setI(i + 1);
  }
  return (
    <div className="game">
      <div className="meter-row"><span>Beagle</span><div className="gauge" role="meter" aria-label="How close the beagle is" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((1 - timer.left / seconds) * 100)}><div style={{ width: `${(1 - timer.left / seconds) * 100}%` }} className={timer.left < 8 ? "hot" : ""} /></div></div>
      <p className="ask"><span className="muted small">Item {Math.min(i + 1, TOTAL)} of {TOTAL}, size {item?.size}</span>{item?.name}<span className="blocks" aria-hidden>{Array.from({ length: item?.size ?? 0 }, (_, k) => <i key={k} />)}</span></p>
      <div className="spots">
        {SPOTS.map((s, k) => (
          <button key={s.name} className="btn spot" onClick={() => put(k)} aria-label={`${s.name}, ${s.cap - full[k]} of ${s.cap} free`}>
            <span>{s.name}</span><span className="blocks">{Array.from({ length: s.cap }, (_, b) => <i key={b} className={b < full[k] ? "used" : "free"} />)}</span>
          </button>
        ))}
        <button className="btn spot dash-spot" onClick={() => put("dash")}><span>On the dash</span><span className="muted small">approved items</span></button>
      </div>
      <p className="note" aria-live="polite">{note || "\u00a0"}</p>
    </div>
  );
}
