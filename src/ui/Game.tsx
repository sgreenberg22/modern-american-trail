// The running game: 3D scene behind, HUD on top, one sheet at a time below.
import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import {
  applyAction, authoredHeadline, choiceGame, currentChoices, currentStop, hazardOdds, hazardToday, living, reaction, skilledMember, totalRouteMiles,
  type Action, type GameState, type LandmarkActionId, type Member, type Skill, type UnlockDef
} from "../engine";
import type { SpotId } from "../three/dioramas";
import type { ModelName } from "../three/models";
import { sceneFor } from "../three/spec";
import type { DodgeRun, ScavengeRun } from "../three/Stage";
import { labelEls, live } from "../three/store";
import { isMuted, play, setMuted } from "./audio";
import { Face, Journal } from "./components/bits";
import { Flat } from "./components/Flat";
import { Hud } from "./components/Hud";
import { Mini } from "./games/Mini";
import type { MiniRequest } from "./games/types";
import { Postcard } from "./Postcard";
import { hasWebGL, prefersStill, saveGraphics, sideBySide, type Graphics } from "./settings";
import { PartyPanel } from "./sheets/Cargo";
import { EventSheet, OutcomeSheet } from "./sheets/Encounter";
import { GameOverSheet } from "./sheets/GameOver";
import { RoadSheet } from "./sheets/Road";
import { landmarkBlocked, landmarkOdds, LandmarkSheet, TownSheet } from "./sheets/Stops";
import { exportSave } from "./useGame";

const Stage = lazy(() => import("../three/Stage"));

/** If the 3D scene crashes, drop to 2D instead of taking the game down with it. */
class Guard extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const SPOT_LABEL: Record<SpotId, string> = { shop: "Market", garage: "Garage", rest: "Safe house", talk: "Talk", scavenge: "Scavenge", work: "Odd jobs", layLow: "Lie low", motel: "Motel" };

