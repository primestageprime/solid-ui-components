import { describe, expect, it } from "vitest";
import { lineStrokeOf } from "./lineTone";

const FALLBACK = { stroke: "var(--x)", "stroke-width": "2" } as const;

describe("lineStrokeOf", () => {
  it("keeps the caller's stroke when the line has no tone", () => {
    expect(lineStrokeOf(undefined, FALLBACK)).toEqual(FALLBACK);
  });

  it("draws focus in the primary colour, solid unless the theme dashes it", () => {
    const s = lineStrokeOf("focus", FALLBACK);
    expect(s.stroke).toContain("--sui-primary");
    expect(s["stroke-dasharray"]).toContain("--sui-chart-focus-dash");
  });

  it("dashes context through the theme's context dash", () => {
    expect(lineStrokeOf("context", FALLBACK)["stroke-dasharray"]).toContain(
      "--sui-chart-context-dash",
    );
  });

  it("gives each tone its own look", () => {
    const tones = [
      "focus",
      "context",
      "edge",
      "floor",
      "opening",
      "goal",
    ] as const;
    const looks = new Set(
      tones.map((t) => JSON.stringify(lineStrokeOf(t, FALLBACK))),
    );
    expect(looks.size).toBe(tones.length);
  });
});
