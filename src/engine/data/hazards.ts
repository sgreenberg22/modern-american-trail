// Things in the road. Dodge them by hand in the driving game, or let the odds decide.
import type { Region } from "../types";

export interface Hazard {
  id: string;
  title: string;
  warning: string;
  /** What fills the road in the minigame. */
  props: ("coal" | "pothole" | "drone" | "cow" | "cone" | "tumbleweed")[];
  regions?: Region[];
  success: string;
  failure: string;
  /** Van damage if it goes badly. */
  van: number;
  morale?: number;
}

export const HAZARDS: Hazard[] = [
  { id: "coal-convoy", title: "Coal Convoy Ahead", warning: "Nine lifted trucks in formation, each one smoking on purpose.", props: ["coal", "coal", "pothole"], regions: ["south", "plains", "mountain", "midwest"], van: 9, morale: 3,
    success: "You threaded nine coal rollers. The last driver looked personally hurt.", failure: "The convoy boxed you in and exhaled. The van is now a charcoal drawing of a van." },
  { id: "heritage-potholes", title: "Historic Pothole District", warning: "The sign says the potholes are load-bearing.", props: ["pothole", "pothole", "cone"], van: 12,
    success: "You missed every pothole, including the one with a gift shop.", failure: "You found the pothole with the plaque. The plaque is now under the van." },
  { id: "drone-parade", title: "Low-Flying Drones", warning: "A training exercise. The drones are the ones being trained.", props: ["drone", "drone", "cone"], van: 8, morale: 2,
    success: "You slalomed through the drones. One of them clapped, somehow.", failure: "A drone landed on the windshield and played its onboarding video." },
  { id: "loose-cattle", title: "Undocumented Cattle", warning: "A herd has wandered off without papers and is standing in the road about it.", props: ["cow", "cow", "tumbleweed"], regions: ["mountain", "plains", "midwest"], van: 9,
    success: "You wove through the herd. The cows appreciated the discretion.", failure: "You stopped for one cow. The others took it as an invitation to lean." },
  { id: "eternal-construction", title: "Eternal Road Work", warning: "Cones since 2009. Nobody has ever seen a worker.", props: ["cone", "cone", "pothole"], van: 7, morale: 2,
    success: "You cleared four miles of cones and briefly understood them.", failure: "You took out eleven cones. They have already been replaced." },
  { id: "flag-truck", title: "Oversize Flag", warning: "A flatbed is hauling a flag so large it needs its own escort and lane.", props: ["coal", "cone", "drone"], van: 9,
    success: "You slipped past while the flag was turning left, which takes a while.", failure: "The flag draped over the van for six miles. You drove by hymn." },
  { id: "tumble-pamphlets", title: "Pamphlet Tumbleweeds", warning: "A regime print shop lost its roof. Bales of pamphlets are rolling across the interstate.", props: ["tumbleweed", "tumbleweed", "pothole"], regions: ["mountain", "plains", "northwest"], van: 7, morale: 3,
    success: "You dodged the entire second printing.", failure: "Every vent in the van is now packed with a leaflet about posture." },
  { id: "toll-chase", title: "Mobile Toll Booth", warning: "The toll booth is on a trailer. The trailer is speeding up.", props: ["coal", "cone", "pothole"], regions: ["south", "east", "midwest"], van: 8, morale: 2,
    success: "You outran the toll booth. It's mailing you a bill, out of respect.", failure: "The toll booth caught you. It gave exact change and a scuff down one side." },
  { id: "leaf-peepers", title: "Leaf Peeper Swarm", warning: "Forty rental cars, all braking for the same maple.", props: ["cone", "cow", "pothole"], regions: ["east", "northwest"], van: 7,
    success: "You passed forty rentals without once saying what you were thinking.", failure: "A rental reversed into you for a better angle on a birch." }
];
