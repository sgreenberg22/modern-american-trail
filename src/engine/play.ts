// Minigame results. The UI plays the game and hands back a score from 0 to 1;
// everything that follows is decided here, so runs stay deterministic.
import { PLAY } from "./config";
import type { Rng } from "./rng";
import type { Delta, GameId, GameState } from "./types";
import { addHeat, clamp, round1 } from "./util";

export interface CheckResult { success: boolean; ace: boolean }

/**
 * Rolls a check. The roll always happens, played or not, so a bad minigame
 * leaves you exactly where skipping it would have: on the dice.
 */
export function resolveCheck(s: GameState, rng: Rng, odds: number, play?: number): CheckResult {
  const rolled = rng.float() * 100 < odds;
  if (play === undefined || !Number.isFinite(play)) return { success: rolled, ace: false };
  const ace = play >= PLAY.ace;
  s.stats.gamesPlayed += 1;
  if (ace) s.stats.aces += 1;
  return { success: rolled || play >= PLAY.pass, ace };
}

/** The bonus for playing very well. Small, and different for each game. */
export function applyAce(s: GameState, game: GameId, deltas: Delta[]) {
  for (const m of s.party) if (m.alive) m.morale = clamp(m.morale + 4, 0, 100);
  switch (game) {
    case "stash":
    case "talk": {
      const before = s.heat;
      addHeat(s, -10);
      if (s.heat !== before) { deltas.push({ label: "Heat", value: s.heat - before }); break; }
      s.money += 20;
      deltas.push({ label: "Money", value: 20, unit: "$" });
      break;
    }
    case "scavenge":
      s.food = round1(s.food + 8);
      deltas.push({ label: "Food", value: 8 });
      break;
    case "patch": {
      const before = s.van;
      s.van = clamp(s.van + 10, 0, 100);
      if (s.van !== before) deltas.push({ label: "Van", value: s.van - before });
      break;
    }
    case "dodge": break; // bonus miles are added in day.ts
  }
  deltas.push({ label: "Flawless", value: 1, unit: "tag" });
}
