// Display settings and what this device can do.
export type Graphics = "high" | "low" | "2d";
const KEY = "modern-american-trail.graphics";

let webgl: boolean | null = null;
export function hasWebGL(): boolean {
  if (webgl === null) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      webgl = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch { webgl = false; }
  }
  return webgl;
}

export function loadGraphics(): Graphics {
  if (!hasWebGL()) return "2d";
  try {
    const v = localStorage.getItem(KEY);
    if (v === "high" || v === "low" || v === "2d") return v;
  } catch { /* storage blocked */ }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "low";
  return (nav.deviceMemory ?? 8) <= 3 || (nav.hardwareConcurrency ?? 8) <= 3 ? "low" : "high";
}
export function saveGraphics(g: Graphics) { try { localStorage.setItem(KEY, g); } catch { /* storage blocked */ } }
/** Desktop and sideways phones put the sheet beside the scene instead of under it. Matches styles.css. */
export const sideBySide = () => window.matchMedia("(min-width: 901px), (orientation: landscape) and (max-height: 520px)").matches;
export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
