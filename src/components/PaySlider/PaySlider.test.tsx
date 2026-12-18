import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { PaySlider, createPaySlider, payDomainOf, payPercentOf } from "./PaySlider";

describe("payDomainOf", () => {
  it("is the range when the pay sits inside it", () => {
    expect(payDomainOf(70_000, [60_000, 80_000])).toEqual([60_000, 80_000]);
  });
  it("widens just enough to hold a pay or a saved pay outside the range", () => {
    expect(payDomainOf(90_000, [60_000, 80_000])).toEqual([60_000, 90_000]);
    expect(payDomainOf(70_000, [60_000, 80_000], 55_000)).toEqual([55_000, 80_000]);
  });
});

describe("payPercentOf", () => {
  it("places a value on the domain", () => {
    expect(payPercentOf(70, [60, 80])).toBe(50);
    expect(payPercentOf(60, [60, 80])).toBe(0);
  });
  it("stands everything at the middle of a flat domain", () => {
    expect(payPercentOf(5, [5, 5])).toBe(50);
  });
});

describe("PaySlider", () => {
  it("draws a handle named by its label, valued in the caller's words", () => {
    const { getAllByRole } = render(() => (
      <PaySlider label="Pay of Field tech" value={70_000} range={[60_000, 80_000]} format={(v) => `$${v / 1000}k`} />
    ));
    const handle = getAllByRole("slider").find((e) => e.getAttribute("aria-label") !== null)!;
    expect(handle.getAttribute("aria-label")).toBe("Pay of Field tech");
    expect(handle.getAttribute("aria-valuetext")).toBe("$70k");
  });

  it("says which way the pay moved from the saved pay", () => {
    const up = render(() => <PaySlider label="a" value={75} saved={70} range={[60, 80]} />);
    expect(up.container.querySelector("[data-direction]")?.getAttribute("data-direction")).toBe("up");
    const down = render(() => <PaySlider label="b" value={65} saved={70} range={[60, 80]} />);
    expect(down.container.querySelector("[data-direction]")?.getAttribute("data-direction")).toBe("down");
  });

  it("is a bar with no handle when read-only", () => {
    const Bar = createPaySlider({ readOnly: true });
    const { container, queryByRole } = render(() => <Bar label="Group" value={70} range={[60, 80]} />);
    expect(queryByRole("slider")).toBeNull();
    expect(container.querySelector(".sui-pay-slider--bar")).not.toBeNull();
  });
});