export function Game({ state, dispatch, newUnlocks, quit, graphics, setGraphics }: {
  state: GameState; dispatch: (a: Action) => void; newUnlocks: UnlockDef[]; quit: () => void; graphics: Graphics; setGraphics: (g: Graphics) => void;
}) {
  const [map, setMap] = useState(false);
  const [panel, setPanel] = useState<"party" | "menu" | null>(null);
  const [mini, setMini] = useState<MiniRequest | null>(null);
  const [playing, setPlaying] = useState(false);
  const [dodge, setDodge] = useState<DodgeRun | null>(null);
  const [scavenge, setScavenge] = useState<ScavengeRun | null>(null);
  const [drive, setDrive] = useState<{ miles: number; banter: { name: string; text: string } | null; go: () => void } | null>(null);
  const [postcard, setPostcard] = useState(false);
  const [focus, setFocus] = useState<{ spot: SpotId; n: number } | null>(null);
  const [ready, setReady] = useState(false);
  const still = useMemo(prefersStill, []);
  const flat = graphics === "2d";
  const lastCast = useRef<{ cast: ModelName[]; key: string }>({ cast: [], key: "" });
  const sheet = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const base = sceneFor(state, map, lastCast.current);
  if (state.phase.kind === "event") lastCast.current = { cast: base.cast, key: base.castKey };
  const stash = playing && mini?.game === "stash";
  const spec = stash ? { ...base, cast: ["beagle" as const, ...base.cast.filter(c => c !== "beagle")].slice(0, 3) as ModelName[], castKey: "stash" } : base;

  // Tell the camera how much of the screen the UI is covering.
  useLayoutEffect(() => {
    const measure = () => {
      const wide = sideBySide();
      const s = sheet.current?.getBoundingClientRect();
      live.insetTop = wide ? 0 : top.current?.getBoundingClientRect().bottom ?? 0;
      live.insetBottom = wide || !s ? 0 : Math.max(0, window.innerHeight - s.top);
      live.insetLeft = wide && s ? s.right : 0;
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (sheet.current) ro.observe(sheet.current);
    if (top.current) ro.observe(top.current);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  });

  const phaseKey = `${state.phase.kind}|${state.day}|${state.stats.eventsSeen}`;
  useEffect(() => { sheet.current?.scrollTo(0, 0); live.spin = 0; }, [phaseKey, mini]);
  const prev = useRef(state);
  useEffect(() => {
    const p = state.phase, was = prev.current.phase;
    prev.current = state;
    if (p === was) return;
    if (p.kind === "event") play(EVENTS_HORN.test(p.event.eventId) ? "horn" : "tick");
    else if (p.kind === "outcome") play(p.outcome.deaths.length ? "lose" : base.mood === "good" ? "good" : "bad");
    else if ((p.kind === "town" || p.kind === "landmark") && was.kind === "road") play("arrive");
    else if (p.kind === "over") play(base.mood === "good" ? "win" : "lose");
  }, [state]);

  // Dragging turns the diorama or the map.
  const drag = useRef<number | null>(null);
  const surface = {
    onPointerDown: (e: React.PointerEvent) => { drag.current = e.clientX; },
    onPointerMove: (e: React.PointerEvent) => { if (drag.current !== null) { live.spin = Math.max(-0.9, Math.min(0.9, live.spin - (e.clientX - drag.current) * 0.005)); drag.current = e.clientX; } },
    onPointerUp: () => { drag.current = null; }, onPointerCancel: () => { drag.current = null; }
  };

  const depart = useCallback((score?: number) => {
    const action: Action = { type: "travel", play: score };
    const next = applyAction(state, action); // same input, same result: peek so the drive can show today's miles
    setMini(null); setMap(false);
    const day = next.lastDay;
    let done = false;
    const go = () => { if (!done) { done = true; clearTimeout(timer); setDrive(null); dispatch(action); } };
    const timer = setTimeout(go, still ? 500 : day?.banter ? 3200 : 1700);
    play("drive");
    setDrive({ miles: day?.miles ?? 0, banter: day?.banter ?? null, go });
  }, [state, dispatch, still]);

  const helper = (skills: Skill[]): string | null => skills.map(k => skilledMember(state, k)?.name).find(Boolean) ?? null;
  const TALKERS: Skill[] = ["persuasion", "negotiation", "intimidation"];

  const choose = useCallback((index: number) => {
    play("tap");
    const view = currentChoices(state).find(c => c.index === index);
    const game = choiceGame(state, index);
    const roll = (score?: number) => { setMini(null); setPlaying(false); dispatch({ type: "choose", choice: index, play: score }); };
    if (!view || !game) return roll();
    setMini({ game, odds: view.odds ?? 50, skilled: view.skill ? helper([view.skill]) : null, finish: roll });
  }, [state, dispatch]);

  const landmark = useCallback((action: LandmarkActionId) => {
    if (landmarkBlocked(state, action)) return;
    play("tap");
    const odds = landmarkOdds(state, action);
    const go = (score?: number) => { setMini(null); setPlaying(false); dispatch({ type: "landmark", action, play: score }); };
    if (odds === null) return go();
    setMini({ game: action === "talk" ? "talk" : "scavenge", odds, skilled: helper(action === "talk" ? TALKERS.slice(0, 2) : ["survival"]), finish: go });
  }, [state, dispatch]);

  const wheel = () => {
    const hazard = hazardToday(state);
    if (hazard) setMini({ game: "dodge", odds: hazardOdds(state), skilled: helper(["mechanical", "stealth", "survival"]), hazard, finish: depart });
  };

  // Enter or space drives on when nothing else has focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setPanel(null); setPostcard(false); setMap(false); return; }
      if ((e.key !== "Enter" && e.key !== " ") || (e.target instanceof HTMLElement && e.target.closest("button, input, [role=slider]"))) return;
      if (drive) { e.preventDefault(); drive.go(); }
      else if (state.phase.kind === "road" && !mini && !panel && !postcard && !map) { e.preventDefault(); depart(); }
      else if (state.phase.kind === "outcome") { e.preventDefault(); dispatch({ type: "continue" }); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drive, state, mini, panel, postcard, depart, dispatch]);

  const phase = state.phase.kind;
  const spots = !flat && !map && !mini && (phase === "town" || phase === "landmark") ? (phase === "town" ? (["shop", "garage", "rest"] as SpotId[]) : (["shop", "talk", "scavenge", "work", "layLow", "motel"] as SpotId[])) : [];
  const said = drive?.banter ? { m: state.party.find(m => m.name === drive.banter!.name), text: drive.banter.text }
    : phase === "outcome" && base.mood && !mini && state.phase.kind === "outcome" && !state.phase.outcome.deaths.length ? toSpeech(reaction(state, base.mood === "good")) : null;
  const tone = phase === "town" ? "green" : phase === "landmark" ? "brown" : phase === "event" ? "yellow" : "plain";

  return (
    <div className="game-root">
      <div className="stage" {...surface}>
        {flat ? <Flat spec={spec} state={state} driving={!!drive} /> : (
          <Guard onFail={() => setGraphics("2d")}>
            <Suspense fallback={null}>
              <Stage spec={spec} state={state} driving={!!drive} quality={graphics === "low" ? "low" : "high"} still={still} dodge={dodge} scavenge={scavenge} onReady={() => setReady(true)} />
            </Suspense>
          </Guard>
        )}
        {!flat && !ready && <p className="loading">Loading the van…</p>}
      </div>

      {spots.map(id => (
        <button key={`${currentStop(state).id}-${id}`} className={`spot-label${id === "shop" ? " service" : ""}`} style={{ opacity: 0 }} disabled={phase === "landmark" && id !== "shop" && landmarkBlocked(state, id as LandmarkActionId)}
          ref={el => { if (el) labelEls.set(id, el); else labelEls.delete(id); }} onClick={() => { play("tap"); setFocus(f => ({ spot: id, n: (f?.n ?? 0) + 1 })); }}>
          {phase === "landmark" && id === "shop" ? "Gas station" : SPOT_LABEL[id]}
        </button>
      ))}

      <div ref={top} className="top">
        <Hud state={state} map={map} onMap={() => { play("tap"); setMap(v => !v); }} onMenu={() => setPanel(p => (p === "menu" ? null : "menu"))} onParty={() => setPanel(p => (p === "party" ? null : "party"))} />
        {said?.m && <div className="speech" role="status"><Face m={said.m} size={34} /><p><strong>{said.m.name}</strong> {said.text}</p></div>}
      </div>

      <div ref={sheet} className={`sheet ${drive ? "slim" : ""} ${playing ? "in-game" : ""} tone-${mini || map ? "plain" : tone}`}>
        {map ? <MapSheet state={state} onClose={() => setMap(false)} /> : drive ? (
          <button className="driving" onClick={drive.go}><Odometer to={drive.miles} still={still} /><span className="muted small">Tap to skip ahead</span></button>
        ) : mini ? (
          <Mini req={mini} flat={flat} onDodge={setDodge} onScavenge={setScavenge} onBeagle={n => { live.beagle = n; }} onPlaying={setPlaying} onClose={() => setMini(null)} />
        ) : phase === "road" ? <RoadSheet state={state} dispatch={dispatch} onDrive={() => depart()} onWheel={wheel} canPlay={!flat} />
          : phase === "event" ? <EventSheet state={state} onChoose={choose} canPlay />
          : phase === "outcome" ? <OutcomeSheet state={state} onContinue={() => dispatch({ type: "continue" })} />
          : phase === "town" ? <TownSheet key={currentStop(state).id} state={state} dispatch={dispatch} focus={focus} onPostcard={() => setPostcard(true)} />
          : phase === "landmark" ? <LandmarkSheet key={currentStop(state).id} state={state} dispatch={dispatch} focus={focus} onAction={landmark} />
          : <GameOverSheet state={state} newUnlocks={newUnlocks} onAgain={quit} onPostcard={living(state).length && base.kind === "stop" ? () => setPostcard(true) : null} />}
      </div>

      {panel && (
        <div className="modal" onClick={() => setPanel(null)}>
          <div className="panel" role="dialog" aria-modal="true" aria-label={panel === "party" ? "Party and cargo" : "Menu"} onClick={e => e.stopPropagation()}>
            <button className="round close" autoFocus aria-label="Close" onClick={() => setPanel(null)}><X size={20} /></button>
            {panel === "party" ? <><h2>In the van</h2><PartyPanel state={state} dispatch={dispatch} /></> : <MenuPanel state={state} quit={quit} graphics={graphics} setGraphics={setGraphics} />}
          </div>
        </div>
      )}
      {postcard && <Postcard state={state} onClose={() => setPostcard(false)} />}
    </div>
  );
}

