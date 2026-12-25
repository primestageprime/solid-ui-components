// `callouts: "fit"`: the gauge picks flyouts or corners from its box and its
// scale, and the dial is one size whatever the words say (thorcasting #4517).
import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { map } from "../../fn";
import { leadersFitWidth, leadersMinWidth } from "./geometry";
import {
  type RateGaugeDataProps,
  createRateGauge,
  rateGaugeCalloutLabels,
} from "./RateGauge";

const money = (v: number): string =>
  `${v < 0 ? "-" : ""}$${Math.abs(Math.round(v)).toLocaleString("en-US")}/mo`;
const WORDING = {
  baselineLabel: "Baseline",
  formatAgainst: money,
  formatDelta: money,
};
const Gauge = createRateGauge({
  ...WORDING,
  callouts: "fit",
  title: "Net change",
});
const DOMAIN = [-40_000, 40_000] as const;
const BASE = {
  domain: DOMAIN,
  baseline: 23_091,
  label: "Scenario",
  caution: 0,
};
/** Short to long words: both needles as one, a small difference, a large one. */
const READINGS: readonly RateGaugeDataProps[] = [
  { ...BASE, value: 23_091 },
  { ...BASE, value: 21_459 },
  { ...BASE, value: -39_876 },
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const draw = (data: RateGaugeDataProps, width: number, height: number) => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
    width,
    height,
  } as DOMRect);
  const { container, unmount } = render(() => <Gauge {...data} />);
  const arcs = map(
    (band: Element) =>
      Number(/A\s*([\d.]+)/.exec(band.getAttribute("d") ?? "")?.[1]),
    [...container.querySelectorAll(".sui-rate-gauge__band")],
  );
  const drawn = {
    callouts: container
      .querySelector(".sui-rate-gauge")
      ?.getAttribute("data-callouts"),
    ring: Math.round(Math.max(...arcs) * 10) / 10,
  };
  unmount();
  return drawn;
};

describe('a gauge with callouts "fit"', () => {
  it("draws flyouts where the box has clear room for them, else corners", () => {
    const of = (width: number, height: number) =>
      draw(READINGS[1], width, height).callouts;
    expect([of(1500, 1000), of(600, 400), of(260, 420), of(0, 0)]).toEqual([
      "leaders",
      "leaders",
      "corners",
      "corners",
    ]);
  });

  it("is one layout and one dial for every reading, on both sides of the limit", () => {
    const at = (value: number, baseline: number) =>
      rateGaugeCalloutLabels({ ...BASE, ...WORDING, value, baseline });
    const widest = [
      ...at(40_000, -40_000),
      ...at(-40_000, 40_000),
      ...at(-40_000, -40_000),
    ];
    for (const height of [200, 300, 420, 1000]) {
      const limit = Math.ceil(leadersMinWidth(widest) + height / 2);
      // Past the width where the words stop moving the ring.
      expect(limit).toBeGreaterThan(leadersFitWidth(height, widest));
      for (const [width, callouts] of [
        [limit - 1, "corners"],
        [limit, "leaders"],
        [limit + 35, "leaders"],
      ] as const) {
        const drawn = map(
          (data: RateGaugeDataProps) => draw(data, width, height),
          [...READINGS],
        );
        expect(
          new Set(map((d: { ring: number }) => d.ring, drawn)).size,
          `${width}x${height}`,
        ).toBe(1);
        expect(new Set(map((d) => d.callouts, drawn))).toEqual(
          new Set([callouts]),
        );
      }
    }
  });

  it("dims while newer figures are on their way, and draws a placeholder with none", () => {
    const settling = render(() => <Gauge {...READINGS[0]} settling />);
    expect(
      settling.container.querySelector("[role=meter][data-settling]"),
    ).not.toBeNull();
    settling.unmount();
    const { container } = render(() => <Gauge {...READINGS[0]} pending />);
    expect(container.querySelector("[role=meter]")).toBeNull();
    expect(container.querySelector("[data-gauge-pending]")?.textContent).toBe(
      "Net change—",
    );
  });
});
