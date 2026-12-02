import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { CalendarDayGrid, CalendarLaneHeads, CalendarLegend, cellTitle } from "./CalendarDayGrid";
import type { CalendarBlock, CalendarLane } from "./CalendarDayGrid";
import type { ScheduleCell } from "./cellState";

const BLOCKS: readonly CalendarBlock[] = [
  { key: "am", name: "Morning", hours: "9–12", start: 540, end: 720 },
  { key: "pm", name: "Afternoon", hours: "1–4", start: 780, end: 960 },
];
const LANES: readonly CalendarLane[] = [
  { key: "peter", name: "Peter" },
  { key: "adlai", name: "Adlai" },
  { key: "sara", name: "Sara" },
];
const CELLS: Record<string, Record<string, ScheduleCell>> = {
  peter: { am: { client: "acme", what: "pipeline import" }, pm: { client: "globex", what: "HUD review" } },
  adlai: { am: { client: "acme", what: "permissions" }, pm: { reason: "Out" } },
  sara: { am: { reason: "Thanksgiving" }, pm: { reason: "Thanksgiving" } },
};
// Wednesday (index 2) at 11:05: the morning is current, 125 of 180 minutes in.
const NOW = { day: 2, minute: 665 };

const mount = (over: Partial<Parameters<typeof CalendarDayGrid>[0]> = {}) =>
  render(() => (
    <CalendarDayGrid
      day="Wed"
      dayIndex={2}
      blocks={BLOCKS}
      lanes={LANES}
      cells={CELLS}
      now={NOW}
      selectedLane="peter"
      {...over}
    />
  ));

const cells = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(".sui-cal-day-grid__cell")];

