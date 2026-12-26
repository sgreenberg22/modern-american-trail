import { useEffect, useRef, useState } from "react";
import { BedDouble, Briefcase, EyeOff, MessageCircle, Search, type LucideIcon } from "lucide-react";
import {
  cantBuy, checkOdds, cityVignette, currentStop, decreeOf, factionLabel, garageCost, HEAT, ITEMS_BY_ID, LANDMARKS, living, nextTown, RULES, sellPrice, SHOP_ITEMS, shopPrice, shopStock, UPGRADES,
  type Action, type GameState, type LandmarkActionId
} from "../../engine";
import type { SpotId } from "../../three/dioramas";
import { play } from "../audio";
import { Tabs } from "../components/bits";
import { needsForNextStretch, stockUpPlan } from "../plan";

function Market({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const stock = shopStock(state), plan = stockUpPlan(state), need = needsForNextStretch(state);
  const sellable = Object.entries(state.items).map(([id, n]) => ({ id, n, name: ITEMS_BY_ID.get(id)?.name ?? id, price: sellPrice(state, id) })).filter(x => x.n > 0 && x.price > 0).sort((a, b) => b.price - a.price);
  return (
    <>
      <div className="stock-up">
        <p>Next stretch: about {need.days} day{need.days === 1 ? "" : "s"}. You need <strong>{need.food} food</strong> (have {Math.floor(state.food)}) and <strong>{need.gas} gal</strong> (have {Math.floor(state.fuel)}).</p>
        {plan.actions.length > 0
          ? <button className="btn service wide" onClick={() => { plan.actions.forEach(dispatch); play("coin"); }}>{plan.short ? "Buy what we can" : "Fill up for the next stretch"} <span className="small">${plan.cost}</span></button>
          : <p className={plan.short ? "note bad" : "note good"}>{plan.short ? "Not enough cash for more. Odd jobs or selling something would help." : "You're stocked for the next stretch."}</p>}
      </div>
      <ul className="stack">
        {stock.map(id => SHOP_ITEMS.find(i => i.id === id)!).map(item => {
          const price = shopPrice(state, item.id), why = cantBuy(state, item.id);
          return (
            <li key={item.id} className="row"><div><strong>{item.name}</strong><span className="muted small">{item.description}</span></div>
              <button className="btn" disabled={!!why} aria-label={`Buy ${item.name} for $${price}${why ? `. ${why}` : ""}`} onClick={() => { dispatch({ type: "buy", item: item.id }); play("coin"); }}>{why && why !== "Not enough cash" ? why : `$${price}`}</button></li>
          );
        })}
      </ul>
      {sellable.length > 0 && <><h3>Sell</h3><ul className="stack">{sellable.map(x => (
        <li key={x.id} className="row"><div><strong>{x.name}{x.n > 1 ? ` ×${x.n}` : ""}</strong></div><button className="btn" aria-label={`Sell ${x.name} for $${x.price}`} onClick={() => { dispatch({ type: "sell", item: x.id }); play("coin"); }}>+${x.price}</button></li>
      ))}</ul></>}
    </>
  );
}

/** The one-tap restock. Shown wherever you might otherwise drive off without supplies. */
function FillUp({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const plan = stockUpPlan(state);
  if (plan.actions.length) return <button className="btn service wide" onClick={() => { plan.actions.forEach(dispatch); play("coin"); }}>{plan.short ? "Buy what we can" : "Fill up for the next stretch"} <span className="small">${plan.cost}</span></button>;
  return plan.short ? <p className="note bad">You're short on supplies for the next stretch, and short on cash. Odd jobs pay, and the market buys things.</p> : null;
}

type TownTab = "arrive" | "shop" | "garage" | "rest";
export function TownSheet({ state, dispatch, focus, onPostcard }: { state: GameState; dispatch: (a: Action) => void; focus: { spot: SpotId; n: number } | null; onPostcard: () => void }) {
  const [tab, setTab] = useState<TownTab>("arrive");
  const [settling, setSettling] = useState(false);
  useEffect(() => { if (focus && (focus.spot === "shop" || focus.spot === "garage" || focus.spot === "rest")) setTab(focus.spot); }, [focus]);
  const here = currentStop(state), next = nextTown(state), cost = garageCost(state), start = state.stopIndex === 0, law = decreeOf(state);
  const lowest = Math.min(...living(state).map(m => m.health));
  return (
    <section aria-labelledby="town-h">
      <h2 id="town-h">{here.name}</h2>
      <Tabs<TownTab> label="Around town" value={tab} onChange={setTab} tabs={[{ id: "arrive", label: start ? "Start" : "Town" }, { id: "shop", label: "Market" }, { id: "garage", label: "Garage" }, { id: "rest", label: "Rest" }]} />
      {tab === "arrive" && (
        <>
          <p className="prose">{cityVignette(here.id)}</p>
          <FillUp state={state} dispatch={dispatch} />
          {start && <div className="decree"><span className="small">Decree {law.number}, now in effect</span><strong>{law.title}</strong><p>{law.text}</p><p className="small"><strong>{law.rule}</strong></p></div>}
          {!start && <button className="btn wide" onClick={onPostcard}>Take a postcard photo</button>}
        </>
      )}
      {tab === "shop" && <Market state={state} dispatch={dispatch} />}
      {tab === "garage" && (
        <ul className="stack">
          <li className="row"><div><strong>Full repair</strong><span className="muted small">The van is at {state.van}%. Below 30% it starts breaking down.</span></div>
            <button className="btn" disabled={state.van >= 100 || state.money < cost} onClick={() => { dispatch({ type: "repair" }); play("coin"); }}>{state.van >= 100 ? "It's fine" : `$${cost}`}</button></li>
          {UPGRADES.map(u => { const own = state.upgrades.includes(u.id); return (
            <li key={u.id} className="row"><div><strong>{u.name}</strong><span className="muted small">{u.description}</span></div>
              <button className="btn" disabled={own || state.money < u.price} onClick={() => { dispatch({ type: "buyUpgrade", upgrade: u.id }); play("ace"); }}>{own ? "Installed" : `$${u.price}`}</button></li>
          ); })}
        </ul>
      )}
      {tab === "rest" && (
        <ul className="stack">
          <li className="row"><div><strong>A night at the safe house</strong><span className="muted small">Real beds. +{RULES.restHealth} health, +{RULES.restMorale} morale, −{HEAT.restCooldown} heat, one day of food.{lowest < 50 ? " Somebody needs it." : ""}</span></div>
            <button className="btn" disabled={state.money < RULES.restCost} onClick={() => { dispatch({ type: "rest" }); play("good"); }}>${RULES.restCost}</button></li>
          {!start && <li className="row"><div><strong>Stay for good</strong><span className="muted small">{settling ? "This ends the run with a partial score. Sure?" : `Call it home. ${next?.short ?? "Vermont"} can wait forever.`}</span></div>
            <button className="btn" onClick={() => (settling ? dispatch({ type: "settle" }) : setSettling(true))}>{settling ? "Yes, stay" : "Settle"}</button></li>}
        </ul>
      )}
      <button className="btn primary big" onClick={() => dispatch({ type: "leaveTown" })}>{start ? "Hit the road" : `On to ${next?.short ?? "Vermont"}`}</button>
    </section>
  );
}

const ACTIONS: { id: LandmarkActionId; icon: LucideIcon; label: string }[] = [
  { id: "talk", icon: MessageCircle, label: "Talk to locals" }, { id: "scavenge", icon: Search, label: "Scavenge" }, { id: "work", icon: Briefcase, label: "Odd jobs" },
  { id: "layLow", icon: EyeOff, label: "Lie low" }, { id: "motel", icon: BedDouble, label: "Motel" }
];
export function landmarkOdds(state: GameState, action: LandmarkActionId): number | null {
  const lm = LANDMARKS[currentStop(state).id];
  if (action === "talk") return Math.max(checkOdds(state, { skill: "persuasion", difficulty: "medium", faction: lm.faction }), checkOdds(state, { skill: "negotiation", difficulty: "medium", faction: lm.faction }));
  return action === "scavenge" ? checkOdds(state, { skill: "survival", difficulty: "medium" }) : null;
}
export const landmarkBlocked = (s: GameState, a: LandmarkActionId) => s.landmarkUsed.includes(a) || s.landmarkUsed.length >= RULES.landmarkActions || (a === "motel" && s.money < RULES.motelCost);

export function LandmarkSheet({ state, dispatch, focus, onAction }: { state: GameState; dispatch: (a: Action) => void; focus: { spot: SpotId; n: number } | null; onAction: (a: LandmarkActionId) => void }) {
  const [tab, setTab] = useState<"around" | "shop">("around");
  const handled = useRef(0);
  useEffect(() => {
    if (!focus || focus.n === handled.current) return;
    handled.current = focus.n;
    if (focus.spot === "shop") setTab("shop");
    else if (focus.spot !== "garage" && focus.spot !== "rest" && !landmarkBlocked(state, focus.spot)) onAction(focus.spot);
  }, [focus]);
  const stop = currentStop(state), lm = LANDMARKS[stop.id], left = RULES.landmarkActions - state.landmarkUsed.length;
  const detail: Record<LandmarkActionId, string> = {
    talk: `Cool the heat and earn ${factionLabel(lm.faction)} goodwill.`, scavenge: "Food, maybe spare parts, maybe a bruise.", work: `A day's work for $${RULES.workPay[0]}–${RULES.workPay[1]}.`,
    layLow: `Lose a day, cool heat by ${HEAT.layLowCooldown}.`, motel: `$${RULES.motelCost}. Cures exhaustion. The clerk copies your IDs.`
  };
  return (
    <section aria-labelledby="lm-h">
      <h2 id="lm-h">{stop.name}</h2>
      <Tabs label="At this stop" value={tab} onChange={setTab} tabs={[{ id: "around", label: `Look around (${left} left)` }, { id: "shop", label: "Gas station" }]} />
      {tab === "around" ? (
        <>
          <p className="prose">{lm.intro}</p>
          <FillUp state={state} dispatch={dispatch} />
          <ul className="stack">{ACTIONS.map(a => { const odds = landmarkOdds(state, a.id); return (
            <li key={a.id}><button className="btn choice" disabled={landmarkBlocked(state, a.id)} onClick={() => onAction(a.id)}><a.icon size={20} aria-hidden /><span className="choice-text">{a.label}{state.landmarkUsed.includes(a.id) ? " (done)" : ""}<span className="muted small">{detail[a.id]}</span></span>{odds !== null && <span className={`odds ${odds >= 60 ? "good" : odds >= 40 ? "mid" : "bad"}`}>{odds}%</span>}</button></li>
          ); })}</ul>
        </>
      ) : <Market state={state} dispatch={dispatch} />}
      <button className="btn primary big" onClick={() => dispatch({ type: "leaveTown" })}>Move on</button>
    </section>
  );
}
