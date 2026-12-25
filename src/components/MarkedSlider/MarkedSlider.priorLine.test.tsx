// ============================================
// MarkedSlider `priorLine` — the dashed prior line and the always-visible
// delta left of the track (owner, 2026-12-02).
// ============================================
import { render } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { DELTA_LEFT_X, TRACK_X, yFor } from "./geometry";
import { MarkedSlider } from "./MarkedSlider";

let sizer: FakeSizer;
beforeAll(() => {
  sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const DOMAIN: readonly [number, number] = [0, 200];
const RANGE: readonly [number, number] = [40, 60];

describe("MarkedSlider priorLine", () => {
  it("draws a dashed line at the prior and no prior arrow", () => {
    const { container } = render(() => (
      <MarkedSlider
        domain={DOMAIN}
        range={RANGE}
        prior={44}
        value={52}
        label="Ana"
        deltaLabel="+8"
        priorLine
      />
    ));
    const line = container.querySelector(".sui-marked-slider__prior-line");
    const y = yFor(DOMAIN, 44, 260);
    expect(line?.getAttribute("d")).toBe(
      `M ${TRACK_X - 11} ${y} L ${TRACK_X + 11} ${y}`,
    );
    expect(
      container.querySelector(".sui-marked-slider__arrow--prior"),
    ).toBeNull();
  });

  it("puts the delta left of the track, level with the value, always shown", () => {
    const { container } = render(() => (
      <MarkedSlider
        domain={DOMAIN}
        range={RANGE}
        prior={44}
        value={52}
        label="Ana"
        deltaLabel="+8"
        priorLine
      />
    ));
    const text = container.querySelector(".sui-marked-slider__delta");
    expect(text?.textContent).toBe("+8");
    expect(text?.getAttribute("x")).toBe(String(DELTA_LEFT_X));
    expect(text?.getAttribute("y")).toBe(String(yFor(DOMAIN, 52, 260)));
    expect(text?.classList.contains("sui-marked-slider__delta--left")).toBe(
      true,
    );
    expect(text?.classList.contains("sui-marked-slider__reserved")).toBe(false);
  });

  it("draws nothing at the prior while the value has not moved", () => {
    const { container } = render(() => (
      <MarkedSlider
        domain={DOMAIN}
        range={RANGE}
        prior={50}
        value={50}
        label="Ana"
        priorLine
      />
    ));
    expect(
      container.querySelector(".sui-marked-slider__prior-line"),
    ).toBeNull();
  });

  it("keeps the outline arrow without the opt-in", () => {
    const { container } = render(() => (
      <MarkedSlider
        domain={DOMAIN}
        range={RANGE}
        prior={44}
        value={52}
        label="Ana"
      />
    ));
    expect(
      container.querySelector(".sui-marked-slider__prior-line"),
    ).toBeNull();
    expect(
      container.querySelector(".sui-marked-slider__arrow--prior"),
    ).toBeTruthy();
  });
});

describe("MarkedSlider priorLine: the prior band (Peter, 2026-12-02)", () => {
  const bandOf = (prior: number | null, value: number, priorLine = true) =>
    render(() => (
      <MarkedSlider
        domain={DOMAIN}
        range={RANGE}
        prior={prior}
        value={value}
        label="Ana"
        priorLine={priorLine}
      />
    )).container.querySelector(".sui-marked-slider__prior-band");

  it("draws green up and red down, under the dashed line", () => {
    expect(bandOf(44, 52)?.classList).toContain(
      "sui-marked-slider__prior-band--raise",
    );
    expect(bandOf(52, 44)?.classList).toContain(
      "sui-marked-slider__prior-band--cut",
    );
  });

  it("draws none when equal, with no prior, or without priorLine", () => {
    expect(bandOf(50, 50)).toBeNull();
    expect(bandOf(null, 50)).toBeNull();
    expect(bandOf(44, 52, false)).toBeNull();
  });
});
