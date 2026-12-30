import { describe, expect, it } from "vitest";
import { bandFillsOf, lineStrokeOf } from "./lineTone";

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

  it("gives a line its own colour, and keeps the tone's width and dash", () => {
    const plain = lineStrokeOf("context", FALLBACK);
    expect(lineStrokeOf("context", FALLBACK, "teal")).toEqual({
      ...plain,
      stroke: "teal",
    });
    expect(lineStrokeOf("edge", FALLBACK, "teal").stroke).toBe(
      "color-mix(in srgb, teal var(--sui-chart-edge-share, 45%), transparent)",
    );
    expect(lineStrokeOf(undefined, FALLBACK, "teal").stroke).toBe("teal");
  });

  it("washes a focus band in its line's colour", () => {
    expect(bandFillsOf("focus", "h", "teal").positive).toContain("teal");
    expect(bandFillsOf("focus", "h").positive).toContain("--sui-primary");
    expect(bandFillsOf("gap", "h", "teal").positive).not.toContain("teal");
  });

  it("gives each tone its own look", () => {
    const tones = [
      "focus",
      "context",
      "faint",
      "baseline",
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

describe("a context line's thickness and dash", () => {
  it("come from tokens, with today's values as the fallback", () => {
    expect(lineStrokeOf("context", FALLBACK)).toMatchObject({
      "stroke-width": "var(--sui-chart-context-line, 1.25px)",
      "stroke-dasharray": "var(--sui-chart-context-dash, 3 2)",
    });
  });
});

describe("a faint line", () => {
  it("is dashed and at half strength", () => {
    const s = lineStrokeOf("faint", FALLBACK);
    expect(s["stroke-dasharray"]).toBe("3 2");
    expect(s["stroke-opacity"]).toBe("0.5");
    expect(s["stroke-width"]).toBe("var(--sui-chart-faint-line, 1px)");
  });
});

describe("the baseline", () => {
  it("is solid, in the text's color", () => {
    const s = lineStrokeOf("baseline", FALLBACK);
    expect(s["stroke-dasharray"]).toBeUndefined();
    expect(s.stroke).toContain("--sui-text-primary");
  });
});
