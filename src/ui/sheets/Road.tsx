import { LifeBuoy, TriangleAlert } from "lucide-react";
import {
  expectedMilesPerDay, hazardOdds, hazardToday, HEAT, MERCY, milesToNextTown, nextStop, nextTown, shortage, TRAVEL,
  type Action, type GameState, type TravelMode
} from "../../engine";
import { Tabs } from "../components/bits";

export function RoadSheet({ state, dispatch, onDrive, onWheel, canPlay }: { state: GameState; dispatch: (a: Action) => void; onDrive: () => void; onWheel: () => void; canPlay: boolean }) {
  const d = state.lastDay, today = d && d.day === state.day ? d : null;
  const next = nextStop(state), town = nextTown(state);
  const eta = Math.max(1, Math.ceil(milesToNextTown(state) / expectedMilesPerDay(state)));
  const hazard = hazardToday(state), low = shortage(state);
  return (
    <section aria-labelledby="road-h">
      <h2 id="road-h">{today ? `Day ${today.day}: ${today.miles} miles` : "The van is packed"}</h2>
      {today?.vignette ? <p className="prose"><strong>{today.vignette.title}.</strong> {today.vignette.text}</p>
        : !today ? <p className="prose">Vermont is a long way east. {town?.short} is first, about {eta} day{eta === 1 ? "" : "s"} out.</p>
        : <p className="muted">{town?.short} is about {eta} day{eta === 1 ? "" : "s"} away{next && next.kind === "waypoint" ? `, past ${next.name}` : next && next.id !== town?.id ? `, by way of ${next.short}` : ""}.</p>}
      {today?.hazard && <p className={today.hazard.success ? "note good" : "note bad"}>{today.hazard.text}</p>}
      {today && (today.outOfFuel || today.starving || today.newConditions.length > 0) && (
        <p className="note bad">{today.outOfFuel ? "The tank ran dry and you pushed for a while. " : ""}{today.starving ? "There wasn't enough food to go around. " : ""}{today.newConditions.join(" ")}</p>
      )}

      {low && (
        <div className="alert" role="status">
          <TriangleAlert size={22} aria-hidden />
          <div>
            <strong>{low.food && low.gas ? "Food and gas won't last" : low.food ? `Food runs out in ${low.foodDays} day${low.foodDays === 1 ? "" : "s"}` : "Not enough gas for the next station"}</strong>
            {low.canCall ? <button className="btn" onClick={() => dispatch({ type: "sos" })}><LifeBuoy size={18} aria-hidden /> Call the hotline <span className="small">{[low.food && `+${MERCY.sosFood} food`, low.gas && `+${MERCY.sosFuel} gal`].filter(Boolean).join(", ")}, a little heat</span></button>
              : <p className="small">You've used your hotline call until the next safe city. Slow down to stretch it.</p>}
          </div>
        </div>
      )}
      {state.heat >= HEAT.wanted && !low && <p className="note bad">You're wanted. Checkpoints are harder until you lie low or rest somewhere safe.</p>}

      <Tabs<TravelMode> label="How to drive" value={state.travel} onChange={mode => dispatch({ type: "setTravel", mode })} tabs={(Object.keys(TRAVEL) as TravelMode[]).map(id => ({ id, label: TRAVEL[id].label }))} />
      <p className="muted small center">{TRAVEL[state.travel].blurb}</p>

      {hazard ? (
        <div className="hazard">
          <h3>{hazard.title}</h3>
          <p>{hazard.warning}</p>
          <div className="pair">
            {canPlay && <button className="btn primary" onClick={onWheel}>Take the wheel</button>}
            <button className={canPlay ? "btn" : "btn primary"} onClick={onDrive}>Just drive <span className="small">{hazardOdds(state)}% clean</span></button>
          </div>
        </div>
      ) : <button className="btn primary big" onClick={onDrive}>Drive on</button>}
    </section>
  );
}
