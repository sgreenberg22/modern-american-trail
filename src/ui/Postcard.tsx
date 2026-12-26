// "Greetings from..." postcards, drawn from the live 3D scene.
import { useEffect, useRef, useState } from "react";
import { calendar, currentStop, living, type GameState } from "../engine";
import { live } from "../three/store";

const NOTES: Record<string, string> = {
  seattle: "It rained. Someone apologized for it.", minneapolis: "We are on three committees now.", madison: "The curds squeaked. We wept.", chicago: "Nobody asked for our papers. Someone asked about ketchup.",
  baltimore: "Everyone here calls us hon.", philadelphia: "They read us the First Amendment. We asked for an encore.", vermont: "Nobody asked us anything."
};

export function Postcard({ state, onClose }: { state: GameState; onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [saved, setSaved] = useState("");
  const stop = currentStop(state);
  useEffect(() => {
    let off = false;
    const c = canvas.current!, g = c.getContext("2d")!;
    const W = (c.width = 1200), H = (c.height = 800);
    const font = (w: number, s: number) => `${w} ${s}px "Overpass Variable", Arial, sans-serif`;
    const draw = (img?: HTMLImageElement) => {
      g.fillStyle = "#fbfbf7"; g.fillRect(0, 0, W, H);
      g.save(); g.beginPath(); g.rect(36, 36, W - 72, 590); g.clip();
      if (img) {
        // Crop to the part of the scene the panels weren't covering.
        const k = img.width / window.innerWidth;
        const sx = live.insetLeft * k, sy = live.insetTop * k, sw = img.width - sx, sh = Math.max(80, img.height - sy - live.insetBottom * k);
        const s = Math.max((W - 72) / sw, 590 / sh), cw = (W - 72) / s, ch = 590 / s;
        g.drawImage(img, sx + (sw - cw) / 2, sy + (sh - ch) / 2, cw, ch, 36, 36, W - 72, 590);
      } else { const sky = g.createLinearGradient(0, 0, 0, 626); sky.addColorStop(0, "#a9dcf2"); sky.addColorStop(1, "#7fc060"); g.fillStyle = sky; g.fillRect(36, 36, W - 72, 590); }
      g.restore();
      g.textBaseline = "alphabetic"; g.lineJoin = "round";
      g.font = font(700, 46); g.lineWidth = 12; g.strokeStyle = "#0b6b4f"; g.fillStyle = "#fff"; g.strokeText("Greetings from", 72, 108); g.fillText("Greetings from", 72, 108);
      let size = 150; const name = (stop.kind === "goal" ? "Vermont" : stop.short).toUpperCase();
      do { g.font = font(900, size); size -= 6; } while (g.measureText(name).width > W - 160);
      g.lineWidth = 26; g.strokeText(name, 68, 108 + size); g.fillStyle = "#ffc72c"; g.fillText(name, 68, 108 + size);
      g.fillStyle = "#1c2326"; g.font = font(600, 38); g.fillText(NOTES[stop.id] ?? "Wish you were here. Safely.", 40, 696);
      const alive = living(state).map(m => m.name);
      g.font = font(500, 30); g.fillStyle = "#5b666a"; g.fillText(`${alive.join(", ")}. Day ${state.day}, ${calendar(state).label}, ${state.totalMiles.toLocaleString("en-US")} miles`, 40, 748);
    };
    const go = async () => {
      try { await document.fonts.load('900 100px "Overpass Variable"'); } catch { /* system font is fine */ }
      if (off) return;
      draw();
      const shot = live.capture?.();
      if (shot) { const img = new Image(); img.onload = () => { if (!off) draw(img); }; img.src = shot; }
    };
    void go();
    return () => { off = true; };
  }, []);
  function save() {
    canvas.current?.toBlob(async blob => {
      if (!blob) return;
      const file = new File([blob], `greetings-from-${stop.id}.jpg`, { type: "image/jpeg" });
      try { if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch { return; }
      const url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSaved("Saved to your downloads.");
    }, "image/jpeg", 0.9);
  }
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={`Postcard from ${stop.short}`} onClick={onClose}>
      <div className="postcard" onClick={e => e.stopPropagation()}>
        <canvas ref={canvas} role="img" aria-label={`Greetings from ${stop.short}. ${NOTES[stop.id] ?? ""}`} />
        <div className="pair"><button className="btn primary" autoFocus onClick={save}>Save or share</button><button className="btn" onClick={onClose}>Back to the trip</button></div>
        {saved && <p className="small" role="status">{saved}</p>}
      </div>
    </div>
  );
}
