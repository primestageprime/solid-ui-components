// How the lines are named, by the chart's width.
import { render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils/fakeSizer";
import { pointer } from "../../test-utils/pointer";
import { createPlotLock } from "../Chart/plotLock";
import { type CashflowCell, CashflowScrubChart } from "../CashflowScrubChart";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard } from "./CashflowCompareCard";
import type { ComparedLines, ForecastLine } from "./comparedLines";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-10T00:00:00Z"),
);
const line = (id: string, cents: number): ForecastLine => ({
  id,
  name: `Scenario ${id}`,
  balancesCents: DAYS.map(() => cents),
  color: "rgb(1, 2, 3)",
});
const ONE: ComparedLines = {
  kind: "one",
  line: line("low", 100_000),
  others: [line("mid", 200_000), line("top", 300_000)],
};

let sizer: FakeSizer;
beforeEach(() => {
  sizer = installFakeSizer();
});
afterEach(() => sizer.restore());

const frameOf = (root: HTMLElement): HTMLElement => {
  const frame = root.querySelector<HTMLElement>(".sui-scrub-chart__frame");
  if (!frame) throw new Error("no chart");
  return frame;
};
const cardAt = async (width: number, shown: ComparedLines = ONE) => {
  const { container } = render(() => (
    <CashflowCompareCard days={DAYS} shown={shown} floorCents={50_000} />
  ));
  await sizer.resize(frameOf(container), { width, height: 300 });
  return container;
};
const namesOf = (root: HTMLElement) =>
  [...root.querySelectorAll(".sui-cashflow-scrub-chart__label")].map((el) => el.textContent);
const leadersOf = (root: HTMLElement) =>
  root.querySelectorAll(".sui-cashflow-scrub-chart__leader").length;
const hover = (root: HTMLElement) =>
  pointer(frameOf(root)).move({ clientX: 200, clientY: 60 });
const panelOf = () => document.querySelector(".sui-under-chart-panel");

describe("the names of the lines, by the chart's width", () => {
  it("starts each leader at its line's last point, where a dash starts too but a grey one", async () => {
    const root = await cardAt(1200);
    const starts = [...root.querySelectorAll(".sui-cashflow-scrub-chart__leader")].map(
      (el) => el.getAttribute("d")?.match(/^M([\d.]+) ([\d.]+)H/)?.slice(1).map(Number),
    );
    const ends = [...root.querySelectorAll(".sui-cashflow-scrub-chart__line")].map((el) => {
      const points = el.getAttribute("points")?.split(" ") ?? [];
      // Grey dashes start on the first day, so that equal lines dash together.
      const isGrey = el.getAttribute("data-tone") === "faint";
      return points[isGrey ? points.length - 1 : 0]?.split(",").map(Number);
    });
    expect(starts).toHaveLength(4);
    for (const start of starts) {
      const near = ends.some(
        (end) =>
          Math.abs((end?.[0] ?? 0) - (start?.[0] ?? 99)) < 0.1 &&
          Math.abs((end?.[1] ?? 0) - (start?.[1] ?? 99)) < 0.1,
      );
      expect(near).toBe(true);
    }
  });

  it("joins each line and each level to its name on a wide chart", async () => {
    const root = await cardAt(1200);
    expect(namesOf(root)).toHaveLength(4);
    expect(leadersOf(root)).toBe(4);
  });

  it("has the names alone on a narrower chart", async () => {
    const widths = [600, 560, 520, 480, 440, 400];
    const cases = [];
    for (const width of widths) {
      const root = await cardAt(width);
      cases.push(`${namesOf(root).length} names, ${leadersOf(root)} leaders`);
    }
    expect(new Set(cases)).toContain("4 names, 0 leaders");
  });

  it("lists every line under a chart too narrow for names, in place of the card", async () => {
    const root = await cardAt(240);
    expect(namesOf(root)).toEqual([]);
    expect(panelOf()).toBeNull();
    hover(root);
    expect(root.querySelector("[data-hover-row]")).toBeNull();
    const rows = [...(panelOf()?.querySelectorAll("[data-hover-row]") ?? [])];
    // The selected line first, then the most cash.
    expect(rows.map((row) => row.textContent)).toEqual([
      "Scenario low$1,000",
      "Scenario top$3,000",
      "Scenario mid$2,000",
    ]);
    const labels = [...root.querySelectorAll("[data-readout-label]")];
    expect(labels.map((el) => el.textContent)).toEqual([
      "$2,000 below highest",
      "$1,000 below lowest",
    ]);
  });

  it("has one case for every chart on a lock with shared names", async () => {
    const lock = createPlotLock({ labels: "shared" });
    const cells: CashflowCell[] = DAYS.map((day) => ({
      ...day,
      cashflowCents: 0,
      balanceCents: 100_000,
    }));
    const seen: Record<string, string> = {};
    const chart = (id: string, label: string) => (
      <CashflowScrubChart
        cells={cells}
        selected={0}
        onScrub={() => {}}
        lineLabel={label}
        lineLabelPlacement="right"
        plotLock={lock}
        namesByWidth
        renderReadout={(_, names) => {
          seen[id] = names;
          return null;
        }}
      />
    );
    const { container } = render(() => (
      <>
        {chart("short", "A")}
        {chart("long", "A scenario with a long name")}
      </>
    ));
    await sizer.resizeAll({ width: 1400, height: 300 });
    expect(seen).toEqual({ short: "names", long: "names" });
    await sizer.resizeAll({ width: 300, height: 300 });
    expect(seen).toEqual({ short: "panel", long: "panel" });
    expect(leadersOf(container)).toBe(0);
  });
});