describe("CalendarDayGrid", () => {
  it("every cell carries its lane key in data-lane (the narrow form prints it before the tag, #4678)", () => {
    const { container } = mount();
    const lanes = cells(container).map((c) => c.getAttribute("data-lane"));
    expect(lanes.length).toBeGreaterThan(0);
    expect(lanes.every((l) => l !== null && l !== "")).toBe(true);
  });

  it("tone=now lands on the section as data-tone; CalendarLaneHeads is one heads row sharing the label column; CalendarLegend names the three states with the cell paints (#4678)", () => {
    const { container } = mount({ tone: "now" });
    expect(container.querySelector(".sui-cal-day-grid")?.getAttribute("data-tone")).toBe("now");
    const heads = render(() => <CalendarLaneHeads lanes={LANES} />).container;
    expect(heads.querySelector(".sui-cal-day-grid--heads .sui-cal-day-grid__label")).not.toBeNull();
    expect([...heads.querySelectorAll(".sui-cal-day-grid__head")].map((h) => h.textContent)).toEqual(LANES.map((l) => l.name));
    const legend = render(() => <CalendarLegend tone="now" />).container;
    expect([...legend.querySelectorAll(".sui-legend__item")].map((i) => i.textContent)).toEqual(["Past", "Now", "Not available"]);
    expect([...legend.querySelectorAll(".sui-cal-day-grid__swatch")].map((i) => i.getAttribute("data-state"))).toEqual(["past", "current", "n/a"]);
    expect(legend.querySelector(".sui-cal-day-grid__legend")?.getAttribute("data-tone")).toBe("now");
  });

  it("renders one label per block and one cell per lane per block", () => {
    const { container } = mount();
    expect(container.querySelectorAll(".sui-cal-day-grid__block").length).toBe(2);
    expect(cells(container).length).toBe(6);
    expect(container.textContent).toContain("Morning");
    expect(container.textContent).toContain("9–12");
  });

  it("cell states come from the clock: current morning, future afternoon, n/a where there is a reason", () => {
    const { container } = mount();
    const states = cells(container).map((c) => c.dataset.state);
    expect(states).toEqual(["current", "current", "n/a", "future", "n/a", "n/a"]);
  });

  it("a past day shades every cell that has work and keeps n/a as n/a", () => {
    const { container } = mount({ dayIndex: 1 });
    expect(cells(container).map((c) => c.dataset.state)).toEqual([
      "past", "past", "n/a", "past", "n/a", "n/a",
    ]);
    expect(container.querySelector(".sui-cal-day-grid__now")).toBeNull();
    expect(container.querySelectorAll("button").length).toBe(0);
  });

  it("current cells are buttons with aria-pressed for the selected lane only", () => {
    const { container } = mount();
    const buttons = [...container.querySelectorAll<HTMLButtonElement>("button.sui-cal-day-grid__cell")];
    expect(buttons.length).toBe(2);
    expect(buttons.map((b) => b.getAttribute("aria-pressed"))).toEqual(["true", "false"]);
    expect(buttons.every((b) => b.type === "button")).toBe(true);
  });

  it("the progress fill is quantised into data-progress (11:05 in a 9-12 block is 69% -> 13)", () => {
    const { container } = mount();
    const current = cells(container).filter((c) => c.dataset.state === "current");
    expect(current.every((c) => c.dataset.progress === "13")).toBe(true);
  });

  it("the now line sits on the current block's label and on every current cell, hidden from AT", () => {
    const { container } = mount();
    const lines = [...container.querySelectorAll(".sui-cal-day-grid__now")];
    expect(lines.length).toBe(3);
    expect(lines.every((l) => l.getAttribute("aria-hidden") === "true")).toBe(true);
    expect(container.querySelector(".sui-cal-day-grid__block[data-state='current']")?.textContent).toContain("Morning");
  });

  it("pressing a current cell reports its lane; Enter and Space work because it is a real button", () => {
    const onSelectLane = vi.fn();
    const { container } = mount({ onSelectLane });
    const adlai = container.querySelector<HTMLButtonElement>("button[data-lane='adlai']");
    if (adlai === null) throw new Error("no current cell for adlai");
    fireEvent.click(adlai);
    expect(onSelectLane).toHaveBeenCalledWith("adlai");
    expect(adlai.tabIndex).toBe(0);
  });

  it("hover titles read {person}, {day} {block}: {client}, {what}; n/a gives the reason", () => {
    const { container } = mount();
    const titles = cells(container).map((c) => c.getAttribute("title"));
    expect(titles[0]).toBe("Peter, Wed Morning: acme, pipeline import. Show its tasks.");
    expect(titles[2]).toBe("Sara, Wed Morning: Thanksgiving");
    expect(titles[3]).toBe("Peter, Wed Afternoon: globex, HUD review");
    expect(cellTitle("Sara", "Thu", "Morning", undefined)).toBe("Sara, Thu Morning");
  });

  it("every state is readable without colour: data-state plus text (tag, words or reason)", () => {
    const { container } = mount();
    for (const c of cells(container)) {
      expect(c.dataset.state).toBeTruthy();
      expect(c.textContent?.trim().length).toBeGreaterThan(0);
    }
    expect(container.querySelector(".sui-cal-day-grid__cell[data-state='n/a']")?.textContent).toBe("Thanksgiving");
    expect(container.querySelector(".sui-client-tag")?.textContent).toBe("acme");
  });

  it("sets no inline style on any element", () => {
    const { container } = mount();
    expect(container.querySelectorAll("[style]").length).toBe(0);
  });

  it("lane heads are optional and name the lanes when asked for", () => {
    expect(mount().container.querySelector(".sui-cal-day-grid__heads")).toBeNull();
    const { container } = mount({ laneHeads: true });
    const heads = [...container.querySelectorAll(".sui-cal-day-grid__head")].map((h) => h.textContent);
    expect(heads).toEqual(["Peter", "Adlai", "Sara"]);
  });
});

describe("CalendarDayGrid colour opt-in (diddit #4675)", () => {
  it("is monochrome by default and colored sets data-sui-color=on on the section", () => {
    expect(mount().container.querySelector(".sui-cal-day-grid")?.hasAttribute("data-sui-color")).toBe(false);
    expect(mount({ colored: true }).container.querySelector(".sui-cal-day-grid")?.getAttribute("data-sui-color")).toBe(
      "on",
    );
  });
});
