// Series colours, the key, dated pill flags and the Today mark
// (Scenarios prototype gaps, 2026-12-18).
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { LevelsTimeline, levelColorAt, levelColors, levelKeyItems } from "./LevelsTimeline";
import { FLAG_BOX_WIDTH, flagBoxWidthFor, flagPositions, todayXOf } from "./geometry";
import type { Level, Mutation, TimeDomain } from "./geometry";

const DOMAIN: TimeDomain = [new Date("2026-12-26"), new Date("2028-06-26")];
const LEVELS: readonly Level[] = [
  { id: "ana", label: "Ana Torres", value: 63_000, points: [{ at: DOMAIN[0], count: 1 }] },
  { id: "ben", label: "Ben Okafor", value: 61_000, points: [{ at: DOMAIN[0], count: 1 }] },
];
const MUTATIONS: readonly Mutation[] = [{ id: "m1", at: new Date("2027-01-27"), label: "Pay changes" }];
const short = (at: number): string =>
  new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

describe("railColors: series", () => {
  it("paints each rail in its level's series colour, in levels order", () => {
    const { container } = render(() => (
      <LevelsTimeline levels={LEVELS} mutations={[]} domain={DOMAIN} railColors="series" />
    ));
    const groups = container.querySelectorAll<SVGGElement>("[data-level]");
    expect(groups[0]?.style.color).toBe(levelColorAt(0));
    expect(groups[1]?.style.color).toBe(levelColorAt(1));
  });

  it("leaves the rails in the one accent by default", () => {
    const { container } = render(() => <LevelsTimeline levels={LEVELS} mutations={[]} domain={DOMAIN} />);
    const group = container.querySelector<SVGGElement>("[data-level]");
    expect(group?.style.color ?? "").toBe("");
  });

  it("keys every named level with the rail's colour and a distinct marker", () => {
    expect(levelKeyItems(LEVELS)).toEqual([
      { label: "Ana Torres", color: levelColorAt(0), marker: "circle" },
      { label: "Ben Okafor", color: levelColorAt(1), marker: "triangle" },
    ]);
  });
});

describe("colorOf", () => {
  it("lends a level its owner's colour and keeps it out of the key", () => {
    const levels: readonly Level[] = [
      ...LEVELS,
      { id: "ana-was", label: "", value: 59_000, colorOf: "ana", points: [{ at: DOMAIN[0], count: 1 }] },
    ];
    expect(levelColors(levels).get("ana-was")).toBe(levelColors(levels).get("ana"));
    expect(levelKeyItems(levels).length).toBe(2);
  });
});

describe("dated flags (formatFlag)", () => {
  it("names the flag by its day on a pill", () => {
    const { container } = render(() => (
      <LevelsTimeline levels={LEVELS} mutations={MUTATIONS} domain={DOMAIN} formatFlag={short} />
    ));
    expect(container.querySelector(".sui-levels-timeline__flag-label")?.textContent).toBe("Jan 27");
    expect(container.querySelector("[data-flag-shape='pill']")).not.toBeNull();
  });

  it("gives every flag one width, the widest label's, never below the number box", () => {
    expect(flagBoxWidthFor(undefined)).toBe(FLAG_BOX_WIDTH);
    expect(flagBoxWidthFor(["1"])).toBe(FLAG_BOX_WIDTH);
    const flags = flagPositions(
      [...MUTATIONS, { id: "m2", at: new Date("2027-09-30"), label: "x" }],
      () => 100,
      undefined,
      short,
    );
    expect(flags[0]?.boxWidth).toBe(flagBoxWidthFor(["Jan 27", "Sep 30"]));
    expect(flags[0]?.boxWidth).toBe(flags[1]?.boxWidth);
  });
});

describe("today", () => {
  it("draws the today rule and its word inside the domain only", () => {
    const { container } = render(() => (
      <LevelsTimeline levels={LEVELS} mutations={[]} domain={DOMAIN} today={DOMAIN[0]} />
    ));
    expect(container.querySelector("[data-today]")?.textContent).toBe("Today");
    expect(todayXOf(new Date("2030-01-01"), DOMAIN, () => 0)).toBeUndefined();
    expect(todayXOf(undefined, DOMAIN, () => 0)).toBeUndefined();
  });
});
