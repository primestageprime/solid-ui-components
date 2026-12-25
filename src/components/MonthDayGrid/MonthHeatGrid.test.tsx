import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { MonthDayGrid, MonthHeatGrid } from "./variants";
import { dayFill } from "./MonthDayGrid";

const fillOf = (c: HTMLElement, iso: string) =>
  c
    .querySelector(`[data-day="${iso}"] .sui-month-day-grid__fill`)
    ?.getAttribute("style") ?? null;

describe("dayFill", () => {
  it("clamps to 0..1 and is null when absent", () => {
    expect(dayFill({})).toBeNull();
    expect(dayFill({ fill: Number.NaN })).toBeNull();
    expect(dayFill({ fill: -1 })).toBe(0);
    expect(dayFill({ fill: 0.4 })).toBe(0.4);
    expect(dayFill({ fill: 3 })).toBe(1);
  });
});

describe("MonthHeatGrid", () => {
  it("draws square days with no heads or numbers, each with its fill", () => {
    const { container, getByRole } = render(() => (
      <MonthHeatGrid
        month="2026-11"
        days={{ "2026-11-03": { fill: 0.25 }, "2026-11-04": { fill: 1 } }}
      />
    ));
    const root = getByRole("group");
    expect(root.classList.contains("sui-month-day-grid--square")).toBe(true);
    expect(
      container.querySelectorAll(".sui-month-day-grid__head"),
    ).toHaveLength(0);
    expect(container.querySelectorAll(".sui-month-day-grid__num")).toHaveLength(
      0,
    );
    expect(container.querySelectorAll("[data-day]")).toHaveLength(30);
    expect(fillOf(container, "2026-11-03")).toContain(
      "--sui-month-day-fill: 0.25",
    );
    expect(fillOf(container, "2026-11-04")).toContain(
      "--sui-month-day-fill: 1",
    );
    expect(fillOf(container, "2026-11-05")).toBeNull();
    const day = container.querySelector(
      '[data-day="2026-11-03"]',
    ) as HTMLElement;
    expect(day.getAttribute("aria-label")).toBe("Tuesday, November 3");
  });

  it("dims the whole month when asked", () => {
    const { getByRole } = render(() => (
      <MonthHeatGrid month="2026-11" dimmed />
    ));
    expect(
      getByRole("group").classList.contains("sui-month-day-grid--dimmed"),
    ).toBe(true);
  });
});

describe("MonthDayGrid fill (button cells)", () => {
  it("keeps numbers and heads and lays the fill under the number", () => {
    const { container } = render(() => (
      <MonthDayGrid month="2026-11" days={{ "2026-11-10": { fill: 0.5 } }} />
    ));
    expect(
      container.querySelectorAll(".sui-month-day-grid__head"),
    ).toHaveLength(7);
    const tenth = container.querySelector(
      '[data-day="2026-11-10"]',
    ) as HTMLElement;
    expect(tenth.textContent).toBe("10");
    expect(fillOf(container, "2026-11-10")).toContain(
      "--sui-month-day-fill: 0.5",
    );
  });
});
