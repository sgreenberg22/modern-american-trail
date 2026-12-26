// Sound effects, synthesized on the fly: no audio files to download.
let ctx: AudioContext | null = null;
let muted = false;
const KEY = "modern-american-trail.muted";
try { muted = localStorage.getItem(KEY) === "1"; } catch { /* storage blocked */ }

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  try { localStorage.setItem(KEY, m ? "1" : "0"); } catch { /* storage blocked */ }
  if (!m) play("tap");
}

function tone(at: number, freq: number, dur: number, type: OscillatorType, vol: number, to = freq) {
  const c = ctx!, o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime + at);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), c.currentTime + at + dur);
  g.gain.setValueAtTime(0.0001, c.currentTime + at);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + at);
  o.stop(c.currentTime + at + dur + 0.02);
}
function noise(at: number, dur: number, vol: number, cutoff: number) {
  const c = ctx!, buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = buf; f.type = "lowpass"; f.frequency.value = cutoff; g.gain.value = vol;
  s.connect(f).connect(g).connect(c.destination);
  s.start(c.currentTime + at);
}

export type Sound = "tap" | "good" | "bad" | "ace" | "coin" | "drive" | "bump" | "horn" | "bark" | "win" | "lose" | "tick" | "arrive";

export function play(s: Sound) {
  if (muted) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    switch (s) {
      case "tap": tone(0, 520, 0.06, "triangle", 0.08); break;
      case "tick": tone(0, 900, 0.03, "square", 0.025); break;
      case "good": tone(0, 523, 0.12, "triangle", 0.12); tone(0.1, 784, 0.2, "triangle", 0.12); break;
      case "ace": [523, 659, 784, 1047].forEach((f, i) => tone(i * 0.08, f, 0.18, "triangle", 0.12)); break;
      case "bad": tone(0, 233, 0.2, "sawtooth", 0.06, 175); tone(0.18, 175, 0.32, "sawtooth", 0.06, 110); break;
      case "coin": tone(0, 988, 0.07, "square", 0.04); tone(0.07, 1319, 0.16, "square", 0.04); break;
      case "drive": noise(0, 1.3, 0.12, 420); tone(0, 62, 1.2, "sawtooth", 0.05, 118); break;
      case "bump": noise(0, 0.18, 0.3, 700); tone(0, 130, 0.16, "square", 0.08, 60); break;
      case "horn": tone(0, 370, 0.22, "square", 0.05); tone(0, 466, 0.22, "square", 0.05); break;
      case "bark": tone(0, 420, 0.09, "sawtooth", 0.09, 210); tone(0.15, 440, 0.1, "sawtooth", 0.09, 200); break;
      case "arrive": [392, 523, 659].forEach((f, i) => tone(i * 0.11, f, 0.24, "triangle", 0.1)); break;
      case "win": [523, 523, 523, 698, 880, 1047].forEach((f, i) => tone([0, 0.12, 0.24, 0.36, 0.52, 0.68][i], f, 0.3, "triangle", 0.12)); break;
      case "lose": [392, 349, 311, 262].forEach((f, i) => tone(i * 0.24, f, 0.34, "triangle", 0.1)); break;
    }
  } catch { /* no audio here; the game is fine without it */ }
}
