// ============================================
// MarkedSlider `onRangeEdge` — pressable caps at the ends of the range box
// (owner, 2026-12-02). A press reports its edge and never starts a drag.
// ============================================
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { bandFor } from "./geometry";
import { MarkedSlider } from "./MarkedSlider";

let sizer: FakeSizer;
beforeAll(() => {
  sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const DOMAIN: readonly [number, number] = [0, 200];
const RANGE: readonly [number, number] = [40, 60];

describe("MarkedSlider onRangeEdge", () => {
  it("draws two caps at the box's top and bottom, top first", () => {
    const { container } = render(() => (
      <MarkedSlider
        domain={DOMAIN}
        range={RANGE}
        prior={50}
        value={50}
        label="Ana"
        onRangeEdge={() => {}}
      />
    ));
    const caps = [
      ...container.querySelectorAll<SVGGElement>(".sui-marked-slider__cap"),
    ];
    const band = bandFor(DOMAIN, RANGE, 260);
    expect(caps.map((c) => c.getAttribute("data-edge"))).toEqual(["max", "min"]);
    expect(
      caps.map((c) => c.querySelector("rect")?.getAttribute("y")),
    ).toEqual([String(band.y - 6), String(band.y + band.height - 6)]);
  });

  it("reports the edge on a press, and a press starts no drag", () => {
    const onRangeEdge = vi.fn();
    const onDragStart = vi.fn();
    render(() => (
      <MarkedSlider
        domain={DOMAIN}
        range={RANGE}
        prior={50}
        value={50}
        label="Ana"
        onRangeEdge={onRangeEdge}
        onDragStart={onDragStart}
      />
    ));
    const max = screen.getByRole("button", { name: "Edit the max of Ana" });
    fireEvent.pointerDown(max);
    fireEvent.click(max);
    fireEvent.click(
      screen.getByRole("button", { name: "Edit the min of Ana" }),
    );
    expect(onRangeEdge.mock.calls).toEqual([["max"], ["min"]]);
    expect(onDragStart).not.toHaveBeenCalled();
  });

  it("moves no value on an arrow key pressed on a cap", () => {
    const onChange = vi.fn();
    render(() => (
      <MarkedSlider
        domain={DOMAIN}
        range={RANGE}
        prior={50}
        value={50}
        label="Ana"
        onRangeEdge={() => {}}
        onChange={onChange}
      />
    ));
    fireEvent.keyDown(
      screen.getByRole("button", { name: "Edit the max of Ana" }),
      { key: "ArrowUp" },
    );
    expect(onChange).not.toHaveBeenCalled();
  });

  it("draws no caps without the callback", () => {
    const { container } = render(() => (
      <MarkedSlider
        domain={DOMAIN}
        range={RANGE}
        prior={50}
        value={50}
        label="Ana"
      />
    ));
    expect(container.querySelector(".sui-marked-slider__cap")).toBeNull();
  });

  it("presses a cap with Enter, as a button", () => {
    const onRangeEdge = vi.fn();
    render(() => (
      <MarkedSlider domain={DOMAIN} range={RANGE} prior={50} value={50} label="Ana" onRangeEdge={onRangeEdge} />
    ));
    fireEvent.keyDown(screen.getByRole("button", { name: "Edit the min of Ana" }), { key: "Enter" });
    expect(onRangeEdge).toHaveBeenCalledWith("min");
  });
});
