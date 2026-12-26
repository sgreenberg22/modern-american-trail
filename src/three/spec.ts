// What the 3D layer needs to know, derived from game state. Pure: no three.js here,
// so the 2D fallback and the tests can use it without loading the renderer.
import {
  BILLBOARDS, calendar, cargoWeight, currentStop, EVENTS_BY_ID, living, nextStop, type GameState, type Region, type Season, type Weather
} from "../engine";
import { hashString } from "../engine/rng";
import { castFor } from "./cast";
import type { ModelName } from "./models";

export interface SceneSpec {
  kind: "road" | "stop" | "map";
  stopId: string;
  region: Region;
  season: Season;
  weather: Weather;
  seed: number;
  van: { condition: number; cargo: number; upgrades: string[] };
  party: { id: string; alive: boolean; low: boolean }[];
  cast: ModelName[];
  /** Changes when a new event is staged, so actors make an entrance. */
  castKey: string;
  billboards: string[];
  mood: "good" | "bad" | null;
}

/** Arrival events and landmark results happen at the stop, everything else on the road. */
export function isAtStop(s: GameState): boolean {
  const p = s.phase;
  if (p.kind === "town" || p.kind === "landmark") return true;
  if (p.kind === "event" || p.kind === "outcome") return p.then !== "road";
  return p.kind === "over" && (p.ending === "settled" || currentStop(s).kind === "goal");
}

export function sceneFor(s: GameState, map: boolean, last: { cast: ModelName[]; key: string }): SceneSpec {
  const p = s.phase;
  const ev = p.kind === "event" ? EVENTS_BY_ID.get(p.event.eventId) : undefined;
  const region = (nextStop(s) ?? currentStop(s)).region;
  const good = p.kind === "outcome" ? (p.outcome.success ?? p.outcome.deltas.reduce((a, d) => a + (d.label === "Heat" || d.unit === "days" ? -1 : 1) * Math.sign(d.value), 0) >= 0) && !p.outcome.deaths.length : null;
  return {
    kind: map ? "map" : isAtStop(s) ? "stop" : "road",
    stopId: currentStop(s).id,
    region,
    season: calendar(s).season,
    weather: s.weather,
    seed: hashString(`${s.seed}|${region}`),
    van: { condition: s.van, cargo: Math.min(6, Math.ceil(cargoWeight(s) / 30)), upgrades: s.upgrades },
    party: s.party.map(m => ({ id: m.id, alive: m.alive, low: m.health < 35 || m.conditions.length > 0 })),
    cast: ev ? castFor(ev) : p.kind === "outcome" ? last.cast : [],
    castKey: ev ? `${ev.id}-${s.day}` : p.kind === "outcome" ? last.key : "",
    billboards: [...BILLBOARDS[region], ...BILLBOARDS.any],
    mood: p.kind === "over" ? (living(s).length && isAtStop(s) ? "good" : "bad") : good === null ? null : good ? "good" : "bad"
  };
}
