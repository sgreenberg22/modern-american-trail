import { useRef, useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import {
  CHARACTERS, DIFFICULTY, isUnlocked, KITS, MONTH_NAMES, PARTY_SIZE, UNLOCKS, type Difficulty, type MetaState, type NewGameOptions
} from "../engine";
import { Face, skillLabel, Tabs } from "./components/bits";
import { Game, SettingsRows } from "./Game";
import { loadGraphics, type Graphics } from "./settings";
import { importSave, readSavedGame, todayUTC, useGame } from "./useGame";
import { play } from "./audio";
import { VanArt } from "./VanArt";

const CARDS = 7;

function Title({ meta, onNew, onDaily, onResume, graphics, setGraphics }: { meta: MetaState; onNew: () => void; onDaily: () => void; onResume: ReturnType<typeof useGame>["resume"]; graphics: Graphics; setGraphics: (g: Graphics) => void }) {
  const [saved] = useState(readSavedGame);
  const file = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState(false);
  const today = todayUTC(), daily = meta.daily[today];
  const best = Math.max(...Object.values(meta.bestScore));
  return (
    <main className="title">
      <VanArt />
      <div className="title-sign"><h1>The Modern American Trail</h1><p>Portland to Vermont. Three friends, one van, and about four thousand miles of hellhole in between.</p></div>
      <div className="title-actions">
        {saved && <button className="btn primary big" onClick={() => { play("tap"); onResume(saved); }}>Continue <span className="small">Day {saved.day}, {saved.totalMiles.toLocaleString("en-US")} miles</span></button>}
        <button className={`btn big${saved ? "" : " primary"}`} onClick={() => { play("tap"); onNew(); }}>New trip</button>
        <button className="btn big" onClick={() => { play("tap"); onDaily(); }}>Daily run <span className="small">{daily ? `You scored ${daily.score.toLocaleString("en-US")} today` : "Same trip for everyone today"}</span></button>
        {meta.runs > 0 && <p className="record">{meta.wins} of {meta.runs} trips reached Vermont. Best score {best.toLocaleString("en-US")}. Postcards {meta.postcards.length} of {CARDS}.</p>}
        <div className="pair"><button className="btn link" onClick={() => file.current?.click()}>Load a save</button><button className="btn link" aria-expanded={settings} onClick={() => setSettings(v => !v)}>Settings</button></div>
        {settings && <div className="settings-card"><SettingsRows graphics={graphics} setGraphics={setGraphics} /></div>}
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={async e => {
          const f = e.target.files?.[0]; e.target.value = "";
          if (!f) return;
          const r = await importSave(f);
          if (r.ok) onResume(r.state); else setError(r.error);
        }} />
        {error && <p className="note bad" role="alert">{error}</p>}
        <p className="fine">A satirical road-trip game. Everything here is fictional commentary.</p>
      </div>
    </main>
  );
}

const BLURB: Record<Difficulty, string> = { easy: "A road trip with some light authoritarianism.", normal: "The trip as intended. Most careful parties get there.", hard: "Less of everything, meaner checkpoints, 2.5× score." };
const MONTHS = [{ m: 4, note: "Spring rain, then storms on the plains." }, { m: 6, note: "Summer heat and thunderstorms. The classic." }, { m: 8, note: "Hot early, cooler by the end." }, { m: 10, note: "Fall color, and snow in the mountains." }];
const hint = (u?: string) => UNLOCKS.find(x => x.id === u)?.hint ?? "";

function Setup({ meta, onStart, onBack }: { meta: MetaState; onStart: (o: Omit<NewGameOptions, "seed">) => void; onBack: () => void }) {
  const open = CHARACTERS.filter(c => isUnlocked(meta, c.unlock));
  const [difficulty, setDifficulty] = useState<Difficulty>(meta.runs === 0 ? "easy" : "normal");
  const [month, setMonth] = useState(6);
  const [party, setParty] = useState<string[]>(() => open.slice(0, PARTY_SIZE).map(c => c.id));
  const [kit, setKit] = useState("cooler");
  const toggle = (id: string) => { play("tap"); setParty(p => (p.includes(id) ? p.filter(x => x !== id) : p.length < PARTY_SIZE ? [...p, id] : [...p.slice(1), id])); };
  return (
    <main className="setup">
      <button className="btn link" onClick={onBack}><ArrowLeft size={18} aria-hidden /> Back</button>
      <h1>Who's in the van?</h1>
      <p className="muted">Pick three. Each one is good at something, and that changes what you can try on the road.</p>
      <ul className="cast">{CHARACTERS.map(c => {
        const ok = isUnlocked(meta, c.unlock), on = party.includes(c.id);
        return <li key={c.id}><button aria-pressed={on} disabled={!ok} onClick={() => toggle(c.id)}>
          {ok ? <Face m={{ ...c, health: 100, morale: on ? 90 : 40, alive: true, conditions: [] }} size={54} /> : <span className="locked"><Lock size={20} aria-label="Locked" /></span>}
          <span><strong>{c.name}</strong> <span className="small">{c.profession}{ok ? `, ${skillLabel(c.skill).toLowerCase()}` : ""}</span><span className="muted small block">{ok ? c.blurb : hint(c.unlock)}</span></span></button></li>;
      })}</ul>
      <h2>Difficulty</h2>
      <Tabs<Difficulty> label="Difficulty" value={difficulty} onChange={setDifficulty} tabs={(Object.keys(DIFFICULTY) as Difficulty[]).map(d => ({ id: d, label: DIFFICULTY[d].label }))} />
      <p className="muted small">{BLURB[difficulty]}</p>
      <h2>Leave in</h2>
      <Tabs label="Departure month" value={String(month)} onChange={v => setMonth(Number(v))} tabs={MONTHS.map(x => ({ id: String(x.m), label: MONTH_NAMES[x.m - 1] }))} />
      <p className="muted small">{MONTHS.find(x => x.m === month)?.note}</p>
      <h2>Bring along</h2>
      <ul className="cast kits">{KITS.map(k => { const ok = isUnlocked(meta, k.unlock); return <li key={k.id}><button aria-pressed={kit === k.id} disabled={!ok} onClick={() => { play("tap"); setKit(k.id); }}>{!ok && <Lock size={16} aria-label="Locked" />}<span><strong>{k.name}</strong><span className="muted small block">{ok ? k.description : hint(k.unlock)}</span></span></button></li>; })}</ul>
      <div className="setup-go"><button className="btn primary big" disabled={party.length !== PARTY_SIZE} onClick={() => onStart({ difficulty, startMonth: month, party, kit })}>{party.length === PARTY_SIZE ? "Load the van" : `Pick ${PARTY_SIZE - party.length} more`}</button></div>
    </main>
  );
}

export default function App() {
  const game = useGame();
  const [screen, setScreen] = useState<"title" | "setup">("title");
  const [graphics, setGraphics] = useState<Graphics>(loadGraphics);
  if (game.state) return <Game state={game.state} dispatch={game.dispatch} newUnlocks={game.newUnlocks} quit={() => { setScreen("title"); game.quit(); }} graphics={graphics} setGraphics={setGraphics} />;
  return screen === "setup" ? <Setup meta={game.meta} onBack={() => setScreen("title")} onStart={game.start} />
    : <Title meta={game.meta} onNew={() => setScreen("setup")} onDaily={game.startDaily} onResume={game.resume} graphics={graphics} setGraphics={setGraphics} />;
}
