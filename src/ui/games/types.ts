import type { GameId, Hazard } from "../../engine";

/** A minigame waiting to be played. `finish` gets the score, or undefined to roll the dice instead. */
export interface MiniRequest {
  game: GameId;
  odds: number;
  /** Someone in the party is good at this, which makes the game easier. */
  skilled: string | null;
  hazard?: Hazard;
  finish: (score?: number) => void;
}

export const GAME_INFO: Record<GameId, { title: string; how: string; perk: string; seconds: number }> = {
  dodge: { title: "Take the Wheel", how: "Slide your thumb left and right to steer. Miss everything you can.", perk: "leaves you more room between obstacles", seconds: 20 },
  stash: { title: "Beat the Beagle", how: "Hide contraband where it fits. Leave regime-approved items on the dash. The beagle walks faster when you're wrong.", perk: "gives you more time before the beagle arrives", seconds: 30 },
  scavenge: { title: "What's in the Box", how: "Watch for crates that rattle and tap them. Quiet ones are hats.", perk: "makes the good crates rattle more often", seconds: 20 },
  talk: { title: "Talk Your Way Past", how: "Four questions. Pick the reply that keeps suspicion down before the timer runs out.", perk: "crosses out the worst reply", seconds: 30 },
  patch: { title: "Patch the Van", how: "Match each part to its outline: same teeth, same hole.", perk: "leaves fewer parts to choose from", seconds: 25 }
};
