import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Chart } from "./Chart";
import { useChart, type ChartContextValue } from "./context";
import { HighlightSegments, type HighlightSegment } from "./HighlightSegments";
import {
  AccentHighlightSegments,
  FaintHighlightSegments,
} from "./HighlightSegments.variants";
import { slotId, type Id } from "./slot-types";

const wrapper = (slot: () => JSX.Element) =>
  render(() => (
    <Chart width={200} height={100} xDomain={[0, 10]} yDomain={[0, 100]}>
      {slot()}
    </Chart>
  ));

describe("HighlightSegments — render", () => {
  it("renders one rect per segment", () => {
    const segs: HighlightSegment[] = [
      { id: slotId("a"), start: 1, end: 3, color: "var(--sui-accent)" },
      { id: slotId("b"), start: 5, end: 8, color: "var(--sui-warning)" },
    ];
    const { container } = wrapper(() => <HighlightSegments data={segs} />);
    expect(
      container.querySelectorAll(".sui-chart__highlight-segment").length,
    ).toBe(2);
  });
});

describe("HighlightSegments — reactivity", () => {
  it("appending a segment adds a new rect", async () => {
    const [segs, setSegs] = createSignal<HighlightSegment[]>([
      { id: slotId("a"), start: 1, end: 3, color: "#fff" },
    ]);
    const { container } = wrapper(() => <HighlightSegments data={segs()} />);
    expect(
      container.querySelectorAll(".sui-chart__highlight-segment").length,
    ).toBe(1);
    setSegs([...segs(), { id: slotId("b"), start: 4, end: 6, color: "#fff" }]);
    expect(
      container.querySelectorAll(".sui-chart__highlight-segment").length,
    ).toBe(2);
  });

  it("toggling selectedIds flips data-selected attribute", () => {
    const [sel, setSel] = createSignal<ReadonlySet<Id>>(new Set());
    const segs: HighlightSegment[] = [
      { id: slotId("a"), start: 1, end: 3, color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <HighlightSegments data={segs} selectedIds={sel()} />
    ));
    let rect = container.querySelector(".sui-chart__highlight-segment")!;
    expect(rect.getAttribute("data-selected")).toBeNull();
    setSel(new Set([slotId("a")]));
    rect = container.querySelector(".sui-chart__highlight-segment")!;
    expect(rect.getAttribute("data-selected")).toBe("true");
  });
});

describe("HighlightSegments — callbacks", () => {
  it("onClick fires with domain item + event", () => {
    const seg: HighlightSegment = {
      id: slotId("a"),
      start: 1,
      end: 3,
      color: "#fff",
    };
    const calls: HighlightSegment[] = [];
    const { container } = wrapper(() => (
      <HighlightSegments data={[seg]} onClick={(s) => calls.push(s)} />
    ));
    fireEvent.pointerDown(
      container.querySelector(".sui-chart__highlight-segment")!,
    );
    expect(calls).toEqual([seg]);
  });

  it("onHover follows the chart cursor entering and leaving the segment", () => {
    // Driven by ctx.hoverX, not by the rect's pointer events: sibling slots
    // (PointSeries dots, the crosshair dot, PinMarkers chevrons) intermittently
    // capture the pointer and fire a spurious pointerleave on the rect. The
    // visual hover state was moved onto hoverX for that reason; the callback
    // has to come from the same place or the two report different things.
    const seg: HighlightSegment = {
      id: slotId("a"),
      start: 1,
      end: 3,
      color: "#fff",
    };
    const calls: (HighlightSegment | null)[] = [];
    let setHover: ((x: number | null) => void) | null = null;
    const Probe: Component = () => {
      setHover = useChart().setHoverX;
      return null;
    };
    wrapper(() => (
      <>
        <Probe />
        <HighlightSegments data={[seg]} onHover={(s) => calls.push(s)} />
      </>
    ));
    setHover!(2); // inside [1, 3]
    setHover!(9); // outside
    expect(calls).toEqual([seg, null]);
  });

  it("does not re-fire onHover while the cursor stays inside one segment", () => {
    const seg: HighlightSegment = {
      id: slotId("a"),
      start: 1,
      end: 3,
      color: "#fff",
    };
    const calls: (HighlightSegment | null)[] = [];
    let setHover: ((x: number | null) => void) | null = null;
    const Probe: Component = () => {
      setHover = useChart().setHoverX;
      return null;
    };
    wrapper(() => (
      <>
        <Probe />
        <HighlightSegments data={[seg]} onHover={(s) => calls.push(s)} />
      </>
    ));
    setHover!(1.5);
    setHover!(2);
    setHover!(2.5);
    expect(calls).toEqual([seg]);
  });

  it("keeps the visual hover state and onHover in agreement", () => {
    // The defect this pins: the band stayed painted as hovered while the
    // callback had already reported null, so a consumer rendering detail for
    // the hovered segment lost it under a still-highlighted band.
    const seg: HighlightSegment = {
      id: slotId("a"),
      start: 1,
      end: 3,
      color: "#fff",
    };
    let last: HighlightSegment | null = null;
    let setHover: ((x: number | null) => void) | null = null;
    const Probe: Component = () => {
      setHover = useChart().setHoverX;
      return null;
    };
    const { container } = wrapper(() => (
      <>
        <Probe />
        <HighlightSegments data={[seg]} onHover={(s) => (last = s)} />
      </>
    ));
    setHover!(2);
    const rect = container.querySelector(".sui-chart__highlight-segment")!;
    expect(rect.getAttribute("data-hovered")).toBe("true");
    expect(last).toBe(seg);
  });
});

