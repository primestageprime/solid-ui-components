import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StackedTimelineChart } from "../StackedTimelineChart/StackedTimelineChart";
import { Chart } from "./Chart";

const matchPhone = (phone: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: phone,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));

const series = [
  {
    id: "a",
    label: "A",
    color: "red",
    points: [{ at: new Date("2026-01-01"), value: 1 }],
  },
];
const xDomain: [Date, Date] = [new Date("2026-01-01"), new Date("2026-03-01")];

const down = (el: Element) =>
  el.querySelector(".sui-chart")?.classList.contains("sui-chart--down");

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("time direction", () => {
  it("runs a time view down on a phone", () => {
    matchPhone(true);
    const view = render(() => (
      <StackedTimelineChart series={series} xDomain={xDomain} yDomain={[0, 2]} />
    ));
    expect(down(view.container)).toBe(true);
  });

  it("keeps it rightward on a wide screen, or when asked on a phone", () => {
    matchPhone(false);
    const wide = render(() => (
      <StackedTimelineChart series={series} xDomain={xDomain} yDomain={[0, 2]} />
    ));
    expect(down(wide.container)).toBe(false);
    cleanup();
    matchPhone(true);
    const asked = render(() => (
      <StackedTimelineChart
        series={series}
        xDomain={xDomain}
        yDomain={[0, 2]}
        direction="right"
      />
    ));
    expect(down(asked.container)).toBe(false);
  });

  it("never turns a raw Chart by itself", () => {
    matchPhone(true);
    const view = render(() => (
      <Chart width={200} height={100} xDomain={[0, 10]} yDomain={[0, 1]} />
    ));
    expect(down(view.container)).toBe(false);
  });

  it("picks x from the pointer's height when running down", () => {
    const onPick = vi.fn();
    const view = render(() => (
      <Chart
        width={100}
        height={480}
        direction="down"
        margin={{ top: 0, right: 0, bottom: 48, left: 30 }}
        xDomain={[0, 450]}
        yDomain={[0, 1]}
        onPick={onPick}
      />
    ));
    // jsdom's svg box sits at the origin: 30px of value labels, then time.
    const svg = view.container.querySelector("svg") as SVGSVGElement;
    fireEvent.click(svg, { clientX: 5, clientY: 130 });
    expect(onPick).toHaveBeenCalledWith(100, expect.anything());
  });
});
