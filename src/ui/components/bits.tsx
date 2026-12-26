// Small shared pieces.
import { useState } from "react";
import type { Delta, GameState, Member } from "../../engine";
import { lookOf } from "../looks";

const SKILL: Record<Member["skill"], string> = {
  hacking: "Hacking", persuasion: "Persuasion", survival: "Survival", mechanical: "Mechanical",
  medical: "Medical", negotiation: "Negotiation", intimidation: "Intimidation", stealth: "Stealth"
};
export const skillLabel = (s: Member["skill"]) => SKILL[s];

export function Deltas({ deltas }: { deltas: Delta[] }) {
  if (!deltas.length) return null;
  return (
    <ul className="deltas" aria-label="What changed">
      {deltas.map((d, i) => {
        const good = d.unit === "days" || d.label === "Lost ground" ? false : d.label === "Heat" ? d.value < 0 : d.value > 0;
        const sign = d.value > 0 ? "+" : "−", abs = Math.abs(d.value);
        const shown = d.unit === "tag" ? "" : d.unit === "$" ? `${sign}$${abs}` : d.unit === "days" ? `${abs} day${abs === 1 ? "" : "s"}` : `${sign}${abs}${d.unit === "mi" ? " mi" : d.unit === "gal" ? " gal" : ""}`;
        return <li key={i} className={good ? "good" : "bad"}>{d.label} {shown}</li>;
      })}
    </ul>
  );
}

/** A traveler's face, with a ring for health. */
export function Face({ m, size = 40 }: { m: Member; size?: number }) {
  const l = lookOf(m.id), r = 21, c = 2 * Math.PI * r;
  const color = !m.alive ? "#9aa3a5" : m.health <= 25 ? "#c8372d" : m.health <= 50 ? "#e09a1a" : "#19875f";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className={m.alive ? "" : "gone"}>
      <circle cx="24" cy="24" r="23.5" fill="#fff" />
      <clipPath id={`f-${m.id}`}><circle cx="24" cy="24" r="18.5" /></clipPath>
      <g clipPath={`url(#f-${m.id})`}>
        <rect width="48" height="48" fill="#cfe6ec" /><rect x="10" y="33" width="28" height="16" rx="5" fill={l.shirt} />
        {l.hair && <circle cx="24" cy="20" r="11.5" fill={l.hair} />}<circle cx="24" cy="24" r="10" fill={l.skin} />
        {l.hat && <><rect x="13" y="10" width="22" height="8" rx="4" fill={l.hatColor ?? (l.hat === "straw" ? "#e4c57a" : "#c8372d")} />{l.hat !== "beanie" && <rect x="9" y="16" width="30" height="3" rx="1.5" fill={l.hatColor ?? (l.hat === "straw" ? "#d3b264" : "#a52c23")} />}</>}
        <circle cx="20.5" cy="24" r="1.5" fill="#23282b" /><circle cx="27.5" cy="24" r="1.5" fill="#23282b" />
        <path d={m.morale > 55 ? "M20 28 q4 4 8 0" : m.morale > 25 ? "M20.5 29 h7" : "M20 30.5 q4 -4 8 0"} stroke="#23282b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
      <circle cx="24" cy="24" r={r} fill="none" stroke="#dfe3dd" strokeWidth="4" />
      {m.alive && <circle cx="24" cy="24" r={r} fill="none" stroke={color} strokeWidth="4" strokeDasharray={`${(c * m.health) / 100} ${c}`} transform="rotate(-90 24 24)" strokeLinecap="round" />}
    </svg>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: string }[]; value: T; onChange: (t: T) => void; label: string }) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map(t => <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}>{t.label}</button>)}
    </div>
  );
}

export function Journal({ state }: { state: GameState }) {
  const [all, setAll] = useState(false);
  const entries = (all ? state.journal : state.journal.slice(-14)).map((j, i) => ({ j, i })).reverse();
  return (
    <>
      <ol className="journal">
        {entries.map(({ j, i }) => (
          <li key={`${state.journal.length}-${i}`}><span className="muted small">Day {j.day}</span><div><strong>{j.title}</strong> {j.text}{j.deltas && <Deltas deltas={j.deltas} />}</div></li>
        ))}
      </ol>
      {!all && state.journal.length > 14 && <button className="btn" onClick={() => setAll(true)}>Show the whole trip</button>}
    </>
  );
}