describe("HighlightSegments — clip-path", () => {
  it("wraps rects in a group with clip-path set to ctx.clip.plotPathUrl()", () => {
    const seg: HighlightSegment = {
      id: slotId("a"),
      start: 1,
      end: 3,
      color: "#fff",
    };
    const { container } = wrapper(() => <HighlightSegments data={[seg]} />);
    const group = container.querySelector(".sui-chart__highlight-segments");
    expect(group).toBeTruthy();
    expect(group!.getAttribute("clip-path")).toMatch(/^url\(#sui-chart-clip-/);
  });
});

describe("HighlightSegments — lanes", () => {
  it("renders full-height when lanes is omitted", () => {
    const segs: HighlightSegment[] = [
      { id: slotId("a"), start: 1, end: 3, color: "#fff" },
    ];
    const { container } = wrapper(() => <HighlightSegments data={segs} />);
    const rect = container.querySelector(".sui-chart__highlight-segment")!;
    expect(rect.getAttribute("y")).toBe("0");
    expect(parseFloat(rect.getAttribute("height")!)).toBeGreaterThan(40);
  });

  it("lanes prop stacks segments vertically by lane", () => {
    const segs: HighlightSegment[] = [
      { id: slotId("a"), start: 1, end: 3, color: "#fff", lane: "topAlarm" },
      { id: slotId("b"), start: 5, end: 7, color: "#fff", lane: "bottomAlarm" },
    ];
    const { container } = wrapper(() => (
      <HighlightSegments data={segs} lanes={["topAlarm", "bottomAlarm"]} />
    ));
    const rects = Array.from(
      container.querySelectorAll<SVGRectElement>(
        ".sui-chart__highlight-segment",
      ),
    );
    expect(rects.length).toBe(2);
    const [r1, r2] = rects;
    // Top lane should have lower y than bottom lane
    expect(parseFloat(r1.getAttribute("y")!)).toBeLessThan(
      parseFloat(r2.getAttribute("y")!),
    );
    // Heights should be roughly equal (each lane = innerHeight / 2)
    expect(parseFloat(r1.getAttribute("height")!)).toBeCloseTo(
      parseFloat(r2.getAttribute("height")!),
      1,
    );
  });

  it("skips segments with unknown lane (warns once)", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const segs: HighlightSegment[] = [
      { id: slotId("a"), start: 1, end: 3, color: "#fff", lane: "ghost" },
    ];
    const { container } = wrapper(() => (
      <HighlightSegments data={segs} lanes={["other"]} />
    ));
    expect(
      container.querySelectorAll(".sui-chart__highlight-segment").length,
    ).toBe(0);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe("HighlightSegments — selected opacity", () => {
  it("applies SELECTED_OPACITY_MULTIPLIER to selected segments", () => {
    // Base fillOpacity 0.2 × multiplier 2.5 → 0.5 on the selected rect.
    const segs: HighlightSegment[] = [
      { id: slotId("a"), start: 1, end: 3, color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <HighlightSegments
        data={segs}
        fillOpacity={0.2}
        selectedIds={new Set([slotId("a")])}
      />
    ));
    const rect = container.querySelector<SVGRectElement>(
      '.sui-chart__highlight-segment[data-selected="true"]',
    )!;
    expect(rect).toBeTruthy();
    expect(parseFloat(rect.getAttribute("opacity")!)).toBeCloseTo(0.5, 5);
  });
});

describe("HighlightSegments — emphasizedIds", () => {
  it("emphasizedIds applies data-emphasized to matching segments", () => {
    const segs: HighlightSegment[] = [
      { id: slotId("a"), start: 1, end: 3, color: "#fff" },
      { id: slotId("b"), start: 5, end: 7, color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <HighlightSegments data={segs} emphasizedIds={new Set([slotId("a")])} />
    ));
    const rects = container.querySelectorAll<SVGRectElement>(
      ".sui-chart__highlight-segment",
    );
    expect(rects[0]?.getAttribute("data-emphasized")).toBe("true");
    expect(rects[1]?.getAttribute("data-emphasized")).toBeNull();
  });

  it("emphasizedIds is independent of selectedIds (both can apply)", () => {
    const segs: HighlightSegment[] = [
      { id: slotId("a"), start: 1, end: 3, color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <HighlightSegments
        data={segs}
        selectedIds={new Set([slotId("a")])}
        emphasizedIds={new Set([slotId("a")])}
      />
    ));
    const rect = container.querySelector<SVGRectElement>(
      ".sui-chart__highlight-segment",
    );
    expect(rect?.getAttribute("data-selected")).toBe("true");
    expect(rect?.getAttribute("data-emphasized")).toBe("true");
  });
});

describe("HighlightSegments — hoverX-driven data-hovered", () => {
  // Probe component grabs the chart context so the test can drive
  // setHoverX directly — sidesteps jsdom's incomplete pointer-event
  // dispatch through the chart's SVG and keeps the assertion focused
  // on the memo → attribute wiring.
  const Probe: Component<{ onCtx: (ctx: ChartContextValue) => void }> = (p) => {
    p.onCtx(useChart());
    return null;
  };

  it('sets data-hovered="true" on the rect whose [start,end] contains hoverX', () => {
    const segs: HighlightSegment[] = [
      { id: slotId("a"), start: 1, end: 3, color: "#fff" },
      { id: slotId("b"), start: 5, end: 7, color: "#fff" },
    ];
    let ctx: ChartContextValue | null = null;
    const { container } = render(() => (
      <Chart width={200} height={100} xDomain={[0, 10]} yDomain={[0, 100]}>
        <Probe onCtx={(c) => (ctx = c)} />
        <HighlightSegments data={segs} />
      </Chart>
    ));
    ctx!.setHoverX(2); // inside seg "a"
    const rects = container.querySelectorAll<SVGRectElement>(
      ".sui-chart__highlight-segment",
    );
    expect(rects[0]?.getAttribute("data-hovered")).toBe("true");
    expect(rects[1]?.getAttribute("data-hovered")).toBeNull();
  });

  it("clears data-hovered when hoverX is null or outside all segments", () => {
    const segs: HighlightSegment[] = [
      { id: slotId("a"), start: 1, end: 3, color: "#fff" },
      { id: slotId("b"), start: 5, end: 7, color: "#fff" },
    ];
    let ctx: ChartContextValue | null = null;
    const { container } = render(() => (
      <Chart width={200} height={100} xDomain={[0, 10]} yDomain={[0, 100]}>
        <Probe onCtx={(c) => (ctx = c)} />
        <HighlightSegments data={segs} />
      </Chart>
    ));
    ctx!.setHoverX(4); // between the two segments
    let hovered = container.querySelectorAll(
      '.sui-chart__highlight-segment[data-hovered="true"]',
    );
    expect(hovered.length).toBe(0);

    ctx!.setHoverX(null);
    hovered = container.querySelectorAll(
      '.sui-chart__highlight-segment[data-hovered="true"]',
    );
    expect(hovered.length).toBe(0);
  });
});

describe("HighlightSegments — curried variants", () => {
  it("AccentHighlightSegments bakes fillOpacity 0.22", () => {
    const seg: HighlightSegment = {
      id: slotId("a"),
      start: 1,
      end: 3,
      color: "#fff",
    };
    const { container } = wrapper(() => (
      <AccentHighlightSegments data={[seg]} />
    ));
    const rect = container.querySelector(".sui-chart__highlight-segment")!;
    expect(parseFloat(rect.getAttribute("opacity")!)).toBeCloseTo(0.22, 2);
  });

  it("Accent renders higher opacity than Faint for identical input", () => {
    // Locks variant differentiation: same data must produce a strictly
    // brighter rendering under Accent than under Faint. If anyone later
    // swaps the baked `fillOpacity` defaults this test catches it.
    const seg: HighlightSegment = {
      id: slotId("a"),
      start: 1,
      end: 3,
      color: "#fff",
    };
    const opacityOf = (root: ParentNode): number =>
      parseFloat(
        root
          .querySelector(".sui-chart__highlight-segment")!
          .getAttribute("opacity")!,
      );
    const faint = wrapper(() => <FaintHighlightSegments data={[seg]} />);
    const accent = wrapper(() => <AccentHighlightSegments data={[seg]} />);
    expect(opacityOf(accent.container)).toBeGreaterThan(
      opacityOf(faint.container),
    );
  });
});
