// Decides who and what shows up in the 3D scene for an event, from its id and
// text. Pure, so a test can check that every event stages something sensible.
import type { GameEvent } from "../engine";
import type { ModelName } from "./models";

/** Hand-picked casts where the text alone would mislead. */
const OVERRIDES: Record<string, ModelName[]> = {
  "arrest": ["jail", "trooper", "copcar"], "breakdown": ["cones", "man"], "on-fumes": ["gas", "farmer"], "coal-roller": ["coalTruck"],
  "drone": ["drone"], "book-inspection": ["booth", "beagle", "official"], "megachurch-toll": ["church", "booth", "preacher"],
  "rs-inflatable-governor": ["inflatable", "crowd"], "rs-tiny-checkpoint": ["kid", "booth", "stand"], "rs-hat-truck": ["hats", "semi", "man"],
  "rs-self-driving-tank": ["tank", "trooper"], "rs-goat-mayor": ["goat", "suit", "stage"], "rs-megachurch-slide": ["slide", "preacher"],
  "rs-library-truck": ["bookmobile", "copcar"], "rs-free-speech-zone": ["water", "official", "signpost"], "rs-smart-fence": ["radio", "signpost"],
  "rs-paradise-swap": ["cello", "volunteer", "stand"], "rs-statue-swap": ["statue", "semi", "crowd"], "nw-sasquatch": ["sasquatch"],
  "mt-surveillance-balloon": ["balloon"], "rd-stars": ["camp"], "unmarked-car": ["sedan", "suit"], "food-poisoning": ["gas"], "fever": ["bed", "medic"],
  "pp-governors-dog": ["dog", "suit"], "welcome-committee": ["volunteer", "crowd"], "hitchhiker": ["volunteer", "signpost"], "heat-wave": ["smoke"],
  "flagged": ["drone", "signpost"], "wildfire": ["smoke"], "gas-line": ["gas", "pickup", "man"], "scenic-overlook": ["signpost", "elk"], "starving": ["crates"]
};

/** First match wins within a group; at most one from each group. */
const PLACES: [RegExp, ModelName][] = [
  [/tornado|twister/, "tornado"], [/wildfire|smoke on/, "smoke"], [/bonfire|burning/, "bonfire"], [/whiteout|blizzard|snowplow|\bsnow\b|black ice|drift/, "snow"],
  [/supercell|\bhail\b|hurricane|lightning|thunder/, "cloud"], [/ferry|flood|\blake\b|harbor|\briver\b|pond|\bcreek\b|hot spring/, "water"],
  [/checkpoint|guard at|guards|inspector|inspection|toll|kiosk|booth|quarantine|curfew/, "booth"], [/jail|detention|cell\b/, "jail"],
  [/diner|supper club|cafe|restaurant|waitress/, "diner"], [/\bpie\b/, "pie"], [/gas station|\bpump|\bfuel\b|\bgas\b/, "gas"], [/revival|\btent\b/, "tent"],
  [/church|sermon|chapel|congregation|baptis/, "church"], [/library|bookstore|courthouse|capitol|museum/, "library"], [/\bbooks?\b|paperback/, "books"],
  [/motel|hotel|bedbug/, "motel"], [/clinic|nurse|doctor|pharmac|dentist|hospital|therapy/, "clinic"], [/mechanic|garage|radiator|engine|alternator|check light/, "garage"],
  [/campground|camping|campfire|\bcamp\b|tent city/, "camp"], [/barn|farm|ranch|silo|\bgrain/, "barn"], [/corn|sunflower|field/, "corn"],
  [/rally|stage|concert|\bband\b|auction|contest|pageant/, "stage"], [/protest|\bmarch\b|picket|strike/, "protest"], [/statue|monument|memorial|battlefield/, "statue"],
  [/radio|broadcast|antenna|tower/, "radio"], [/potluck|casserole|hot dish|dinner|lasagna|crab|cheesesteak|pizza/, "tables"],
  [/porch|house|bungalow|basement|cabin|\bhome\b/, "home"], [/store|market|mall|shop|laundromat|co-op/, "store"], [/yard sale|lemonade|bake sale|farm stand|vendor|table/, "stand"],
  [/warehouse|crate|supplies|cache|box of/, "crates"], [/construction|pothole|detour|road work|bridge/, "cones"]
];
const PEOPLE: [RegExp, ModelName][] = [
  [/trooper|sheriff|deputy|patrol|officer|\bcops?\b|police/, "trooper"], [/militia|tactical|recruiter/, "militia"], [/preacher|pastor|deacon|chaplain|priest/, "preacher"],
  [/tricorn|reenact|heritage/, "tricorn"], [/nurse|doctor|medic|dentist|\bvet\b/, "medic"], [/\bkids?\b|child|boy|girl|teen|junior|student/, "kid"],
  [/grandma|grandmother|old woman|old man|elderly|retired|church lady/, "elder"], [/farmer|rancher/, "farmer"], [/chef|cook|baker|waitress/, "chef"],
  [/inspector|clerk|official|clipboard|census|guard|judge|assessor/, "official"], [/salesman|influencer|consultant|executive|sponsor|\bsuit\b|reporter|agent/, "suit"],
  [/volunteer|co-op|organizer|barista|resistance/, "volunteer"], [/crowd|everyone|family|people|locals|neighbors/, "crowd"], [/\bshe\b|woman|\bher\b/, "woman"], [/\bhe\b|\bman\b|\bguy\b|\bhis\b/, "man"]
];
const THINGS: [RegExp, ModelName][] = [
  [/beagle/, "beagle"], [/sasquatch|bigfoot/, "sasquatch"], [/\bemu\b/, "emu"], [/goat/, "goat"], [/raccoon/, "raccoon"], [/coyote/, "coyote"], [/bison|buffalo/, "bison"], [/\belk\b|deer|moose/, "elk"],
  [/\bcows?\b|cattle/, "cow"], [/\bdogs?\b|puppy/, "dog"], [/drone/, "drone"], [/balloon|blimp/, "balloon"], [/coal/, "coalTruck"], [/tractor|combine/, "tractor"],
  [/\bsemi\b|trucker|eighteen-wheeler|convoy/, "semi"], [/\bbus\b|amtrak|train/, "bus"], [/pickup|truck/, "pickup"], [/sedan|unmarked/, "sedan"], [/patrol car|squad car|sirens/, "copcar"],
  [/\bhats?\b/, "hats"], [/cash|bounty|reward|money/, "cash"], [/sign|billboard/, "signpost"]
];

const first = (table: [RegExp, ModelName][], text: string) => table.find(([re]) => re.test(text))?.[1];

export function castFor(ev: Pick<GameEvent, "id" | "title" | "text" | "tags">): ModelName[] {
  if (OVERRIDES[ev.id]) return OVERRIDES[ev.id];
  const text = `${ev.title} ${ev.text}`.toLowerCase();
  const place = ev.tags.includes("checkpoint") ? "booth" : first(PLACES, text);
  const cast = [first(THINGS, text), first(PEOPLE, text), place].filter((x): x is ModelName => !!x);
  if (!cast.length) return ev.tags.includes("arrival") ? ["volunteer", "stand"] : ["signpost", "man"];
  return cast;
}
