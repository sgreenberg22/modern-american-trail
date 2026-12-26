import { Banknote, Car, Fuel, Map as MapIcon, Menu, Siren, Wheat } from "lucide-react";
import { calendar, currentStop, daysOfFood, HEAT, milesToNextTown, nextTown, rangeMiles, milesToNextGas, totalRouteMiles, WEATHER, type GameState } from "../../engine";
import { isAtStop } from "../../three/spec";
import { Face } from "./bits";

/** The green guide sign and the five numbers that matter. */
export function Hud({ state, map, onMap, onMenu, onParty }: { state: GameState; map: boolean; onMap: () => void; onMenu: () => void; onParty: () => void }) {
  const here = currentStop(state), next = nextTown(state), stopped = isAtStop(state);
  const cal = calendar(state), food = daysOfFood(state), range = rangeMiles(state);
  const wanted = state.heat >= HEAT.wanted;
  const progress = Math.min(100, (state.totalMiles / totalRouteMiles(state)) * 100);
  return (
    <header className="hud">
      <div className="hud-top">
        <div className="sign">
          <div className="sign-row"><strong>{stopped || !next ? here.short : next.short}</strong>{!stopped && next && <span>{milesToNextTown(state)} mi</span>}</div>
          <div className="sign-sub"><span>Day {state.day}</span><span>{cal.label}</span><span>{WEATHER[state.weather].label}</span></div>
          <div className="trail" role="progressbar" aria-label="Distance to Vermont" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><div style={{ width: `${progress}%` }} /></div>
        </div>
        <button className="round" aria-pressed={map} aria-label={map ? "Close map" : "Open map"} onClick={onMap}><MapIcon size={20} /></button>
        <button className="round" aria-label="Menu" onClick={onMenu}><Menu size={20} /></button>
      </div>
      <div className="hud-row">
        <button className="faces" onClick={onParty} aria-label={`Party and cargo. ${state.party.map(m => `${m.name}: ${m.alive ? `${m.health} health, ${m.morale} morale` : "lost"}`).join(". ")}`}>
          {state.party.map(m => <Face key={m.id} m={m} size={36} />)}
        </button>
        <dl className="chips">
          <div className={food <= 2 ? "warn" : ""}><dt><Wheat size={14} aria-hidden /><span className="sr">Food</span></dt><dd>{food === Infinity ? "–" : `${food}d`}</dd></div>
          <div className={range < milesToNextGas(state) ? "warn" : ""}><dt><Fuel size={14} aria-hidden /><span className="sr">Gas range</span></dt><dd>{range} mi</dd></div>
          <div><dt><Banknote size={14} aria-hidden /><span className="sr">Cash</span></dt><dd>${state.money}</dd></div>
          {state.van < 75 && <div className={state.van < 30 ? "warn" : ""}><dt><Car size={14} aria-hidden /><span className="sr">Van condition</span></dt><dd>{state.van}%</dd></div>}
          {state.heat >= 10 && <div className={wanted ? "warn" : ""}><dt><Siren size={14} aria-hidden /><span className="sr">Heat</span></dt><dd>{Math.round(state.heat)}{wanted ? " Wanted" : ""}</dd></div>}
        </dl>
      </div>
    </header>
  );
}
