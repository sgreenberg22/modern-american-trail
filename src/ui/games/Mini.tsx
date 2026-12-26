// Runs any minigame from intro to result, then hands the score to the engine.
import { useState } from "react";
import { PLAY } from "../../engine";
import type { DodgeRun, ScavengeRun } from "../../three/Stage";
import { play } from "../audio";
import { Dodge } from "./Dodge";
import { Patch } from "./Patch";
import { Scavenge } from "./Scavenge";
import { Stash } from "./Stash";
import { Talk } from "./Talk";
import { GAME_INFO, type MiniRequest } from "./types";

export function Mini({ req, flat, onDodge, onScavenge, onBeagle, onClose, onPlaying }: {
  req: MiniRequest; flat: boolean; onDodge: (r: DodgeRun | null) => void; onScavenge: (r: ScavengeRun | null) => void;
  onBeagle: (near: number) => void; onClose: () => void; onPlaying: (on: boolean) => void;
}) {
  const [step, setStep] = useState<"intro" | "play" | "result">("intro");
  const [score, setScore] = useState(0);
  const info = GAME_INFO[req.game];
  const done = (s: number) => { setScore(s); setStep("result"); onPlaying(false); play(s >= PLAY.ace ? "ace" : s >= PLAY.pass ? "good" : "bad"); };

  if (step === "intro") return (
    <section className="card" aria-labelledby="mini-h">
      <span className="tag-caution">Your move</span>
      <h2 id="mini-h">{info.title}</h2>
      <p className="prose">{info.how}</p>
      {req.skilled && <p className="perk">{req.skilled} {info.perk}.</p>}
      <div className="pair">
        <button className="btn primary" autoFocus onClick={() => { play("tap"); setStep("play"); onPlaying(true); }}>Play <span className="small">about {info.seconds}s</span></button>
        <button className="btn" onClick={() => req.finish()}>Skip and roll <span className="small">{req.odds}% chance</span></button>
      </div>
      <p className="muted small">Do well and it works, no roll needed. Do badly and you still get the {req.odds}% roll.</p>
      <button className="btn link" onClick={onClose}>Go back</button>
    </section>
  );
  if (step === "result") return (
    <section className="card" aria-live="polite">
      <span className={score >= PLAY.pass ? "tag-good" : "tag-caution"}>{Math.round(score * 100)}%</span>
      <h2>{score >= PLAY.ace ? "Flawless" : score >= PLAY.pass ? "Good enough" : "That could have gone better"}</h2>
      <p className="prose">{score >= PLAY.ace ? "It works, and you get a little extra for style." : score >= PLAY.pass ? "It works. Nobody needs to know how close that was." : `So it comes down to luck after all: a ${req.odds}% roll.`}</p>
      <button className="btn primary wide" autoFocus onClick={() => req.finish(score)}>{score >= PLAY.pass ? "See what happens" : "Roll the dice"}</button>
    </section>
  );
  const skilled = !!req.skilled;
  switch (req.game) {
    case "talk": return <Talk skilled={skilled} onDone={done} />;
    case "stash": return <Stash skilled={skilled} onDone={done} onProgress={onBeagle} />;
    case "patch": return <Patch skilled={skilled} onDone={done} />;
    case "scavenge": return <Scavenge skilled={skilled} flat={flat} onDone={done} publish={onScavenge} />;
    case "dodge": return <Dodge hazard={req.hazard!} skilled={skilled} onDone={done} publish={onDodge} />;
  }
}
