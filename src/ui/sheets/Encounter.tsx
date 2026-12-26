import { useEffect } from "react";
import { Gamepad2 } from "lucide-react";
import { choiceGame, currentChoices, ITEMS_BY_ID, type GameState } from "../../engine";
import { Deltas, skillLabel } from "../components/bits";

export function EventSheet({ state, onChoose, canPlay }: { state: GameState; onChoose: (index: number) => void; canPlay: boolean }) {
  const choices = currentChoices(state).filter(c => c.visible);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { const c = choices[Number(e.key) - 1]; if (c?.enabled) onChoose(c.index); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choices, onChoose]);
  if (state.phase.kind !== "event") return null;
  const ev = state.phase.event;
  return (
    <section aria-labelledby="event-h">
      <h2 id="event-h">{ev.title}</h2>
      <p className="prose">{ev.text}</p>
      <ol className="stack">
        {choices.map(c => {
          const game = canPlay && c.enabled && choiceGame(state, c.index);
          return (
            <li key={c.index}>
              <button className="btn choice" disabled={!c.enabled} onClick={() => onChoose(c.index)}>
                <span className="choice-text">{c.label}
                  {(c.cost || !c.enabled) && <span className="muted small">{[c.cost?.money && `$${c.cost.money}`, c.cost?.food && `${c.cost.food} food`, c.cost?.fuel && `${c.cost.fuel} gal`, ...Object.keys(c.cost?.items ?? {}).map(k => ITEMS_BY_ID.get(k)?.name ?? k)].filter(Boolean).join(", ")}{!c.enabled && c.reason ? ` (${c.reason.toLowerCase()})` : ""}</span>}
                  {c.skilledName && <span className="skill small">{c.skilledName}: {skillLabel(c.skill!).toLowerCase()}</span>}
                </span>
                {c.odds !== undefined && <span className={`odds ${c.odds >= 60 ? "good" : c.odds >= 40 ? "mid" : "bad"}`}>{game && <Gamepad2 size={15} aria-label="Can be played" />}{c.odds}%</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function OutcomeSheet({ state, onContinue }: { state: GameState; onContinue: () => void }) {
  if (state.phase.kind !== "outcome") return null;
  const o = state.phase.outcome;
  return (
    <section aria-live="polite">
      {o.success !== undefined && <span className={o.success ? "tag-good" : "tag-bad"}>{o.success ? "It worked" : "It didn't work"}</span>}
      <h2>{o.title}</h2>
      <p className="prose">{o.text}</p>
      <Deltas deltas={o.deltas} />
      {o.deaths.map(d => <p key={d} className="note bad"><strong>{d} did not make it.</strong></p>)}
      <button className="btn primary big" autoFocus onClick={onContinue}>Continue</button>
    </section>
  );
}
