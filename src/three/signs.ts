// Text on signs and billboards, drawn to a canvas texture and cached.
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

export function signTexture(text: string, bg: string, fg: string, aspect: number): THREE.CanvasTexture {
  const key = `${text}|${bg}|${fg}|${aspect.toFixed(2)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const W = 512, H = Math.max(64, Math.round(W / aspect));
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, W - 24, H - 24);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  // The biggest size at which the wrapped text fits.
  let lines: string[] = [], size = 150;
  for (; size > 18; size -= 4) {
    g.font = `800 ${size}px "Overpass Variable", "Arial Narrow", Arial, sans-serif`;
    lines = [];
    let line = "";
    for (const w of text.split(" ")) {
      const next = line ? `${line} ${w}` : w;
      if (line && g.measureText(next).width > W - 60) { lines.push(line); line = w; } else line = next;
    }
    lines.push(line);
    if (lines.length * size * 1.05 <= H - 44 && lines.every(l => g.measureText(l).width <= W - 56)) break;
  }
  lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.05 + size * 0.06));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}
