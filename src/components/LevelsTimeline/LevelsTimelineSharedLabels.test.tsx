// LevelsTimeline SHARED LABELS (owner, 2026-12-18): on a lock made with
// `{ labels: "shared" }` the rails are named in the right gutter while the
// lock's mode is "right", and not at all in "legend" mode; `emphasis` keeps
// one rail at full strength and mutes the rest.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { createPlotLock } from "../Chart/plotLock";
import { LevelsTimeline } from "./LevelsTimeline";
import type { Level, TimeDomain } from "./geometry";

const DOMAIN: TimeDomain = [new Date("2025-01-01"), new Date("2026-01-01")];
const at = new Date("2025-01-01");
const LEVELS: readonly Level[] = [
  { id: "tech", label: "Field tech", value: 70_000, points: [{ at, count: 2 }] },
  { id: "app", label: "Apprentice", value: 43_000, points: [{ at, count: 1 }] },
];

const names = (c: HTMLElement) =>
  [...c.querySelectorAll(".sui-levels-timeline__rail-label")].map((e) => e.textContent);

describe("LevelsTimeline shared labels", () => {
  it("names every rail at its right end on a shared lock", () => {
    const { container } = render(() => (
      <LevelsTimeline levels={LEVELS} mutations={[]} domain={DOMAIN} plotLock={createPlotLock({ labels: "shared" })} />
    ));
    expect(names(container).sort()).toEqual(["Apprentice", "Field tech"]);
  });

  it("names nothing on a lock that does not share labels", () => {
    const { container } = render(() => (
      <LevelsTimeline levels={LEVELS} mutations={[]} domain={DOMAIN} plotLock={createPlotLock()} />
    ));
    expect(names(container)).toEqual([]);
  });

  it("keeps the emphasised rail and mutes the others", () => {
    const { container } = render(() => (
      <LevelsTimeline levels={LEVELS} mutations={[]} domain={DOMAIN} emphasis="tech" />
    ));
    const cls = (id: string) => container.querySelector(`[data-level='${id}']`)?.getAttribute("class") ?? "";
    expect(cls("tech")).toContain("--highlighted");
    expect(cls("app")).toContain("--muted");
  });
});
