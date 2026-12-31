import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { CalendarDayStack, CalendarLegend, type ScheduleCell } from ".";

const BLOCKS = [
  { key: "morning", name: "Morning", hours: "9–12", start: 540, end: 720 },
  { key: "afternoon", name: "Afternoon", hours: "1–4", start: 780, end: 960 },
];
const LANES = [
  { key: "Peter", name: "Peter" },
  { key: "Sara", name: "Sara" },
];
const ITEMS: Record<string, Record<string, ScheduleCell[]>> = {
  Peter: {
    morning: [
      { client: "stax", what: "pipeline import" },
      { client: "rth", what: "PDF polish" },
    ],
    afternoon: [{ client: "diddit", what: "HUD review" }],
  },
  Sara: { morning: [], afternoon: [{ reason: "Out" }] },
};
/** Wed 10:30: half of the morning has gone. */
const NOW = { day: 2, minute: 630 };

const mount = (over: Partial<Parameters<typeof CalendarDayStack>[0]> = {}) =>
  render(() => (
    <CalendarDayStack day="Wed" dayIndex={2} blocks={BLOCKS} lanes={LANES} items={ITEMS} now={NOW} {...over} />
  )).container;

const rows = (root: HTMLElement) =>
  [...root.querySelectorAll(".sui-cal-day-stack__lane")].map((r) => [
    r.querySelector(".sui-cal-day-stack__name")?.textContent,
    [...r.querySelectorAll(".sui-cal-day-stack__card")].map((c) => c.textContent),
  ]);

describe("CalendarDayStack", () => {
  it("repeats every lane's name in every block, with one card per item: none, one or several", () => {
    const root = mount();
    expect(rows(root)).toEqual([
      ["Peter", ["staxpipeline import", "rthPDF polish"]],
      ["Sara", []],
      ["Peter", ["diddit" + "HUD review"]],
      ["Sara", ["Out"]],
    ]);
    expect(
      [...root.querySelectorAll(".sui-cal-day-stack__title")].map((t) => t.textContent),
    ).toEqual(["Morning9–12", "Afternoon1–4"]);
  });

  it("a block with no item, or no entry at all, says so in words", () => {
    const empties = (root: HTMLElement) =>
      [...root.querySelectorAll(".sui-cal-day-stack__empty")].map((e) => e.textContent);
    expect(empties(mount())).toEqual(["Nothing scheduled"]);
    expect(empties(mount({ items: {}, emptyLabel: "Free" }))).toEqual(["Free", "Free", "Free", "Free"]);
  });

  it("the current block's cards are buttons with the elapsed share; the rest are not", () => {
    const root = mount();
    const cards = [...root.querySelectorAll<HTMLElement>(".sui-cal-day-stack__card")];
    expect(cards.map((c) => [c.tagName, c.dataset.state, c.dataset.progress])).toEqual([
      ["BUTTON", "current", "10"],
      ["BUTTON", "current", "10"],
      ["DIV", "future", undefined],
      ["DIV", "n/a", undefined],
    ]);
    const states = (now: { day: number; minute: number }) =>
      [...mount({ now }).querySelectorAll<HTMLElement>(".sui-cal-day-stack__block")].map((b) => b.dataset.state);
    expect(states({ day: 2, minute: 800 })).toEqual(["past", "current"]);
    expect(states({ day: 3, minute: 0 })).toEqual(["past", "past"]);
  });

  it("pressing any of a lane's current cards selects that lane, and all of them show it", () => {
    const onSelectLane = vi.fn();
    const root = mount({ selectedLane: "Peter", onSelectLane });
    const buttons = [...root.querySelectorAll("button")];
    expect(buttons.map((b) => b.getAttribute("aria-pressed"))).toEqual(["true", "true"]);
    fireEvent.click(buttons[1]);
    expect(onSelectLane).toHaveBeenCalledWith("Peter");
  });

  it("titles say who, when and what; no inline style", () => {
    const root = mount();
    expect(root.querySelector("button")?.title).toBe("Peter, Wed Morning: stax, pipeline import. Show its tasks.");
    expect(root.querySelectorAll("[style]").length).toBe(0);
    expect(root.querySelector("section")?.getAttribute("aria-label")).toBe("Wed schedule");
  });
});

describe("CalendarLegend compact", () => {
  it("marks the compact form and keeps the three labels", () => {
    const { container } = render(() => <CalendarLegend compact />);
    expect(container.querySelector(".sui-cal-day-grid__legend--compact")).not.toBeNull();
    expect([...container.querySelectorAll(".sui-legend__item")].map((i) => i.textContent)).toEqual(["Past", "Now", "Not available"]);
    expect(render(() => <CalendarLegend />).container.querySelector(".sui-cal-day-grid__legend--compact")).toBeNull();
  });
});