function MapSheet({ state, onClose }: { state: GameState; onClose: () => void }) {
  const ahead = state.stops.map((s, i) => ({ s, miles: state.legs.slice(state.stopIndex, i).reduce((a, l) => a + l.miles, 0) - state.milesIntoLeg })).slice(state.stopIndex + 1).filter(x => x.s.kind !== "waypoint").slice(0, 3);
  return (
    <section aria-label="Map">
      <h2>{Math.max(0, totalRouteMiles(state) - state.totalMiles).toLocaleString("en-US")} miles to Vermont</h2>
      <ul className="legs">{ahead.map(({ s, miles }) => <li key={s.id}><i className={s.kind} /><span>{s.name}</span><strong>{miles} mi</strong></li>)}</ul>
      <button className="btn primary big" onClick={onClose}>Close map</button>
    </section>
  );
}

const EVENTS_HORN = /^(cp-|coal|rally|militia|unmarked|speed)/;
const toSpeech = (r: { member: Member; text: string } | null) => (r ? { m: r.member, text: r.text } : null);

function Odometer({ to, still }: { to: number; still: boolean }) {
  const [n, setN] = useState(still ? to : 0);
  useEffect(() => {
    if (still) return;
    const t0 = performance.now();
    let id = requestAnimationFrame(function tick(t) { const k = Math.min(1, (t - t0) / 1400); setN(Math.round(to * (1 - (1 - k) ** 2))); if (k < 1) id = requestAnimationFrame(tick); });
    return () => cancelAnimationFrame(id);
  }, [to, still]);
  return <span className="odometer" aria-label={`${to} miles today`}>{String(n).padStart(3, "0").split("").map((d, i) => <i key={i}>{d}</i>)}<b>miles today</b></span>;
}

