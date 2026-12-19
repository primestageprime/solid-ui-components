import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { PaySlider, createPaySlider, payDomainOf, payDragRangeOf, payPercentOf, paySideOf } from "./PaySlider";

describe("payDomainOf", () => {
  it("is the range when the pay sits inside it", () => {
    expect(payDomainOf(70_000, [60_000, 80_000])).toEqual([60_000, 80_000]);
  });
  it("widens just enough to hold a pay or a saved pay outside the range", () => {
    expect(payDomainOf(90_000, [60_000, 80_000])).toEqual([60_000, 90_000]);
    expect(payDomainOf(70_000, [60_000, 80_000], 55_000)).toEqual([55_000, 80_000]);
  });
});

describe("payDomainOf with a shared axis", () => {
  it("is the axis, so rows that share it place one pay at one x", () => {
    expect(payDomainOf(70_000, [60_000, 80_000], undefined, [40_000, 90_000])).toEqual([40_000, 90_000]);
  });
  it("widens the axis only to hold this row's pay", () => {
    expect(payDomainOf(95_000, [60_000, 80_000], undefined, [40_000, 90_000])).toEqual([40_000, 95_000]);
  });
  it("with no range and no axis, is the pay alone", () => {
    expect(payDomainOf(70_000, null)).toEqual([70_000, 70_000]);
  });
});

describe("paySideOf and payDragRangeOf", () => {
  it("names the side a pay sits on, or none inside", () => {
    expect(paySideOf(90, [60, 80])).toBe("above");
    expect(paySideOf(50, [60, 80])).toBe("below");
    expect(paySideOf(70, [60, 80])).toBeNull();
    expect(paySideOf(70, null)).toBeNull();
  });
  it("clamps a drag to the range inside it; outside it, or with none, the whole domain", () => {
    expect(payDragRangeOf(70, [60, 80], [40, 90])).toEqual([60, 80]);
    expect(payDragRangeOf(85, [60, 80], [40, 90])).toEqual([40, 90]);
    expect(payDragRangeOf(70, null, [40, 90])).toEqual([40, 90]);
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

  it("draws the range as a whisker, and none with no range", () => {
    const ranged = render(() => <PaySlider label="a" value={70} range={[60, 80]} />);
    expect(ranged.container.querySelectorAll(".sui-pay-slider__stop")).toHaveLength(2);
    expect(ranged.container.querySelector(".sui-pay-slider__whisker")).not.toBeNull();
    expect(ranged.container.querySelector("[data-free]")).toBeNull();
    const free = render(() => <PaySlider label="b" value={70} range={null} axis={[40, 90]} />);
    expect(free.container.querySelector("[data-free]")).not.toBeNull();
  });

  it("names the side of a typed pay off its range", () => {
    const { container } = render(() => <PaySlider label="a" value={50} range={[60, 80]} />);
    expect(container.querySelector("[data-side]")?.getAttribute("data-side")).toBe("below");
  });

  it("says so in the drag pill at a range end", () => {
    const { container } = render(() => <PaySlider label="a" value={80} range={[60, 80]} axis={[40, 90]} />);
    const pill = container.querySelector(".sui-pay-slider__value");
    expect(pill?.hasAttribute("data-edge")).toBe(true);
    expect(pill?.textContent).toBe("Top of range · type to go past");
  });

  it("is a bar with no handle when read-only", () => {
    const Bar = createPaySlider({ readOnly: true });
    const { container, queryByRole } = render(() => <Bar label="Group" value={70} range={[60, 80]} />);
    expect(queryByRole("slider")).toBeNull();
    expect(container.querySelector(".sui-pay-slider--bar")).not.toBeNull();
  });
});

describe("pointer drags", () => {
  // Kobalte measures the track it registered through its own ref. A `ref`
  // passed to the Track replaced that registration, and every pointer press
  // then failed (2026-12-19): only keys moved the pay.
  it("moves the pay on a pointer press on the track", async () => {
    const { fireEvent } = await import("@solidjs/testing-library");
    const { vi } = await import("vitest");
    const Slider = createPaySlider({});
    const onChange = vi.fn();
    const { container } = render(() => (
      <Slider label="Pay" value={50_000} range={[40_000, 60_000]} axis={[40_000, 60_000]} step={1_000} onChange={onChange} />
    ));
    const track = container.querySelector(".sui-pay-slider__track") as HTMLElement;
    track.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 24, right: 100, bottom: 24, x: 0, y: 0, toJSON: () => ({}) });
    track.setPointerCapture = () => {};
    fireEvent.pointerDown(track, { clientX: 75, clientY: 12, pointerId: 1 });
    expect(onChange).toHaveBeenCalledWith(55_000);
  });
});

describe("expand", () => {
  // The listener that opens the wide track must arm on mount. It once read
  // the track's element in a ref callback, before the element had a parent,
  // so it never armed and the track never widened (2026-12-19).
  it("opens the wide track on a press on the handle", async () => {
    const { fireEvent } = await import("@solidjs/testing-library");
    const Slider = createPaySlider({ expand: 3 });
    const { container } = render(() => (
      <div data-slider-room="">
        <Slider label="Pay" value={50_000} range={[40_000, 60_000]} axis={[40_000, 60_000]} />
      </div>
    ));
    const track = container.querySelector(".sui-pay-slider__track") as HTMLElement;
    track.getBoundingClientRect = () => ({ left: 0, top: 0, width: 44, height: 24, right: 44, bottom: 24, x: 0, y: 0, toJSON: () => ({}) });
    track.setPointerCapture = () => {};
    const handle = container.querySelector(".sui-pay-slider__handle") as HTMLElement;
    expect(container.querySelector(".sui-pay-slider__wide")).toBeNull();
    fireEvent.pointerDown(handle, { clientX: 22, clientY: 12, pointerId: 1 });
    expect(container.querySelector(".sui-pay-slider__wide")).not.toBeNull();
  });
});
