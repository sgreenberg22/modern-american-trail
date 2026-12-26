import { useState } from "react";
import { cargoCapacity, cargoWeight, HEAT, ITEMS_BY_ID, living, type Action, type GameState } from "../../engine";
import { Face, skillLabel } from "../components/bits";

export function PartyPanel({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const [using, setUsing] = useState<string | null>(null);
  const canUse = ["road", "town", "landmark"].includes(state.phase.kind);
  const owned = Object.entries(state.items).filter(([, n]) => n > 0).map(([id, n]) => ({ def: ITEMS_BY_ID.get(id)!, n })).filter(x => x.def).sort((a, b) => Number(!!b.def.use) - Number(!!a.def.use));
  return (
    <>
      <ul className="party">{state.party.map(m => (
        <li key={m.id}><Face m={m} size={56} /><div><strong>{m.name}</strong> <span className="muted small">{m.profession}, {skillLabel(m.skill).toLowerCase()}</span>
          {m.alive ? <><span className="small stat">Health {m.health}, morale {m.morale}</span>{m.conditions.length > 0 && <span className="small bad-text">{m.conditions.join(", ")}</span>}</> : <span className="small bad-text">Lost on day {m.diedOnDay} ({m.causeOfDeath})</span>}</div></li>
      ))}</ul>
      <p className="small muted">Heat {Math.round(state.heat)}: wanted at {HEAT.wanted}, arrested at {HEAT.arrest}. Resistance {state.rep.resistance}, Faithful {state.rep.faithful}, Militia {state.rep.militia}.</p>
      <h3>Cargo <span className="muted small">{cargoWeight(state)} of {cargoCapacity(state)} lb</span></h3>
      {owned.length === 0 && <p className="muted">Just food. Cities sell supplies, and the road hands out stranger things.</p>}
      <ul className="stack">{owned.map(({ def, n }) => (
        <li key={def.id} className="row wrap"><div><strong>{def.name}{n > 1 ? ` ×${n}` : ""}</strong><span className="muted small">{def.description}</span></div>
          {def.use && <button className="btn" disabled={!canUse} aria-expanded={def.use.targeted ? using === def.id : undefined} onClick={() => (def.use!.targeted ? setUsing(using === def.id ? null : def.id) : dispatch({ type: "useItem", item: def.id }))}>Use</button>}
          {using === def.id && <div className="who">{living(state).map(m => <button key={m.id} className="btn" onClick={() => { dispatch({ type: "useItem", item: def.id, member: m.id }); setUsing(null); }}>{m.name} <span className="small">{m.health}</span></button>)}</div>}</li>
      ))}</ul>
      {!canUse && owned.some(x => x.def.use) && <p className="muted small">Finish what's happening before using items.</p>}
    </>
  );
}