describe("a pointer on a name", () => {
  const LINE = ".sui-cashflow-scrub-chart__line";
  const NONE: ComparedLines = {
    kind: "none",
    lines: [line("low", 100_000), line("mid", 200_000), line("top", 300_000)],
  };
  // jsdom resolves no token, and the chart lights only a line that paints.
  const painted = (shown: ComparedLines) =>
    render(() => (
      <>
        <style>{`${LINE} { stroke: rgb(9, 9, 9); }`}</style>
        <CashflowCompareCard days={DAYS} shown={shown} floorCents={50_000} />
      </>
    )).container;
  const nameIn = (root: HTMLElement, text: string): Element => {
    const name = [
      ...root.querySelectorAll(".sui-cashflow-scrub-chart__label-group"),
    ].find((g) => g.textContent === text);
    if (!name) throw new Error(`no name ${text}`);
    return name;
  };
  const wide = async (shown: ComparedLines) => {
    const root = painted(shown);
    await sizer.resize(frameOf(root), { width: 1200, height: 300 });
    return root;
  };
  const strokes = (root: HTMLElement) =>
    [...root.querySelectorAll(LINE)].map((el) => el.getAttribute("stroke"));

  it.each(["Scenario low", "Scenario top", "Cash floor"])(
    "lights only the line, the leader and the name of %s",
    async (text) => {
      const root = await wide(NONE);
      const name = nameIn(root, text);
      name.dispatchEvent(new MouseEvent("pointerenter"));
      for (const part of ["line", "leader", "label"]) {
        const block = `.sui-cashflow-scrub-chart__${part}`;
        expect(root.querySelectorAll(`${block}--highlighted`)).toHaveLength(1);
        expect(root.querySelectorAll(`${block}--muted`)).toHaveLength(3);
      }
      // The same element is still under the pointer.
      expect(nameIn(root, text)).toBe(name);
      name.dispatchEvent(new MouseEvent("pointerleave"));
      expect(root.querySelector('[class*="--muted"]')).toBeNull();
    },
  );

  it("gives a grey line its own colour, and takes it back", async () => {
    const root = await wide(NONE);
    const before = strokes(root);
    expect(before).not.toContain("rgb(1, 2, 3)");
    const name = nameIn(root, "Scenario mid");
    name.dispatchEvent(new MouseEvent("pointerenter"));
    expect(strokes(root).filter((s) => s === "rgb(1, 2, 3)")).toHaveLength(1);
    name.dispatchEvent(new MouseEvent("pointerleave"));
    expect(strokes(root)).toEqual(before);
  });

  it("is the only thing that fades lines: a pointer near one does not", async () => {
    const root = await wide(NONE);
    for (let y = 5; y < 200; y += 5) {
      pointer(frameOf(root)).move({ clientX: 200, clientY: y });
      expect(root.querySelector('[class*="--muted"]')).toBeNull();
    }
  });
});

describe("litId", () => {
  const LINE = ".sui-cashflow-scrub-chart__line";
  const [LOW, MID, TOP, OUT] = [1, 2, 3, 4].map((k) => line(`${k}`, k * 100_000));
  const litIn = (root: HTMLElement) =>
    [...root.querySelectorAll(`${LINE}--highlighted`)].map(
      (el) => el.getAttribute("data-series-id") ?? "main",
    );

  it("lights the scenario's line whatever is selected, and nothing when it is not drawn", () => {
    const [shown, setShown] = createSignal<ComparedLines>({
      kind: "none",
      lines: [LOW, MID, TOP, OUT],
    });
    const [lit, setLit] = createSignal<string | null>(null);
    const { container } = render(() => (
      <>
        <style>{`${LINE} { stroke: rgb(9, 9, 9); }`}</style>
        <CashflowCompareCard days={DAYS} shown={shown()} litId={lit()} />
      </>
    ));
    expect(litIn(container)).toEqual([]);
    setLit("1");
    expect(litIn(container)).toEqual(["main"]);
    setLit("4");
    expect(litIn(container)).toEqual(["4"]);
    // A press selects it: the line stays lit.
    setShown({ kind: "one", line: OUT, others: [LOW, MID, TOP] });
    expect(litIn(container)).toEqual(["main"]);
    setShown({ kind: "pair", primary: LOW, secondary: MID, others: [TOP, OUT] });
    expect(litIn(container)).toEqual([]);
    expect(container.querySelector('[class*="--muted"]')).toBeNull();
    setLit("2");
    expect(litIn(container)).toEqual(["2"]);
    setLit(null);
    expect(container.querySelector('[class*="--muted"]')).toBeNull();
  });
});

describe("onLit", () => {
  it("tells the page which scenario's name is under the pointer, and none for a level", async () => {
    const said: (string | null)[] = [];
    const { container } = render(() => (
      <CashflowCompareCard
        days={DAYS}
        shown={{ kind: "none", lines: [line("low", 100_000), line("top", 300_000)] }}
        floorCents={50_000}
        onLit={(id) => said.push(id)}
      />
    ));
    await sizer.resize(frameOf(container), { width: 1200, height: 300 });
    for (const text of ["Scenario low", "Scenario top", "Cash floor"]) {
      const name = [
        ...container.querySelectorAll(".sui-cashflow-scrub-chart__label-group"),
      ].find((g) => g.textContent === text);
      name?.dispatchEvent(new MouseEvent("pointerenter"));
      name?.dispatchEvent(new MouseEvent("pointerleave"));
    }
    expect(said).toEqual(["low", null, "top", null, null, null]);
  });
});
