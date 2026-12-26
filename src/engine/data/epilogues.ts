// Where everyone ends up, and what they say when things go well or badly.
import { stableFloat } from "../rng";
import type { GameState, Member } from "../types";

const pick = <T,>(xs: T[], ...key: (string | number)[]): T => xs[Math.floor(stableFloat(...key) * xs.length)];

/** Two futures per character; {place} is Vermont or the city you settled in. */
const FUTURES: Record<string, string[]> = {
  alex: ["Alex runs IT for forty libraries in {place}. The password is not from 2009.", "Alex is on the town broadband committee in {place}. It meets in person, for security."],
  sam: ["Sam starts a newspaper in {place}. It has four pages, two points of view and a very good crossword.", "Sam turns the trip into a book. It's banned in thirty-one states, which does wonders for sales."],
  jordan: ["Jordan teaches canning in {place}. The waiting list has a waiting list.", "Jordan finally eats the last freeze-dried lasagna, in {place}, on purpose, by candlelight."],
  casey: ["Casey opens a garage in {place} called Mostly Where They Go. The van is parked out front, for luck.", "Casey fixes the town plow in {place} and is quietly elected to something."],
  taylor: ["Taylor joins a clinic in {place}. Visits cost nothing, and people keep paying in zucchini.", "Taylor sleeps for three days in {place}, then asks who's next."],
  morgan: ["Morgan unredacts the pocket Constitution, by hand, in {place}. It takes all winter.", "Morgan wins a zoning case in {place} and cries at how boring it was."],
  riley: ["Riley directs traffic at the farmers' market in {place}. Nobody has ever been so polite with a whistle.", "Riley coaches youth hockey in {place} and has been asked to use the cop voice less."],
  jessie: ["Jessie imports cheese across the {place} line. It's legal. Jessie hates that.", "Jessie runs the lost-and-found in {place}. Things turn up that nobody lost."],
  pat: ["Pat gets a pulpit in {place}. It's a folding table outside the co-op, and it's standing room only.", "Pat marries eleven couples in {place} the first summer and cries at every one."],
  quinn: ["Quinn hauls maple syrup out of {place} and has never once been asked what's in the truck.", "Quinn parks the rig in {place}, turns the key off, and listens to nothing for a while."],
  robin: ["Robin runs the night shift in {place}. There are enough nurses. Robin checks twice.", "Robin teaches first aid in {place} to anyone who sits still, and a few who don't."]
};

export function epilogue(s: GameState): string[] {
  if (s.phase.kind !== "over") return [];
  const settled = s.phase.ending === "settled";
  if (!settled && s.stops[s.stopIndex].kind !== "goal") return [];
  const place = settled ? s.stops[s.stopIndex].short : "Vermont";
  return s.party.filter(m => m.alive).map(m => pick(FUTURES[m.id] ?? ["{name} does fine in {place}, which was the whole idea."], s.seed, "future", m.id)
    .replaceAll("{place}", place).replaceAll("{name}", m.name));
}

const GOOD: Record<string, string[]> = {
  alex: ["\"Logged that as a win.\"", "\"Zero packets dropped.\""], sam: ["\"That's my lede.\"", "\"On the record: nice.\""],
  jordan: ["\"I had a plan for that.\"", "\"Page nine of the binder.\""], casey: ["\"Purrs.\"", "\"See? Tight.\""],
  taylor: ["\"Everyone still has ten fingers.\"", "\"I'll allow it.\""], morgan: ["\"No further questions.\"", "\"Precedent!\""],
  riley: ["\"By the book. Their book.\"", "\"Ten-four, whatever that is now.\""], jessie: ["\"We were never here.\"", "\"Easy money. Well, easy.\""],
  pat: ["\"Well, bless that.\"", "\"I'd have preached on it.\""], quinn: ["\"That's a big ten-four.\"", "\"Made good time, too.\""], robin: ["\"Vitals are up.\"", "\"Drink some water. But yes.\""]
};
const BAD: Record<string, string[]> = {
  alex: ["\"Have we tried turning the country off and on?\"", "\"That's a known issue.\""], sam: ["\"No comment.\"", "\"Cut that part.\""],
  jordan: ["\"That was not in the binder.\"", "\"I packed for floods.\""], casey: ["\"That's not a good noise.\"", "\"I can fix that. Not today.\""],
  taylor: ["\"Nobody move. Now move one at a time.\"", "\"I've seen worse. Once.\""], morgan: ["\"I object, generally.\"", "\"Let the record show: ow.\""],
  riley: ["\"I trained that guy. That's on me.\"", "\"Yeah. That tracks.\""], jessie: ["\"Different van. We need a different van.\"", "\"I know a guy. He's also in jail.\""],
  pat: ["\"I have a word for that, and it isn't scripture.\"", "\"Forgive them. Later.\""], quinn: ["\"I've jackknifed better than that.\"", "\"Put it in the log as weather.\""], robin: ["\"Pressure on it. All of it.\"", "\"I'm off shift. I'm never off shift.\""]
};

/** What someone says right after an outcome. */
export function reaction(s: GameState, good: boolean): { member: Member; text: string } | null {
  const alive = s.party.filter(m => m.alive);
  if (!alive.length) return null;
  const member = pick(alive, s.seed, "react", s.day, s.stats.eventsSeen, String(good));
  const pool = (good ? GOOD : BAD)[member.id] ?? (good ? ["\"I'll take it.\"", "\"Huh. That worked.\""] : ["\"Well.\"", "\"Let's never discuss this.\""]);
  return { member, text: pick(pool, s.seed, "line", s.day, s.stats.eventsSeen) };
}
