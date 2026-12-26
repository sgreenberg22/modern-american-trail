import { useState } from "react";
import { endingOf, epilogue, fillEndingText, living, score, shareText, type GameState, type UnlockDef } from "../../engine";

export function GameOverSheet({ state, newUnlocks, onAgain, onPostcard }: { state: GameState; newUnlocks: UnlockDef[]; onAgain: () => void; onPostcard: (() => void) | null }) {
  const [copied, setCopied] = useState(false);
  const ending = endingOf(state);
  if (!ending) return null;
  const s = score(state), after = epilogue(state);
  async function share() {
    const text = shareText(state);
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); setCopied(true); } } catch { /* share sheet closed */ }
  }
  return (
    <section aria-labelledby="over-h">
      <span className={ending.kind === "loss" ? "tag-bad" : "tag-good"}>{ending.kind === "win" ? "You made it" : ending.kind === "partial" ? "Close enough" : "End of the road"}</span>
      <h2 id="over-h">{ending.title}</h2>
      <p className="prose">{fillEndingText(state, ending.id)}</p>
      {after.length > 0 && <><h3>Afterward</h3><ul className="after">{after.map(l => <li key={l}>{l}</li>)}</ul></>}
      <p className="score"><span>Score</span><strong>{s.total.toLocaleString("en-US")}</strong></p>
      <ul className="tally">{s.parts.map(p => <li key={p.label}><span>{p.label}</span><span>{p.value.toLocaleString("en-US")}</span></li>)}
        <li><span>Survivors</span><span>{living(state).length} of {state.party.length}</span></li><li><span>Days and miles</span><span>{state.day} / {state.totalMiles.toLocaleString("en-US")}</span></li>
        {state.stats.gamesPlayed > 0 && <li><span>Minigames flawless</span><span>{state.stats.aces} of {state.stats.gamesPlayed}</span></li>}</ul>
      {newUnlocks.length > 0 && <div className="unlocks" role="status"><strong>Unlocked for your next run</strong><ul>{newUnlocks.map(u => <li key={u.id}>{u.label}</li>)}</ul></div>}
      <div className="pair"><button className="btn" onClick={share}>{copied ? "Copied" : "Share result"}</button>{onPostcard && <button className="btn" onClick={onPostcard}>Postcard</button>}</div>
      <button className="btn primary big" onClick={onAgain}>Go again</button>
    </section>
  );
}
