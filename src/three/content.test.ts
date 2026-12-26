import { describe, expect, it } from "vitest";
import { BILLBOARDS, DECREES, epilogue, LANDMARKS, newGame, reaction, TALKS, type GameState } from "../engine";
import { EVENTS } from "../engine/data/events";
import { MAJOR_STOPS } from "../engine/data/route";
import { castFor } from "./cast";
import { DIORAMAS } from "./dioramas";
import { build } from "./geo";
import { MODEL_NAMES, parts } from "./models";

describe("3D content", () => {
  it("every event stages one to three models that exist", () => {
    for (const e of EVENTS) {
      const cast = castFor(e);
      expect(cast.length, e.id).toBeGreaterThan(0);
      expect(cast.length, e.id).toBeLessThanOrEqual(3);
      for (const c of cast) expect(MODEL_NAMES, e.id).toContain(c);
    }
  });

  it("the cast is varied, not the same few props", () => {
    expect(new Set(EVENTS.flatMap(castFor)).size).toBeGreaterThan(45);
  });

  it("every model builds valid geometry", () => {
    for (const n of MODEL_NAMES) {
      const g = build(parts(n));
      expect(Array.from(g.getAttribute("position").array).every(Number.isFinite), n).toBe(true);
    }
  });

  it("every major stop has a diorama with the spots its screen needs", () => {
    for (const s of MAJOR_STOPS) {
      const d = DIORAMAS[s.id];
      expect(d, s.id).toBeDefined();
      expect(d.signs.length, s.id).toBeGreaterThan(0);
      const need = s.kind === "paradise" ? ["shop", "garage", "rest"] : s.kind === "hostile" ? ["shop", "talk", "scavenge", "work", "layLow", "motel"] : [];
      for (const n of need) expect(Object.keys(d.spots), s.id).toContain(n);
    }
    expect(Object.keys(LANDMARKS).every(id => DIORAMAS[id])).toBe(true);
  });
});

describe("written content", () => {
  it("checkpoint talks have one good, one middling and one bad reply", () => {
    expect(TALKS.length).toBeGreaterThanOrEqual(24);
    for (const t of TALKS) expect(t.replies.map(r => Math.sign(r.sus - 6)), t.ask).toEqual([-1, 0, 1]);
  });
  it("decrees are unique and state their rule", () => {
    expect(new Set(DECREES.map(d => d.id)).size).toBe(DECREES.length);
    for (const d of DECREES) expect(d.rule.length, d.id).toBeGreaterThan(10);
  });
  it("billboards are short enough to read at 60 mph", () => { for (const b of Object.values(BILLBOARDS).flat()) expect(b.length, b).toBeLessThanOrEqual(42); });
  it("survivors get an epilogue and everyone has something to say", () => {
    const s = newGame({ seed: "epi" });
    const won = { ...s, stopIndex: s.stops.length - 1, phase: { kind: "over", ending: "full-house" } } as GameState;
    expect(epilogue(won)).toHaveLength(3);
    for (const line of epilogue(won)) expect(line).not.toMatch(/[{}]/);
    expect(reaction(s, true)?.text).toBeTruthy();
    expect(reaction(s, false)?.text).toBeTruthy();
  });
});
