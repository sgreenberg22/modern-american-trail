import { useEffect, useRef, useState } from "react";

/** Seconds left, ticking smoothly. Calls `onEnd` once at zero. `penalty` takes time off. */
export function useCountdown(seconds: number, onEnd: () => void, running = true) {
  const [left, setLeft] = useState(seconds);
  const ref = useRef(seconds);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    if (!running) return;
    let last = performance.now(), done = false;
    const id = setInterval(() => {
      const now = performance.now();
      // Ignore big gaps: the phone was locked or the tab was hidden.
      ref.current = Math.max(0, ref.current - Math.min(0.3, (now - last) / 1000));
      last = now;
      setLeft(ref.current);
      if (ref.current <= 0 && !done) { done = true; clearInterval(id); end.current(); }
    }, 100);
    return () => clearInterval(id);
  }, [running]);
  return { left, penalty: (s: number) => { ref.current = Math.max(0, ref.current - s); }, reset: (s: number) => { ref.current = s; setLeft(s); } };
}

export const shuffle = <T,>(xs: readonly T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
