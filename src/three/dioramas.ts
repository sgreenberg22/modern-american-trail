// The 15 major stops as tabletop dioramas. Each one puts its joke in the
// middle, the useful buildings around it, and a tappable spot on each.
import { at, ball, box, cone, cyl, roof, type Part } from "./geo";
import { house, parts, person, pine, tree, type ModelName } from "./models";

export type SpotId = "shop" | "garage" | "rest" | "talk" | "scavenge" | "work" | "layLow" | "motel";
export interface SignDef { text: string; p: [number, number, number]; w: number; h: number; ry?: number; bg?: string; fg?: string }
export interface Diorama { ground: string; edge: string; parts: Part[]; signs: SignDef[]; spots: Partial<Record<SpotId, [number, number, number]>> }

const put = (n: ModelName, x: number, z: number, ry = 0, s = 1) => at(parts(n), x, 0, z, ry, s);
const GREEN = "#0b6b4f", BROWN = "#6b4423", WHITE = "#ffffff", YELLOW = "#ffc72c", INK = "#23282b", RED = "#c8372d";

const road = (z = 3.2): Part[] => [box("#5a6065", 0, 0.01, z, 15, 0.04, 2.3), ...[-6, -4, -2, 0, 2, 4, 6].map(x => box("#f4e9b8", x, 0.045, z, 1, 0.02, 0.12))];
/** Every safe city has a market, a garage and a safe house, in the same places so they're easy to find. */
const paradise = (): Part[] => [...road(), ...put("store", -4.8, -0.6, 0.25, 0.95), ...put("garage", 4.9, -0.4, -0.3, 0.95), ...put("home", 3.6, -4.3, -0.15, 0.95)];
const paradiseSpots = { shop: [-4.8, 2.6, -0.6], garage: [4.9, 2.5, -0.4], rest: [3.6, 3, -4.3] } as Diorama["spots"];
const hostile = (): Part[] => [...road(), ...put("gas", -4.9, -0.2, 0.25, 0.95), ...put("motel", 4.7, -3.6, -0.3, 0.85)];
const hostileSpots = { shop: [-4.9, 3, -0.2], motel: [4.7, 2.5, -3.6] } as Diorama["spots"];
const skyline = (cs: string[], x0: number, z: number, seed = 3): Part[] => cs.flatMap((c, i) => {
  const h = 2.4 + ((i * seed) % 5) * 0.75, x = x0 + i * 1.15;
  return [box(c, x, 0, z - (i % 2) * 0.6, 1, h, 1), ...[0, 1, 2, 3].map(k => box("#ffe9a8", x - 0.22 + (k % 2) * 0.44, 0.6 + Math.floor(k / 2) * 0.9, z - (i % 2) * 0.6 + 0.51, 0.24, 0.4, 0.02))];
});
const man = (shirt: string, hat?: "cap" | "straw" | "trooper") => person({ shirt, pants: "#4c5a68", skin: "#e4b48a", hat, hair: hat ? undefined : "#54331f" });

