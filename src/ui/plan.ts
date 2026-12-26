// "Fill up for the next stretch": works out the food and gas to buy so nobody
// has to do arithmetic at the counter. Uses the same rules as buying by hand.
import {
  applyAction, cantBuy, expectedMilesPerDay, foodPerDay, fuelCapacity, milesToNextGas, milesToNextTown, currentStop, TRAVEL, VAN, type Action, type GameState
} from "../engine";

export interface Needs { food: number; gas: number; days: number }
export function needsForNextStretch(s: GameState): Needs {
  const miles = milesToNextGas(s);
  // Stock food in cities to last to the next city, where it's cheap; landmarks only have to top it up.
  const foodMiles = currentStop(s).kind === "paradise" ? milesToNextTown(s) : miles;
  const days = Math.ceil((foodMiles / Math.max(1, expectedMilesPerDay(s))) * 1.15) + 1;
  return { days, food: Math.ceil(days * foodPerDay(s) + 4), gas: Math.min(fuelCapacity(s), Math.ceil((miles / VAN.mpg) * TRAVEL[s.travel].fuel * 1.12 + 2)) };
}

export function stockUpPlan(s: GameState): { actions: Action[]; cost: number; short: boolean } {
  const need = needsForNextStretch(s);
  const actions: Action[] = [];
  let cur = s;
  const tryBuy = (item: string) => {
    if (cantBuy(cur, item)) return false;
    const a: Action = { type: "buy", item };
    cur = applyAction(cur, a);
    actions.push(a);
    return true;
  };
  for (let i = 0; i < 40; i++) {
    if (cur.fuel < need.gas && tryBuy("gas")) continue;
    if (cur.food < need.food && tryBuy("rations")) continue;
    break;
  }
  return { actions, cost: s.money - cur.money, short: cur.fuel < need.gas - 2.5 || cur.food < need.food };
}