export function SettingsRows({ graphics, setGraphics }: { graphics: Graphics; setGraphics: (g: Graphics) => void }) {
  const [quiet, setQuiet] = useState(isMuted());
  const set = (g: Graphics) => { saveGraphics(g); setGraphics(g); };
  return (
    <>
      <div className="setting"><span id="gfx">Graphics</span><div className="tabs" role="radiogroup" aria-labelledby="gfx">{([["high", "Full 3D"], ["low", "Light 3D"], ["2d", "2D"]] as [Graphics, string][]).map(([g, l]) => <button key={g} role="radio" aria-checked={graphics === g} disabled={g !== "2d" && !hasWebGL()} onClick={() => set(g)}>{l}</button>)}</div></div>
      <div className="setting"><span id="snd">Sound</span><div className="tabs" role="radiogroup" aria-labelledby="snd"><button role="radio" aria-checked={!quiet} onClick={() => { setMuted(false); setQuiet(false); }}>On</button><button role="radio" aria-checked={quiet} onClick={() => { setMuted(true); setQuiet(true); }}>Off</button></div></div>
    </>
  );
}

function MenuPanel({ state, quit, graphics, setGraphics }: { state: GameState; quit: () => void; graphics: Graphics; setGraphics: (g: Graphics) => void }) {
  return (
    <>
      <h2>Menu</h2>
      <SettingsRows graphics={graphics} setGraphics={setGraphics} />
      <div className="pair"><button className="btn" onClick={() => exportSave(state)}>Download save</button><button className="btn" onClick={quit}>Save and quit</button></div>
      <h3>On the radio</h3><p className="radio">{authoredHeadline(state)}</p>
      <h3>Journal</h3><Journal state={state} />
    </>
  );
}