export const DIORAMAS: Record<string, Diorama> = {
  portland: { ground: "#7fae6b", edge: "#5d8450", spots: paradiseSpots,
    parts: [...paradise(), ...[-6, -3.2, -1.6, 0.8, 6.3].flatMap((x, i) => at(pine("#2f6b4c", 1.1 + (i % 3) * 0.25), x, 0, -5.4 + (i % 2) * 0.7)),
      ...put("stand", -1.7, -2.4, 0.3), ...put("stand", 0.9, -2.8, -0.2), ...put("volunteer", 0.2, -0.6),
      // the heron mural, with its scarf
      box("#e8dfc8", -0.6, 0, -5, 3.4, 2.7, 0.4), box("#5f8fa8", -0.4, 0.9, -4.78, 0.7, 0.9, 0.05), box("#5f8fa8", -0.2, 1.6, -4.78, 0.16, 0.7, 0.05), box("#e9a23b", 0.15, 2.15, -4.78, 0.6, 0.1, 0.05), box(RED, -0.2, 1.75, -4.75, 0.36, 0.14, 0.05),
      // bikes, naturally
      ...[-2.6, -1.9, -1.2].flatMap(x => [cyl(INK, x, 0.3, 0.9, 0.28, 0.05, 0.28, Math.PI / 2), cyl(INK, x + 0.45, 0.3, 0.9, 0.28, 0.05, 0.28, Math.PI / 2), box("#3b9b7a", x + 0.2, 0.5, 0.92, 0.5, 0.06, 0.06)])],
    signs: [{ text: "Keep Portland Leaving", p: [-0.6, 3.15, -4.9], w: 3.2, h: 0.8, bg: GREEN, fg: WHITE }, { text: "Co-op: Step 1 of 40", p: [-4.6, 2.05, 0.45], w: 2.2, h: 0.6, ry: 0.25 }] },
  seattle: { ground: "#78a583", edge: "#527a61", spots: paradiseSpots,
    parts: [...paradise(), ...skyline(["#7c99a8", "#5f7f92", "#90a9b5"], -3.6, -5),
      cyl(WHITE, 0.7, 0, -4.2, 0.22, 4.4, 0.14), cyl(WHITE, 0.7, 0, -4.2, 0.65, 1.6, 0.15), cyl("#e8a33d", 0.7, 4.3, -4.2, 0.35, 0.25, 1.05), cyl(WHITE, 0.7, 4.55, -4.2, 1.05, 0.2, 0.4), cone(WHITE, 0.7, 4.75, -4.2, 0.1, 1),
      cyl("#7a5438", -0.7, 0, -0.9, 0.5, 0.95, 0.65), cyl(WHITE, -0.7, 0.95, -0.9, 0.7, 0.12), ball("#8d6a4b", -0.7, 1.05, -0.9, 0.55, 0.25), box("#e8dfc8", -0.7, 0.3, -0.37, 0.75, 0.4, 0.1),
      ...put("elder", 1.4, -0.5, -0.4), ...at(pine("#2f6b4c", 1.3), 6.6, 0, -2.8), ...at(pine("#2f6b4c", 1.6), -6.6, 0, -3.6)],
    signs: [{ text: "You're Safe Here", p: [1.9, 1.9, -0.6], w: 1.9, h: 0.9, ry: -0.3, bg: WHITE, fg: GREEN }, { text: "Rain: Free. Coffee: Strong.", p: [-4.6, 2.05, 0.45], w: 2.2, h: 0.6, ry: 0.25 }] },
  boise: { ground: "#c9b071", edge: "#a08a52", spots: { ...hostileSpots, talk: [2.4, 2.2, 0.6], scavenge: [-3.4, 2, -4.4], work: [3.2, 1.6, -4.2], layLow: [6.2, 1.7, 0.2] },
    parts: [...hostile(), ...put("bonfire", 0.3, -1.9, 0, 1.35), ...put("farmer", 2.4, 0.6, -0.4),
      // the bleachers. Saturday is sold out.
      ...[0, 1, 2, 3].flatMap(i => [box("#aab3b8", 0.4, i * 0.5, -3.9 - i * 0.55, 5, 0.12, 0.6), ...[0, 1, 2, 3, 4, 5].flatMap(k => ((i + k) % 3 ? at(man(["#b34a3a", "#3f6fa0", "#6c8a4f", "#e9c46a"][(i + k) % 4], k % 2 ? "cap" : "straw"), -1.8 + k * 0.88, i * 0.5 + 0.12, -3.9 - i * 0.55, 0, 0.55) : []))]),
      ...put("crates", -3.6, -4.4, 0.4), ...put("books", -1.6, -0.6, 0.4, 1.1), ...put("cones", 6, 0.4, 0, 0.7)],
    signs: [{ text: "Book Burning Sat 7PM. Sold Out!", p: [0.4, 3.3, -6.1], w: 4.6, h: 1.1, bg: RED, fg: WHITE }, { text: "Kindling: By The Library Card", p: [-4.7, 3.35, 0.9], w: 2.9, h: 0.65, ry: 0.25, bg: YELLOW, fg: INK }] },
  helena: { ground: "#9fae7c", edge: "#74805a", spots: { ...hostileSpots, talk: [1.9, 2.1, 0.7], scavenge: [-3.2, 1.9, -4], work: [0.2, 4.4, -2], layLow: [6.3, 2.4, 0.2] },
    parts: [...hostile(), ...[-5.8, -2.9, 2.2, 5.8].flatMap((x, i) => [cone("#7d8a8f", x, 0, -7, 2.2, 3.2 + (i % 2)), cone(WHITE, x, 2.1 + (i % 2) * 0.6, -7, 0.78, 1.15 + (i % 2) * 0.42)]),
      // every light pole has cameras; every camera has manners
      ...[[0.2, -2], [-2.2, -1], [3, -1.6], [-1.2, -4.4], [6.3, 0.2]].flatMap(([x, z], i) => [cyl(INK, x, 0, z, 0.08, 3.4), ...[0, 1, 2, 3].flatMap(k => { const a = k * 1.57 + i; return [box("#dfe5e6", x + Math.cos(a) * 0.45, 2.9 - (k % 2) * 0.5, z + Math.sin(a) * 0.45, 0.6, 0.26, 0.26, -a), ball(RED, x + Math.cos(a) * 0.8, 3.03 - (k % 2) * 0.5, z + Math.sin(a) * 0.8, 0.1)]; })]),
      ...put("elder", 1.9, 0.7, -0.3), ...put("crates", -3.4, -4, 0.2)],
    signs: [{ text: "Thank You For Your Cooperation", p: [0.2, 1.5, -1.85], w: 2.3, h: 0.8, bg: WHITE, fg: INK }, { text: "Free Wi-Fi (Monitored)", p: [4.5, 2, -2.7], w: 2.2, h: 0.6, ry: -0.3, bg: YELLOW, fg: INK }, { text: "Smile, 10,000 Of Us Are", p: [-3.1, 4.4, -6], w: 3.4, h: 0.9 }] },
  bismarck: { ground: "#d2c07c", edge: "#a99a5c", spots: { ...hostileSpots, talk: [0.6, 2.1, 0.8], scavenge: [6.3, 1.9, -0.2], work: [-0.4, 1.9, -1.4], layLow: [-6.2, 2.6, -4.2] },
    parts: [...hostile(),
      // the Great Wall: eleven miles long, four feet tall
      ...Array.from({ length: 13 }, (_, i) => box(i % 2 ? "#b9b0a0" : "#aaa192", -6.6 + i * 1.1, 0, -1.6 + Math.sin(i * 0.8) * 0.25, 1.12, 0.85, 0.45)), ...Array.from({ length: 13 }, (_, i) => box("#c8c0b1", -6.6 + i * 1.1, 0.85, -1.6 + Math.sin(i * 0.8) * 0.25, 0.5, 0.2, 0.5)),
      ...put("cow", 1.8, -1.2, 0.2, 0.85), // has crossed it
      ...put("store", -0.6, -4.6, 0, 1.05), ...put("militia", 0.6, 0.8, 0.2), ...put("crates", 6, -0.3, 0.2), ...put("barn", -5.4, -4.6, 0.3, 0.8)],
    signs: [{ text: "Great Wall of North Dakota", p: [-0.4, 3, -3.4], w: 4.4, h: 0.95, bg: RED, fg: WHITE }, { text: "Gift Shop", p: [-0.6, 2.05, -3.55], w: 2.2, h: 0.55, bg: YELLOW, fg: INK }, { text: "Do Not Step Over", p: [3.4, 1.55, -1.25], w: 1.7, h: 0.6, bg: WHITE, fg: RED }] },
  minneapolis: { ground: "#8ab487", edge: "#5f8a64", spots: paradiseSpots,
    parts: [...paradise(), ...skyline(["#6f8fae", "#8aa3b4", "#54748f", "#9bb0bb"], -3.6, -5.1, 2),
      // a skyway, because the outside is optional
      box("#cfe8ee", -1.9, 1.7, -4.6, 3.6, 0.6, 0.6), box(WHITE, -1.9, 2.3, -4.6, 3.7, 0.12, 0.7), cyl("#5aa7cc", 0.8, 0.02, -1.6, 1.7, 0.06), box("#8b5c38", 0.8, 0.06, -0.5, 0.4, 0.12, 1.4), box("#e07a3c", 0.6, 0.12, -2, 1.3, 0.22, 0.45),
      ...put("tables", -1.7, -0.9, 0.2), ...put("volunteer", -1.9, -1.8), ...put("woman", -0.8, 0.2, 0.3)],
    signs: [{ text: "Hot Dish Is A Right", p: [-1.7, 2.1, -1.4], w: 2.4, h: 0.7, bg: GREEN, fg: WHITE }, { text: "Committee Meeting: Now", p: [-4.6, 2.05, 0.45], w: 2.2, h: 0.6, ry: 0.25 }] },
  madison: { ground: "#8fbf72", edge: "#678f52", spots: paradiseSpots,
    parts: [...paradise(), box("#f4f1e6", 0, 0, -4.7, 3.8, 1.5, 1.6), box("#f4f1e6", 0, 1.5, -4.7, 1.5, 0.8, 1.5), cyl("#f4f1e6", 0, 2.3, -4.7, 0.65, 0.6), ball("#dfe6e4", 0, 2.9, -4.7, 0.7, 1), cyl("#e6bd3c", 0, 3.5, -4.7, 0.06, 0.6),
      // the curd
      ...at([roof("#ffc72c", 0, 0, 0, 1.6, 0, 0), box("#ffc72c", 0, 0, 0, 1.9, 1, 1.2), box("#e8ad1c", 0, 1, 0, 1.92, 0.05, 1.22), ball("#e8ad1c", -0.5, 0.6, 0.55, 0.2), ball("#e8ad1c", 0.3, 0.35, 0.57, 0.15), ball("#e8ad1c", 0.6, 0.72, 0.57, 0.12)], -0.6, 0, -1.6, 0.25, 1.15),
      ...put("stand", 1.8, -1.9, -0.3), ...put("cow", 2.6, 0.5, -0.5, 0.75), ...at(tree("#5d9a4a", 1.1), -3, 0, -4.4), ...at(tree("#5d9a4a", 1), 6.6, 0, -3)],
    signs: [{ text: "Cheese Curd Collective", p: [-0.6, 1.95, -0.85], w: 2.8, h: 0.7, bg: YELLOW, fg: INK }, { text: "Squeaks: Yes", p: [-4.6, 2.05, 0.45], w: 2.2, h: 0.6, ry: 0.25 }] },
  chicago: { ground: "#8fae8c", edge: "#64856a", spots: paradiseSpots,
    parts: [...paradise(), ...skyline(["#4b5a68", "#7b8c97", "#39495a", "#90a0a8", "#5c6d7a"], -4, -5.5, 4), box("#262e38", -1.7, 0, -5.4, 1, 5.4, 1), box("#262e38", -1.95, 5.4, -5.4, 0.06, 1, 0.06), box("#262e38", -1.45, 5.4, -5.4, 0.06, 1, 0.06),
      // the El
      ...[-3.5, -1.2, 1.1, 2.6].map(x => box("#5c6b6f", x, 0, -2.6, 0.16, 1.5, 0.9)), box("#5c6b6f", -0.6, 1.5, -2.6, 7.4, 0.14, 1), box("#dfe5e6", -1, 1.66, -2.6, 2.6, 0.75, 0.75), box("#2f6fa8", -1, 1.9, -2.2, 2.62, 0.14, 0.02), box("#dfe5e6", 1.7, 1.66, -2.6, 2.6, 0.75, 0.75), box("#2f6fa8", 1.7, 1.9, -2.2, 2.62, 0.14, 0.02), box("#8fb3bf", -1, 2.08, -2.21, 2.3, 0.24, 0.02), box("#8fb3bf", 1.7, 2.08, -2.21, 2.3, 0.24, 0.02),
      // dibs
      box("#e9e2cf", -1.6, 0, 1.3, 0.5, 0.06, 0.5), box(RED, 0.3, 0, 1.1, 0.45, 0.4, 0.06), box(RED, 0.3, 0.38, 1.3, 0.45, 0.06, 0.45), box(WHITE, 1.4, 0, 1.2, 0.5, 0.8, 0.5), ...put("cones", -0.6, 1.2, 0, 0.55),
      cyl("#d8a04a", -0.4, 0.02, -0.5, 1, 0.35, 1.08), cyl(RED, -0.4, 0.36, -0.5, 0.98, 0.06), ...put("chef", 0.9, -0.4)],
    signs: [{ text: "Sanctuary: No Papers, No Ketchup", p: [-0.6, 3.3, -2.5], w: 4.4, h: 0.9, bg: GREEN, fg: WHITE }, { text: "Dibs", p: [1.4, 1.15, 1.2], w: 0.9, h: 0.45, bg: YELLOW, fg: INK }] },
  indianapolis: { ground: "#b8b98a", edge: "#8d8e62", spots: { ...hostileSpots, talk: [1.8, 2.1, 0.9], scavenge: [6.2, 1.9, -0.2], work: [-0.3, 4.8, -3.4], layLow: [-5.8, 2.6, -4.4] },
    parts: [...hostile(), box("#e9e4d6", -0.3, 0, -3.8, 5, 2.1, 2.2), roof("#4d5c66", -0.3, 2.1, -3.8, 5.4, 1.4, 2.7), box("#e9e4d6", -0.3, 0, -2.5, 1.2, 3.9, 1), cone("#4d5c66", -0.3, 3.9, -2.5, 0.85, 1.7), box("#e6bd3c", -0.3, 5.5, -2.5, 0.1, 0.9, 0.1), box("#e6bd3c", -0.3, 5.95, -2.5, 0.55, 0.1, 0.1),
      // the jumbotron
      box(INK, -2.4, 1.1, -2.6, 1.8, 1.1, 0.16), box(INK, 1.8, 1.1, -2.6, 1.8, 1.1, 0.16), ...[-1.5, -0.3, 0.9].map(x => box("#8b5c38", x, 0, -0.6, 0.9, 0.4, 0.4)), ...put("preacher", 1.8, 0.9, -0.2), ...put("crates", 6, -0.2, 0.3), ...put("barn", -5.6, -4.6, 0.4, 0.7)],
    signs: [{ text: "Today's Sermon Brought To You By", p: [-2.4, 1.66, -2.5], w: 1.7, h: 0.95, bg: "#20344f", fg: WHITE }, { text: "Low-Rate Auto Loans", p: [1.8, 1.66, -2.5], w: 1.7, h: 0.95, bg: "#20344f", fg: YELLOW }, { text: "Pews: Platinum Members Only", p: [-0.3, 0.72, -0.35], w: 2.6, h: 0.5, bg: WHITE, fg: INK }] },
  louisville: { ground: "#8dbb66", edge: "#678c48", spots: { ...hostileSpots, talk: [-1.9, 2.1, 0.9], scavenge: [6.1, 2.4, -0.4], work: [1.2, 5.6, -0.6], layLow: [-6, 2.4, -4.2] },
    parts: [...road(0), ...road(0).map(p => ({ ...p, p: [p.p[2] * 0 + 1.2, p.p[1], p.p[0]] as [number, number, number], s: [p.s[2], p.s[1], p.s[0]] as [number, number, number] })).filter(p => p.s[2] > 2), ...put("gas", -4.9, -2.6, 0.25, 0.95), ...put("motel", 4.9, -4.4, -0.3, 0.85),
      // the buckle. Traffic goes through the hole in the middle.
      ...[-1, 1].map(k => box("#d9a92e", 1.2 + k * 2.1, 0, -0.6, 0.8, 5, 0.6)), box("#d9a92e", 1.2, 4.3, -0.6, 5, 0.8, 0.6), box("#b98a1e", 1.2, 4.42, -0.27, 4.4, 0.5, 0.06), ball("#f3cf63", -0.9, 4.7, -0.3, 0.26), ball("#f3cf63", 3.3, 4.7, -0.3, 0.26), box("#f3cf63", 1.2, 2.5, -0.45, 0.24, 2, 0.24, 0, 0.25), box("#7a4a2a", -5.2, 1.6, -1.4, 11, 1.5, 0.12, -0.12), box("#7a4a2a", 6.3, 1.6, -0.75, 4.4, 1.5, 0.12, 0.1),
      ...put("elder", -1.9, 1.8, 0.2), cyl("#8b5c38", 5.9, 0, 0.9, 0.5, 0.9), cyl("#8b5c38", 6.6, 0, 0.4, 0.5, 0.9), cyl("#8b5c38", 6.2, 0.9, 0.6, 0.5, 0.9), ...put("dog", 5.1, 1.6, -0.6, 0.8), ...put("church", -5.8, -5.2, 0.3, 0.75)],
    signs: [{ text: "Bible Belt Checkpoint", p: [1.2, 4.72, -0.2], w: 3.6, h: 0.62, bg: "#8a5f10", fg: WHITE }, { text: "Tuck In Your Shirt", p: [3.9, 1.6, 0.9], w: 1.7, h: 0.6, bg: YELLOW, fg: INK }] },
  charleston: { ground: "#7e9a62", edge: "#566d42", spots: { ...hostileSpots, talk: [1.7, 2.1, 1], scavenge: [-3.2, 2.7, -4.6], work: [6.3, 2.4, 0], layLow: [2.6, 3, -5.2] },
    parts: [...hostile(), ...[-6.4, -3, 0.6, 4].flatMap((x, i) => [ball(["#4f7446", "#5f8450", "#466a3f", "#567c4a"][i], x, 0, -7.2, 2.7, 1.1)]),
      ...at(parts("coalTruck"), -0.6, 0.9, -1.8, 0.35, 1.05), cyl("#8d8a80", -0.6, 0, -1.8, 2.1, 0.9, 1.9), // on a plinth, in the town square
      ...put("store", -3, -4.8, 0.15, 0.85), ...put("man", 1.7, 1, -0.2), ...put("tent", 2.5, -5, -0.1, 0.8), ...at(parts("pickup"), 6.2, 0, 0, -1.3, 0.8), cyl("#33363a", 3, 0, -1.4, 0.8, 0.7, 0.1)],
    signs: [{ text: "Coal Rolling Capital", p: [-0.6, 0.55, 0.25], w: 2.7, h: 0.6, bg: INK, fg: YELLOW }, { text: "Rollin' Clean Car Wash", p: [6.2, 1.9, 0.7], w: 2, h: 0.65, ry: -0.25, bg: "#2f6fa8", fg: WHITE }, { text: "Air Quality: Character Building", p: [2.6, 2.7, -3.9], w: 3, h: 0.7, bg: WHITE, fg: INK }] },
  richmond: { ground: "#93b56c", edge: "#6b8a4b", spots: { ...hostileSpots, talk: [1.6, 2.1, 0.9], scavenge: [6.3, 1.9, -0.2], work: [-1.7, 2.2, -0.6], layLow: [-6, 2.8, -4.4] },
    parts: [...hostile(), ...[-3.6, -1.2, 1.2, 3.4].flatMap((x, i) => at(parts("statue"), x, 0, -4.3 + (i % 2) * 0.5, (i - 1.5) * 0.15, 0.95)), ...[-2.4, 0, 2.3].flatMap(x => at(parts("stand"), x, 0, -2.6, 0, 0.7)),
      ...put("hats", -1.7, -0.4, 0, 1.4), ...put("tricorn", 1.6, 0.9, -0.2), ...put("crates", 6, -0.2, 0.3), ...at(tree("#4f8a45", 1.2), -6, 0, -4.4), ...at(tree("#4f8a45", 1), 6.8, 0, -2)],
    signs: [{ text: "Statue Every Mile, Hat Every Statue", p: [0, 3.5, -5.2], w: 5.4, h: 0.95, bg: BROWN, fg: WHITE }, { text: "Same Hat", p: [-2.4, 1.75, -2.2], w: 1.2, h: 0.42, bg: YELLOW, fg: INK }, { text: "Also Same Hat", p: [0, 1.75, -2.2], w: 1.2, h: 0.42, bg: YELLOW, fg: INK }, { text: "Hat", p: [2.3, 1.75, -2.2], w: 1.2, h: 0.42, bg: YELLOW, fg: INK }] },
  baltimore: { ground: "#8bb39a", edge: "#5f8b76", spots: paradiseSpots,
    parts: [...paradise(), ...["#c8553d", "#e9c46a", "#5a9aa8", "#d98a6a", "#8fae72", "#b5577a"].flatMap((c, i) => at([...house(1.05, 2, 1.2, c, "#5a4a42", "#ffffff"), box(WHITE, 0, 0, 0.75, 0.6, 0.25, 0.4)], -3.3 + i * 1.08, 0, -5)),
      cyl("#4f9ec4", 0.2, 0.02, -1.8, 2.1, 0.05), box("#a7452f", 0.2, 0.1, -2.1, 2.2, 0.45, 0.8), box(WHITE, -0.1, 0.55, -2.1, 0.9, 0.55, 0.6), cyl("#c9d2d6", 0.8, 0.55, -2.1, 0.05, 1.8), ball(YELLOW, 0.8, 2.4, -2.1, 0.12),
      // the crab
      ball("#d9522f", -0.2, 0.55, 0.4, 0.55, 0.6, 1.3), ball("#d9522f", -1.1, 0.8, 0.65, 0.28), ball("#d9522f", 0.7, 0.8, 0.65, 0.28), box("#d9522f", -0.95, 0.4, 0.5, 0.5, 0.14, 0.14, 0, -0.5), box("#d9522f", 0.55, 0.4, 0.5, 0.5, 0.14, 0.14, 0, 0.5), ball(INK, -0.4, 0.95, 0.65, 0.08), ball(INK, 0, 0.95, 0.65, 0.08)],
    signs: [{ text: "Welcome, Hon", p: [0.2, 3.7, -4.9], w: 3, h: 0.9, bg: GREEN, fg: WHITE }, { text: "WHON Pirate Radio", p: [-0.1, 1.45, -1.75], w: 1.5, h: 0.42, bg: YELLOW, fg: INK }] },
  philadelphia: { ground: "#93b27f", edge: "#6a8959", spots: paradiseSpots,
    parts: [...paradise(), box("#a8503a", -0.3, 0, -4.9, 4.4, 1.7, 1.5), roof("#5a5550", -0.3, 1.7, -4.9, 4.6, 0.7, 1.8), box("#a8503a", -0.3, 0, -4.8, 1, 2.8, 1), box(WHITE, -0.3, 2.8, -4.8, 0.8, 0.8, 0.8), cone("#5a5550", -0.3, 3.6, -4.8, 0.5, 1.2),
      // a bell with some history
      ...[-0.8, 0.8].map(x => box("#7a5438", -0.3 + x, 0, -1.7, 0.18, 1.9, 0.18)), box("#7a5438", -0.3, 1.85, -1.7, 2.1, 0.25, 0.3), cyl("#a8763a", -0.3, 0.65, -1.7, 0.72, 1.15, 0.36), box("#4e3216", -0.12, 0.66, -1.03, 0.05, 0.75, 0.05, 0, 0.12),
      ...put("stand", 1.9, -1.4, -0.3), ...put("tricorn", 0.8, 0.1, -0.2), ...put("woman", -1.9, 0.1, 0.4)],
    signs: [{ text: "First Amendment Readings Hourly", p: [-0.3, 2.65, -1.6], w: 2.9, h: 0.75, bg: GREEN, fg: WHITE }, { text: "Pretzels & Due Process", p: [1.9, 2, -0.75], w: 1.7, h: 0.5, ry: -0.3, bg: YELLOW, fg: INK }] },
  vermont: { ground: "#7fc060", edge: "#5a9144", spots: {},
    parts: [...road(), ...[-6.2, -3.4, 0, 3.4, 6.2].map((x, i) => ball(["#5da04a", "#6fb355", "#4f9242", "#69ad50", "#579a47"][i], x, 0, -7, 2.6, 0.9)),
      ...at(parts("church"), 3.4, 0, -3.4, -0.2, 1.05), ...["#e8762c", "#f0a92c", "#d9472c", "#e8762c", "#f0a92c", "#d9472c", "#f0a92c"].flatMap((c, i) => at(tree(c, 1.1 + (i % 3) * 0.2), [-6.4, -4.8, -2.6, 0.6, 1.9, 5.6, 6.8][i], 0, [-3, -4.6, -5, -5.3, -4.6, -4.8, -2.2][i])),
      ...put("barn", -4.4, -2, 0.35, 0.85), ...put("cow", -2, -1.6, 0.4, 0.8), ...put("volunteer", 1.4, 0.7, -0.2), ...put("elder", 2.4, 0.9, -0.4), ...put("tables", 0.2, -0.6, 0.1, 0.9)],
    signs: [{ text: "Welcome. Nobody Here Will Ask You Anything", p: [-0.4, 2.6, -2.3], w: 4.6, h: 1.5, bg: GREEN, fg: WHITE }, { text: "Free Syrup. Yes, Really.", p: [0.2, 1.5, -0.7], w: 1.9, h: 0.5, bg: YELLOW, fg: INK }] }
};
