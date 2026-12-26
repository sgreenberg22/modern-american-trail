// One regime decree is in force per run. Each bends a rule, so no two trips
// play quite the same. The `rule` line states exactly what the engine does.
import type { Skill } from "../types";

export interface Decree {
  id: string;
  number: string;
  title: string;
  text: string;
  rule: string;
  /** Price multipliers. */
  gas?: number;
  food?: number;
  /** What stops pay for your things. */
  sell?: number;
  /** Food eaten per day multiplier. */
  eat?: number;
  /** Added to heat at each checkpoint. */
  checkpointHeat?: number;
  /** Added to the daily chance of a road event. */
  events?: number;
  /** Extra morale lost per road day (negative = less). */
  gloom?: number;
  /** Multiplies the cash sympathizers give you. */
  cityBonus?: number;
  /** Added to checks with these skills. */
  skill?: Partial<Record<Skill, number>>;
}

export const DECREES: Decree[] = [
  { id: "none", number: "0", title: "On Decrees", text: "The regime has decreed that there are too many decrees and suspended new ones pending a decree.", rule: "No special rules this run." },
  { id: "gas", number: "118", title: "Freedom Fuel Act", text: "Gas is now subsidized for vehicles that look unhappy about it. The van qualifies.", rule: "Gas costs 25% less. Food costs 10% more.", gas: 0.75, food: 1.1 },
  { id: "groceries", number: "204", title: "Strategic Casserole Reserve", text: "The government has released forty million emergency casseroles. The emergency was casseroles.", rule: "Food costs 25% less. Gas costs 10% more.", food: 0.75, gas: 1.1 },
  { id: "smile", number: "77", title: "Mandatory Good Mood", text: "Frowning in a moving vehicle is a moving violation. Smiles are measured with a ruler.", rule: "Persuasion +8. Checkpoints notice you a little more.", skill: { persuasion: 8 }, checkpointHeat: 1 },
  { id: "paperwork", number: "1,040", title: "Form Simplification", text: "All forms have been combined into one form. It is nine hundred pages and requires a witness with a boat.", rule: "Negotiation +10. Hacking -5.", skill: { negotiation: 10, hacking: -5 } },
  { id: "drones", number: "311", title: "Eyes on America", text: "Every citizen is assigned a drone. Yours is named Kevin, and he's new.", rule: "Hacking +10. Stealth -5.", skill: { hacking: 10, stealth: -5 } },
  { id: "budget", number: "56", title: "Checkpoint Efficiency", text: "Half the checkpoint staff were laid off to pay for a consultant, who recommended laying off half the staff.", rule: "Checkpoints raise less heat.", checkpointHeat: -3 },
  { id: "overtime", number: "57", title: "Checkpoint Overtime", text: "Guards are now paid by the suspicion. Everyone's looking a little suspicious lately.", rule: "Checkpoints raise more heat. Sympathizers give 25% more cash.", checkpointHeat: 3, cityBonus: 1.25 },
  { id: "yard-sale", number: "492", title: "Used Goods Week", text: "Buying new is unpatriotic this week. Buying used is unpatriotic next week. The nation is confused and shopping.", rule: "Stops pay 40% more for what you sell.", sell: 1.4 },
  { id: "portions", number: "86", title: "Freedom Portions", text: "All restaurant servings must be visible from space. Leftovers are now classified as infrastructure.", rule: "The party eats 12% less food.", eat: 0.88 },
  { id: "radio", number: "13", title: "One Song", text: "Radio stations may play any song they like, provided it is the one song.", rule: "A bit more morale lost on the road. Persuasion and negotiation +5, out of shared suffering.", gloom: 1, skill: { persuasion: 5, negotiation: 5 } },
  { id: "potholes", number: "404", title: "Heritage Potholes", text: "Potholes over ten years old are now protected landmarks. Several have plaques. One has a docent.", rule: "Mechanical +10.", skill: { mechanical: 10 } },
  { id: "holiday", number: "365", title: "Every Day Is Liberty Day", text: "Every day is a national holiday, so nothing is open and everyone is outside with sparklers.", rule: "More happens on the road. Sympathizers give 25% more cash.", events: 0.12, cityBonus: 1.25 },
  { id: "quiet", number: "7", title: "National Quiet Week", text: "Silence has been declared the official sound. Enforcement is by megaphone.", rule: "Less happens on the road. Stealth +5.", events: -0.12, skill: { stealth: 5 } },
  { id: "bootstraps", number: "1,776", title: "Self-Reliance Quota", text: "Citizens must do three things a day the hard way. Inspectors accept photos.", rule: "Survival +10. Medical -5.", skill: { survival: 10, medical: -5 } },
  { id: "uniform", number: "90", title: "Uniform Uniforms", text: "To cut costs, all uniforms are now the same uniform. A mall guard arrested a general on Tuesday.", rule: "Intimidation and stealth +8.", skill: { intimidation: 8, stealth: 8 } }
];
