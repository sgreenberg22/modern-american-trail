// The reducer. applyAction(state, action) is pure: it copies the input, applies
// the action to the copy, and returns it. Invalid actions return the input unchanged.
import { DIFFICULTY } from "./config";
import { CHARACTERS, KITS, PARTY_SIZE } from "./data/characters";
import { DECREES } from "./data/decrees";
import { buildRoute } from "./data/route";
import { travel } from "./day";
import { choose } from "./encounter";
import { hashString, Rng } from "./rng";
import { decreeOf, fuelCapacity } from "./selectors";
import { buy, buyUpgrade, callForHelp, landmarkAction, repair, rest, sell, settle, useItem } from "./town";
import type { Action, Difficulty, GameState, ItemId, Member } from "./types";
import { clamp, cloneForStep, log } from "./util";

export const STATE_VERSION = 6;

// ------------------------------------------------------------------ new game

export interface NewGameOptions {
  seed: string;
  difficulty?: Difficulty;
  /** Character ids; defaults to a seeded random party of starting characters. */
  party?: string[];
  kit?: string;
  /** Departure month 1-12; defaults to a seeded month between April and September. */
  startMonth?: number;
  daily?: string | null;
  /** Event ids from recent runs, to keep this one fresh. */
  recentEvents?: string[];
}

export function newGame({ seed, difficulty = "normal", party, kit = "cooler", startMonth, daily = null, recentEvents = [] }: NewGameOptions): GameState {
  const rng = new Rng(hashString(seed));
  const cfg = DIFFICULTY[difficulty];
  const { stops, legs } = buildRoute(rng);

  const chosen = party?.length
    ? party.map(id => CHARACTERS.find(c => c.id === id)).filter((c): c is NonNullable<typeof c> => !!c).slice(0, PARTY_SIZE)
    : rng.shuffle(CHARACTERS.filter(c => !c.unlock)).slice(0, PARTY_SIZE);
  const month = startMonth ?? rng.int(4, 9);
  const startKit = KITS.find(k => k.id === kit) ?? KITS[0];

  const items: Record<ItemId, number> = {};
  const addItems = (from: Partial<Record<ItemId, number>> | undefined) => {
    for (const [k, v] of Object.entries(from ?? {})) items[k] = (items[k] ?? 0) + (v ?? 0);
  };
  const rep = { resistance: 0, faithful: 0, militia: 0 };
  let money = cfg.startMoney + (startKit.money ?? 0);
  let food = cfg.startFood + (startKit.food ?? 0);
  let fuel = cfg.startFuel + (startKit.fuel ?? 0);
  let morale = 75;
  for (const c of chosen) {
    money += c.kit.money ?? 0;
    food += c.kit.food ?? 0;
    fuel += c.kit.fuel ?? 0;
    morale += c.kit.morale ?? 0;
    addItems(c.kit.items);
    for (const [f, v] of Object.entries(c.kit.rep ?? {}) as [keyof typeof rep, number][]) rep[f] += v;
  }
  addItems(startKit.items);

  const members: Member[] = chosen.map(c => ({
    id: c.id, name: c.name, profession: c.profession, skill: c.skill,
    health: 100, morale: clamp(morale, 0, 100), alive: true, conditions: []
  }));

  const s: GameState = {
    version: STATE_VERSION,
    seed,
    rng: rng.state,
    difficulty,
    daily,
    day: 1,
    startMonth: month,
    weather: "clear",
    stops,
    legs,
    stopIndex: 0,
    milesIntoLeg: 0,
    totalMiles: 0,
    travel: "steady",
    decree: DECREES[hashString(`${seed}|decree`) % DECREES.length].id,
    recentEvents: [...recentEvents],
    food,
    money,
    fuel: 0,
    van: 100,
    items,
    heat: 0,
    rep,
    party: members,
    upgrades: [...(startKit.upgrades ?? [])],
    flags: [],
    seenEvents: [],
    queuedEvent: null,
    queuedDay: null,
    landmarkUsed: [],
    seenBanter: [],
    seenVignettes: [],
    journal: [],
    lastDay: null,
    // Start in town so the first decision is how to provision.
    phase: { kind: "town" },
    stats: { eventsSeen: 0, checksPassed: 0, checksFailed: 0, foodShortDays: 0, dryDays: 0, maxHeat: 0, arrests: 0, gamesPlayed: 0, aces: 0, sos: 0 }
  };
  s.fuel = Math.min(fuel, fuelCapacity(s));
  log(s, {
    title: "The Escape Begins",
    text: `${members.map(m => `${m.name} the ${m.profession}`).join(", ")} load the van in ${stops[0].name}. Vermont is ${legs.reduce((a, l) => a + l.miles, 0).toLocaleString("en-US")} miles east.`
  });
  const decree = decreeOf(s);
  log(s, { title: `Decree ${decree.number}: ${decree.title}`, text: `${decree.text} ${decree.rule}` });
  return s;
}

// ------------------------------------------------------------------ reducer

export function applyAction(state: GameState, action: Action): GameState {
  if (state.phase.kind === "over") return state;
  const s = cloneForStep(state);
  const rng = new Rng(s.rng);
  const ok = step(s, action, rng);
  if (!ok) return state;
  s.rng = rng.state;
  return s;
}

function step(s: GameState, a: Action, rng: Rng): boolean {
  const phase = s.phase.kind;
  const atStop = phase === "town" || phase === "landmark";
  const canManage = phase === "road" || atStop;
  switch (a.type) {
    case "travel": return phase === "road" && travel(s, rng, a.play);
    case "choose": return phase === "event" && choose(s, a.choice, rng, a.play);
    case "sos": return phase === "road" && callForHelp(s);
    case "continue":
      if (s.phase.kind !== "outcome") return false;
      s.phase = { kind: s.phase.then };
      return true;
    case "setTravel":
      if (!canManage || s.travel === a.mode) return false;
      s.travel = a.mode;
      return true;
    case "useItem": return canManage && useItem(s, a.item, a.member);
    case "buy": return atStop && buy(s, a.item);
    case "sell": return atStop && sell(s, a.item);
    case "buyUpgrade": return phase === "town" && buyUpgrade(s, a.upgrade);
    case "repair": return phase === "town" && repair(s);
    case "rest": return phase === "town" && rest(s, rng);
    case "settle": return phase === "town" && settle(s);
    case "landmark": return phase === "landmark" && landmarkAction(s, a.action, rng, a.play);
    case "leaveTown":
      if (!atStop) return false;
      s.phase = { kind: "road" };
      return true;
    default:
      return false;
  }
}

