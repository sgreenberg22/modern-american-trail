// The 2D view, for devices without WebGL or anyone who prefers it.
import type { GameState } from "../../engine";
import type { SceneSpec } from "../../three/spec";
import { RouteMap } from "./RouteMap";

const GROUND: Record<SceneSpec["region"], string> = { northwest: "#6f9d62", mountain: "#b9a873", plains: "#d5bf72", midwest: "#94b45f", south: "#7faa58", east: "#86b066" };
const SKY: Record<SceneSpec["weather"], string> = { clear: "#a9dcf2", rain: "#93a9b5", storm: "#6d7c88", heat: "#f6d79a", snow: "#d6e3ea", fog: "#cfd6d6" };

export function Flat({ spec, state, driving }: { spec: SceneSpec; state: GameState; driving: boolean }) {
  if (spec.kind === "map") return <div className="flat" style={{ background: "#bfe3f0" }}><RouteMap state={state} /></div>;
  const far = spec.region === "mountain" || spec.region === "northwest" ? "0,120 60,40 110,95 170,25 240,105 300,50 360,110 400,70 400,200 0,200" : "0,120 80,95 180,115 260,92 340,112 400,98 400,200 0,200";
  return (
    <div className="flat" style={{ background: SKY[spec.weather] }} aria-hidden>
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice">
        <polygon points={far} fill="#7e9b95" />
        <rect y="150" width="400" height="110" fill={spec.weather === "snow" ? "#eef4f7" : GROUND[spec.region]} />
        <rect y="186" width="400" height="40" fill="#565c61" />
        <line x1="0" x2="400" y1="206" y2="206" stroke="#f4e9b8" strokeWidth="2.5" strokeDasharray="24 18" className={driving ? "dash" : ""} />
        <g transform="translate(150 146)" className={driving ? "bob" : ""}>
          <rect x="0" y="16" width="100" height="32" rx="6" fill="#ef5b42" /><rect x="4" y="-2" width="88" height="20" rx="6" fill="#fff3dc" /><rect x="10" y="2" width="74" height="13" fill="#bfe6ef" />
          {state.party.map((m, i) => m.alive && <circle key={m.id} cx={66 - i * 22} cy="10" r="5.5" fill={["#e8b98f", "#a56a43", "#d79b6c"][i % 3]} />)}
          <circle cx="22" cy="50" r="10" fill="#2b2f33" /><circle cx="78" cy="50" r="10" fill="#2b2f33" /><circle cx="22" cy="50" r="4.5" fill="#fff3dc" /><circle cx="78" cy="50" r="4.5" fill="#fff3dc" />
        </g>
      </svg>
    </div>
  );
}
