// CashflowChartCard — the card draws its controls and owns the y-axis: every
// test drives it as a page and a reader do, through data and clicks.
import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import type { CashflowCell } from "../CashflowScrubChart";
import { dailyCells } from "../DateAxis";
import { CashflowChartCard, createCashflowChartCard } from "./index";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-20T00:00:00Z"),
);

/** A line that climbs from 0 to `peakDollars`. */
const cellsTo = (peakDollars: number): CashflowCell[] =>
  DAYS.map((day, i) => ({
    ...day,
    cashflowCents: 100,
    balanceCents: Math.round((peakDollars * 100 * i) / (DAYS.length - 1)),
  }));

/** The balance line's last y. Its data ends at the peak, so a taller axis
 *  draws it lower: 0 share = the plot's top. */
const peakY = (root: HTMLElement): number => {
  const points = root
    .querySelector("[data-primary-line]")!
    .getAttribute("points")!
    .trim()
    .split(" ");
  return Number(points[points.length - 1].split(",")[1]);
};

const mount = (peak: number) => {
  const [data, setData] = createSignal({ id: "a", cells: cellsTo(peak) });
  const { container } = render(() => (
    <CashflowChartCard
      datasetId={data().id}
      cells={data().cells}
      selected={0}
      onScrub={() => {}}
    />
  ));
  return {
    container,
    show: (next: number, id = data().id) =>
      setData({ id, cells: cellsTo(next) }),
  };
};

const pickMode = async (label: string) => {
  fireEvent.click(screen.getByRole("button", { name: "Y-axis mode" }));
  const row = await screen.findByText(label);
  fireEvent.click(row);
};

const settled = () => new Promise((resolve) => setTimeout(resolve, 600));

describe("CashflowChartCard", () => {
  it("draws the title, the y-axis button and full screen; the chart fills", () => {
    const { container } = mount(1_000);
    expect(
      container.querySelector('[data-stacked-title="upper"]')?.textContent,
    ).toBe("Cash Flow");
    expect(
      screen.getByRole("button", {
        name: "Shrink y-axis to fit current values",
      }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Y-axis mode" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Full screen" })).toBeTruthy();
    expect(container.querySelector(".sui-scrub-chart--fill")).toBeTruthy();
  });

  it("auto: grows at once, holds a fall, and shrinks on the button", async () => {
    const { container, show } = mount(1_000);
    const top = peakY(container);
    show(2_000);
    await waitFor(() => expect(peakY(container)).toBeCloseTo(top, 0));
    show(1_000);
    await settled();
    expect(peakY(container)).toBeGreaterThan(top + 5);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Shrink y-axis to fit current values",
      }),
    );
    await waitFor(() => expect(peakY(container)).toBeCloseTo(top, 0));
  });

  it("full auto: follows the data both ways", async () => {
    const { container, show } = mount(1_000);
    const top = peakY(container);
    await pickMode("Full auto");
    show(2_000);
    expect(peakY(container)).toBeCloseTo(top, 0);
    show(500);
    expect(peakY(container)).toBeCloseTo(top, 0);
  });

  it("locked: the dialog opens on the drawn range, sets it, and holds it", async () => {
    const { container, show } = mount(1_000);
    const top = peakY(container);
    await pickMode("Locked");
    const lock = await screen.findByRole("button", { name: "Lock" });
    const max = document.querySelectorAll<HTMLInputElement>(
      ".sui-number-input__input",
    )[0];
    // The highest line and its headroom.
    expect(max.value).toMatch(/1,040/);
    fireEvent.input(max, { target: { value: "4000" } });
    fireEvent.blur(max);
    fireEvent.click(lock);
    await waitFor(() => expect(peakY(container)).toBeGreaterThan(top + 5));
    const locked = peakY(container);
    show(2_000);
    // The range held, so twice the value draws higher on the same axis.
    expect(peakY(container)).toBeLessThan(locked - 5);
    show(1_000);
    expect(peakY(container)).toBeCloseTo(locked, 0);
  });

  it("a new datasetId fits the axis again", async () => {
    const { container, show } = mount(2_000);
    const top = peakY(container);
    show(500);
    await settled();
    // The same id with new cells is not a new dataset: the axis holds.
    expect(peakY(container)).toBeGreaterThan(top + 5);
    show(500, "b");
    await waitFor(() => expect(peakY(container)).toBeCloseTo(top, 0));
  });

  it("mounts with no cells", () => {
    render(() => <CashflowChartCard cells={[]} />);
    expect(screen.getByRole("button", { name: "Full screen" })).toBeTruthy();
  });

  it("createCashflowChartCard bakes the title in", () => {
    const Card = createCashflowChartCard({
      title: "Cash",
      cellWidth: 40,
      showGridlines: false,
      scrub: false,
      hover: false,
    });
    const { container } = render(() => <Card cells={cellsTo(10)} />);
    expect(
      container.querySelector('[data-stacked-title="upper"]')?.textContent,
    ).toBe("Cash");
  });
});
