import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { Chart } from "./Chart";
import { TimelineBar, type TimelineBarDatum } from "./TimelineBar";
import { DenseTimelineBar, SparseTimelineBar } from "./TimelineBar.variants";
import { slotId, type Id } from "./slot-types";

const wrapper = (slot: () => JSX.Element) =>
  render(() => (
    <Chart width={400} height={120} xDomain={[0, 10]} yDomain={[0, 100]}>
      {slot()}
    </Chart>
  ));

describe("TimelineBar — render", () => {
  it("renders one rect per datum", () => {
    const bars: TimelineBarDatum[] = [
      {
        id: slotId("a"),
        start: 0,
        end: 2,
        lane: "scheduled",
        color: "var(--sui-accent)",
      },
      {
        id: slotId("b"),
        start: 3,
        end: 5,
        lane: "detected",
        color: "var(--sui-warning)",
      },
    ];
    const { container } = wrapper(() => <TimelineBar data={bars} />);
    expect(container.querySelectorAll(".sui-chart__timeline-bar").length).toBe(
      2,
    );
  });

  it("places each lane at a distinct y position", () => {
    const bars: TimelineBarDatum[] = [
      { id: slotId("a"), start: 0, end: 2, lane: "scheduled", color: "#fff" },
      { id: slotId("b"), start: 0, end: 2, lane: "detected", color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <TimelineBar data={bars} lanes={["scheduled", "detected"]} />
    ));
    const rects = Array.from(
      container.querySelectorAll<SVGRectElement>(".sui-chart__timeline-bar"),
    );
    expect(rects[0].getAttribute("y")).not.toBe(rects[1].getAttribute("y"));
  });

  it("skips bars whose lane is missing from explicit lanes prop", () => {
    const bars: TimelineBarDatum[] = [
      { id: slotId("a"), start: 1, end: 3, lane: "ghost", color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <TimelineBar data={bars} lanes={["scheduled", "detected"]} />
    ));
    expect(container.querySelectorAll(".sui-chart__timeline-bar").length).toBe(
      0,
    );
  });

  it("unknown-lane drop is silent + warns once (mirrors HighlightSegments posture)", () => {
    // Locks the warn-once invariant: an unknown lane skips the rect AND
    // emits exactly one console.warn — even if the same unknown lane
    // appears multiple times in the same render (the module-level dedupe
    // set in TimelineBar.tsx tracks lanes across instances).
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const bars: TimelineBarDatum[] = [
      // Use a lane name unique to this test so the module-level dedupe set
      // from earlier tests doesn't swallow our warning.
      {
        id: slotId("a"),
        start: 1,
        end: 3,
        lane: "phantom-zone-1",
        color: "#fff",
      },
      {
        id: slotId("b"),
        start: 4,
        end: 6,
        lane: "phantom-zone-1",
        color: "#fff",
      },
    ];
    const { container } = wrapper(() => (
      <TimelineBar data={bars} lanes={["scheduled", "detected"]} />
    ));
    // Bars silently dropped.
    expect(container.querySelectorAll(".sui-chart__timeline-bar").length).toBe(
      0,
    );
    // Warned at least once for the unknown lane.
    expect(warn).toHaveBeenCalled();
    const matchingCalls = warn.mock.calls.filter(
      (args) =>
        typeof args[0] === "string" && args[0].includes("phantom-zone-1"),
    );
    // Warn-once: only one warning emitted regardless of how many bars use the lane.
    expect(matchingCalls.length).toBe(1);
    warn.mockRestore();
  });
});

describe("TimelineBar — reactivity", () => {
  it("toggling selectedId updates data-selected", () => {
    const [sel, setSel] = createSignal<Id | null>(null);
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 1,
      end: 3,
      lane: "x",
      color: "#fff",
    };
    const { container } = wrapper(() => (
      <TimelineBar data={[bar]} selectedId={sel()} />
    ));
    expect(
      container
        .querySelector(".sui-chart__timeline-bar")!
        .getAttribute("data-selected"),
    ).toBeNull();
    setSel(slotId("a"));
    expect(
      container
        .querySelector(".sui-chart__timeline-bar")!
        .getAttribute("data-selected"),
    ).toBe("true");
  });

  it("hoveredIds marks every bar in the set with data-hovered (multi-bar)", () => {
    const [ids, setIds] = createSignal<ReadonlySet<Id> | null>(null);
    const bars: TimelineBarDatum[] = [
      { id: slotId("a"), start: 0, end: 2, lane: "x", color: "#fff" },
      { id: slotId("b"), start: 3, end: 5, lane: "x", color: "#fff" },
      { id: slotId("c"), start: 6, end: 8, lane: "x", color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <TimelineBar data={bars} hoveredIds={ids()} />
    ));
    const hovered = () =>
      [...container.querySelectorAll(".sui-chart__timeline-bar")].map((r) =>
        r.getAttribute("data-hovered"),
      );
    expect(hovered()).toEqual([null, null, null]);
    setIds(new Set([slotId("a"), slotId("c")]));
    expect(hovered()).toEqual(["true", null, "true"]);
  });

  it("hoveredId and hoveredIds union (either channel flags a bar)", () => {
    const bars: TimelineBarDatum[] = [
      { id: slotId("a"), start: 0, end: 2, lane: "x", color: "#fff" },
      { id: slotId("b"), start: 3, end: 5, lane: "x", color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <TimelineBar
        data={bars}
        hoveredId={slotId("a")}
        hoveredIds={new Set([slotId("b")])}
      />
    ));
    expect(
      [...container.querySelectorAll(".sui-chart__timeline-bar")].map((r) =>
        r.getAttribute("data-hovered"),
      ),
    ).toEqual(["true", "true"]);
  });

  it("highlightedState marks every bar whose state matches with data-highlighted", () => {
    // Legend-/hover-linked "highlight all segments of status X" affordance:
    // a single highlightedState value flags ALL bars sharing that state, not
    // just one id (contrast with selectedId/hoveredId which are single-bar).
    const [hl, setHl] = createSignal<string | null>(null);
    const bars: TimelineBarDatum[] = [
      {
        id: slotId("a"),
        start: 0,
        end: 2,
        lane: "x",
        color: "#fff",
        state: "WARNING",
      },
      {
        id: slotId("b"),
        start: 3,
        end: 5,
        lane: "x",
        color: "#fff",
        state: "ALARM",
      },
      {
        id: slotId("c"),
        start: 6,
        end: 8,
        lane: "x",
        color: "#fff",
        state: "WARNING",
      },
    ];
    const { container } = wrapper(() => (
      <TimelineBar data={bars} highlightedState={hl()} />
    ));
    const rects = () =>
      Array.from(
        container.querySelectorAll<SVGRectElement>(".sui-chart__timeline-bar"),
      );

    // Unset: no bar is highlighted.
    expect(rects().map((r) => r.getAttribute("data-highlighted"))).toEqual([
      null,
      null,
      null,
    ]);

    // Set to WARNING: both WARNING bars flagged, the ALARM bar untouched.
    setHl("WARNING");
    expect(rects().map((r) => r.getAttribute("data-highlighted"))).toEqual([
      "true",
      null,
      "true",
    ]);
  });
});

describe("TimelineBar — callbacks", () => {
  it("onBarClick fires with domain item + event", () => {
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 1,
      end: 3,
      lane: "x",
      color: "#fff",
    };
    const calls: TimelineBarDatum[] = [];
    const { container } = wrapper(() => (
      <TimelineBar data={[bar]} onBarClick={(b) => calls.push(b)} />
    ));
    fireEvent.pointerDown(container.querySelector(".sui-chart__timeline-bar")!);
    expect(calls).toEqual([bar]);
  });

  it("onBarHover fires with bar on pointerenter and null on pointerleave", () => {
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 1,
      end: 3,
      lane: "x",
      color: "#fff",
    };
    const calls: Array<TimelineBarDatum | null> = [];
    const { container } = wrapper(() => (
      <TimelineBar data={[bar]} onBarHover={(b) => calls.push(b)} />
    ));
    const rect = container.querySelector(".sui-chart__timeline-bar")!;
    fireEvent.pointerEnter(rect);
    fireEvent.pointerLeave(rect);
    expect(calls).toEqual([bar, null]);
  });
});

describe("TimelineBar — curried variants", () => {
  it("DenseTimelineBar renders bars at 90% lane height", () => {
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 1,
      end: 3,
      lane: "x",
      color: "#fff",
    };
    const { container } = wrapper(() => <DenseTimelineBar data={[bar]} />);
    const rect = container.querySelector(
      ".sui-chart__timeline-bar",
    ) as SVGRectElement;
    expect(parseFloat(rect.getAttribute("height")!)).toBeGreaterThan(60);
  });

  it("SparseTimelineBar produces lower visual density than DenseTimelineBar (identical input)", () => {
    // Locks variant differentiation: given the same data, Sparse's rendered
    // bars must occupy strictly less vertical area than Dense's. If anyone
    // later swaps the baked `barHeight` defaults this test catches it.
    const bars: TimelineBarDatum[] = [
      { id: slotId("a"), start: 0, end: 2, lane: "scheduled", color: "#fff" },
      { id: slotId("b"), start: 3, end: 5, lane: "detected", color: "#fff" },
    ];
    const lanes = ["scheduled", "detected"] as const;
    const totalRectArea = (root: ParentNode): number =>
      Array.from(
        root.querySelectorAll<SVGRectElement>(".sui-chart__timeline-bar"),
      )
        .map(
          (r) =>
            parseFloat(r.getAttribute("height")!) *
            parseFloat(r.getAttribute("width")!),
        )
        .reduce((sum, a) => sum + a, 0);

    const denseRender = wrapper(() => (
      <DenseTimelineBar data={bars} lanes={lanes} />
    ));
    const sparseRender = wrapper(() => (
      <SparseTimelineBar data={bars} lanes={lanes} />
    ));

    const denseArea = totalRectArea(denseRender.container);
    const sparseArea = totalRectArea(sparseRender.container);

    // Same count (input is identical).
    expect(
      denseRender.container.querySelectorAll(".sui-chart__timeline-bar").length,
    ).toBe(2);
    expect(
      sparseRender.container.querySelectorAll(".sui-chart__timeline-bar")
        .length,
    ).toBe(2);
    // Sparse < Dense (visual density: 0.4 vs 0.9 of lane height).
    expect(sparseArea).toBeLessThan(denseArea);
  });
});

describe("TimelineBar — label", () => {
  it("renders a label text element when `label` is set", () => {
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 1,
      end: 3,
      lane: "x",
      color: "#fff",
    };
    const { container } = wrapper(() => (
      <TimelineBar
        data={[bar]}
        bandHeight={12}
        bandY={{ anchor: "margin-bottom" }}
        label="Scheduled"
      />
    ));
    const labels = container.querySelectorAll(".sui-chart__timeline-bar-label");
    expect(labels.length).toBe(1);
    expect(labels[0].textContent).toBe("Scheduled");
    // Right-aligns against the strip's left edge, sits just inside the margin.
    expect(labels[0].getAttribute("text-anchor")).toBe("end");
    expect(parseFloat(labels[0].getAttribute("x")!)).toBeLessThan(0);
  });

  it("omits the label element entirely when `label` is not set", () => {
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 1,
      end: 3,
      lane: "x",
      color: "#fff",
    };
    const { container } = wrapper(() => (
      <TimelineBar
        data={[bar]}
        bandHeight={12}
        bandY={{ anchor: "margin-bottom" }}
      />
    ));
    expect(
      container.querySelectorAll(".sui-chart__timeline-bar-label").length,
    ).toBe(0);
  });
});

describe("TimelineBar — rotateLabel + labelAlign", () => {
  // Geometry (height=120, default margin top=8 bottom=28 → innerHeight=84).
  // bandY={anchor:'top'} + bandHeight=40 → bandTop=0, total band=40.
  // labelAlign positions:
  //   - "top"    → y = bandTop = 0
  //   - "center" → y = bandTop + bandHeight/2 = 20
  //   - "bottom" → y = bandTop + bandHeight    = 40
  const bar: TimelineBarDatum = {
    id: slotId("a"),
    start: 1,
    end: 3,
    lane: "x",
    color: "#fff",
  };

  it("labelAlign='top' places non-rotated label at band top edge", () => {
    const { container } = wrapper(() => (
      <TimelineBar
        data={[bar]}
        bandHeight={40}
        bandY={{ anchor: "top" }}
        label="L"
        labelAlign="top"
      />
    ));
    const label = container.querySelector(".sui-chart__timeline-bar-label")!;
    expect(parseFloat(label.getAttribute("y")!)).toBeCloseTo(0, 1);
    expect(label.getAttribute("transform")).toBeNull();
  });

  it("labelAlign='center' (default) places non-rotated label at band center", () => {
    const { container } = wrapper(() => (
      <TimelineBar
        data={[bar]}
        bandHeight={40}
        bandY={{ anchor: "top" }}
        label="L"
      />
    ));
    const label = container.querySelector(".sui-chart__timeline-bar-label")!;
    expect(parseFloat(label.getAttribute("y")!)).toBeCloseTo(20, 1);
  });

  it("labelAlign='bottom' places non-rotated label at band bottom edge", () => {
    const { container } = wrapper(() => (
      <TimelineBar
        data={[bar]}
        bandHeight={40}
        bandY={{ anchor: "top" }}
        label="L"
        labelAlign="bottom"
      />
    ));
    const label = container.querySelector(".sui-chart__timeline-bar-label")!;
    expect(parseFloat(label.getAttribute("y")!)).toBeCloseTo(40, 1);
  });

  it("rotateLabel=true drops the `y` attribute and emits a translate(-8, labelY) rotate(-45) transform", () => {
    const { container } = wrapper(() => (
      <TimelineBar
        data={[bar]}
        bandHeight={40}
        bandY={{ anchor: "top" }}
        label="L"
        labelAlign="center"
        rotateLabel
      />
    ));
    const label = container.querySelector(".sui-chart__timeline-bar-label")!;
    expect(label.getAttribute("y")).toBeNull();
    expect(label.getAttribute("x")).toBeNull();
    expect(label.getAttribute("transform")).toBe(
      "translate(-8, 20) rotate(-45)",
    );
  });

  it("rotateLabel transform carries the labelAlign y for top/center/bottom", () => {
    const renderWith = (align: "top" | "center" | "bottom") =>
      wrapper(() => (
        <TimelineBar
          data={[bar]}
          bandHeight={40}
          bandY={{ anchor: "top" }}
          label="L"
          labelAlign={align}
          rotateLabel
        />
      ));
    expect(
      renderWith("top")
        .container.querySelector(".sui-chart__timeline-bar-label")!
        .getAttribute("transform"),
    ).toBe("translate(-8, 0) rotate(-45)");
    expect(
      renderWith("center")
        .container.querySelector(".sui-chart__timeline-bar-label")!
        .getAttribute("transform"),
    ).toBe("translate(-8, 20) rotate(-45)");
    expect(
      renderWith("bottom")
        .container.querySelector(".sui-chart__timeline-bar-label")!
        .getAttribute("transform"),
    ).toBe("translate(-8, 40) rotate(-45)");
  });
});

describe("TimelineBar — segmentStroke", () => {
  const bar: TimelineBarDatum = {
    id: slotId("a"),
    start: 1,
    end: 3,
    lane: "x",
    color: "#fff",
  };

  it("defaults to the --sui-border-bright token", () => {
    const { container } = wrapper(() => <TimelineBar data={[bar]} />);
    const rect = container.querySelector(".sui-chart__timeline-bar")!;
    expect(rect.getAttribute("stroke")).toMatch(/--sui-border-bright/);
  });

  it("override applies a custom stroke color", () => {
    const { container } = wrapper(() => (
      <TimelineBar data={[bar]} segmentStroke="#ff00ff" />
    ));
    const rect = container.querySelector(".sui-chart__timeline-bar")!;
    expect(rect.getAttribute("stroke")).toBe("#ff00ff");
  });
});

describe("TimelineBar — clip-path", () => {
  it("wraps bars in a group with clip-path set to ctx.clip.plotPathUrl()", () => {
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 1,
      end: 3,
      lane: "x",
      color: "#fff",
    };
    const { container } = wrapper(() => <TimelineBar data={[bar]} />);
    const group = container.querySelector(".sui-chart__timeline");
    expect(group).toBeTruthy();
    expect(group!.getAttribute("clip-path")).toMatch(/^url\(#sui-chart-clip-/);
  });
});

describe("TimelineBar — bandHeight + bandY", () => {
  // Inner-plot dims for the standard wrapper (width=400, height=120,
  // default margin top=8 bottom=28 → innerHeight = 120 - 36 = 84).
  const INNER_HEIGHT = 84;

  it("default behavior unchanged when bandHeight is undefined", () => {
    const bars: TimelineBarDatum[] = [
      { id: slotId("a"), start: 0, end: 2, lane: "scheduled", color: "#fff" },
      { id: slotId("b"), start: 0, end: 2, lane: "detected", color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <TimelineBar
        data={bars}
        lanes={["scheduled", "detected"]}
        barHeight={0.6}
      />
    ));
    const rects = Array.from(
      container.querySelectorAll<SVGRectElement>(".sui-chart__timeline-bar"),
    );
    // Lanes share full innerHeight (84 / 2 = 42 each), bar = 0.6 * 42 = 25.2.
    const heights = rects.map((r) => parseFloat(r.getAttribute("height")!));
    expect(heights[0]).toBeCloseTo(25.2, 1);
    expect(heights[1]).toBeCloseTo(25.2, 1);
    // First lane sits in the top half (y < INNER_HEIGHT / 2).
    expect(parseFloat(rects[0].getAttribute("y")!)).toBeLessThan(
      INNER_HEIGHT / 2,
    );
  });

  it("bandHeight=40 + bandY={anchor:'bottom'} places bars in the bottom 40px strip", () => {
    const bars: TimelineBarDatum[] = [
      { id: slotId("a"), start: 0, end: 2, lane: "scheduled", color: "#fff" },
      { id: slotId("b"), start: 0, end: 2, lane: "detected", color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <TimelineBar
        data={bars}
        lanes={["scheduled", "detected"]}
        bandHeight={40}
        bandY={{ anchor: "bottom" }}
        barHeight={0.6}
      />
    ));
    const rects = Array.from(
      container.querySelectorAll<SVGRectElement>(".sui-chart__timeline-bar"),
    );
    // Each lane = 40 / 2 = 20px; bar height = 0.6 * 20 = 12.
    rects.forEach((r) => {
      expect(parseFloat(r.getAttribute("height")!)).toBeCloseTo(12, 1);
    });
    // Top edge of the band = innerHeight - bandHeight = 84 - 40 = 44.
    // Lane 0 top = 44 + 0 + (20 - 12)/2 = 48.
    expect(parseFloat(rects[0].getAttribute("y")!)).toBeCloseTo(48, 1);
    // Lane 1 top = 44 + 20 + 4 = 68.
    expect(parseFloat(rects[1].getAttribute("y")!)).toBeCloseTo(68, 1);
    // Bars sit BELOW the chart midline.
    rects.forEach((r) => {
      expect(parseFloat(r.getAttribute("y")!)).toBeGreaterThan(
        INNER_HEIGHT / 2,
      );
    });
  });

  it("bandHeight=40 defaults bandY to { anchor: 'bottom' } when bandY is omitted", () => {
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 0,
      end: 2,
      lane: "x",
      color: "#fff",
    };
    const { container } = wrapper(() => (
      <TimelineBar data={[bar]} bandHeight={40} />
    ));
    const rect = container.querySelector<SVGRectElement>(
      ".sui-chart__timeline-bar",
    )!;
    // 1 lane → laneHeight = 40; band top = 84 - 40 = 44; yTop = 44 + (40 - 24)/2 = 52.
    expect(parseFloat(rect.getAttribute("y")!)).toBeCloseTo(52, 1);
  });

  it("bandHeight=40 + bandY={anchor:'top'} places bars in the top 40px strip", () => {
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 0,
      end: 2,
      lane: "x",
      color: "#fff",
    };
    const { container } = wrapper(() => (
      <TimelineBar data={[bar]} bandHeight={40} bandY={{ anchor: "top" }} />
    ));
    const rect = container.querySelector<SVGRectElement>(
      ".sui-chart__timeline-bar",
    )!;
    // bandTop = 0; lane 0 yTop = (40 - 24)/2 = 8.
    expect(parseFloat(rect.getAttribute("y")!)).toBeCloseTo(8, 1);
  });

  it("bandHeight=30 + bandY={y:10} places bars at the given pixel anchor", () => {
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 0,
      end: 2,
      lane: "x",
      color: "#fff",
    };
    const { container } = wrapper(() => (
      <TimelineBar data={[bar]} bandHeight={30} bandY={{ y: 10 }} />
    ));
    const rect = container.querySelector<SVGRectElement>(
      ".sui-chart__timeline-bar",
    )!;
    // bandTop = 10; lane 0 yTop = 10 + (30 - 18)/2 = 16.
    expect(parseFloat(rect.getAttribute("y")!)).toBeCloseTo(16, 1);
  });

  it("bandY={anchor:'margin-bottom'} renders bars below innerHeight (in bottom margin)", () => {
    const bars: TimelineBarDatum[] = [
      { id: slotId("a"), start: 1, end: 3, lane: "x", color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <TimelineBar
        data={bars}
        bandHeight={20}
        bandY={{ anchor: "margin-bottom" }}
      />
    ));
    const rect = container.querySelector(
      ".sui-chart__timeline-bar",
    ) as SVGRectElement;
    const y = parseFloat(rect.getAttribute("y")!);
    // innerHeight = 84; bandTop = 84 + 0 = 84 (flush with axis line);
    // lane 0 yTop = 84 + (20 - 12)/2 = 88.
    // Strip sits BELOW the inner plot area (y > INNER_HEIGHT).
    expect(y).toBeGreaterThan(INNER_HEIGHT);
    expect(y).toBeCloseTo(88, 1);
  });

  it("bandY={anchor:'margin-bottom'} uses ctx.clip.axisStripPathUrl (clips horizontally to plot, vertically to margin)", () => {
    const bars: TimelineBarDatum[] = [
      { id: slotId("a"), start: 1, end: 3, lane: "x", color: "#fff" },
    ];
    const { container } = wrapper(() => (
      <TimelineBar
        data={bars}
        bandHeight={12}
        bandY={{ anchor: "margin-bottom" }}
      />
    ));
    const g = container.querySelector(".sui-chart__timeline");
    const clipAttr = g?.getAttribute("clip-path");
    expect(clipAttr).toBeTruthy();
    expect(clipAttr).toMatch(/^url\(#/);
    // Distinct id namespace from the plot-area clip.
    expect(clipAttr).toMatch(/^url\(#sui-chart-axis-strip-clip-/);
  });

  it("bandY={anchor:'margin-bottom', gapPx} honors the gap below the x-axis", () => {
    const bar: TimelineBarDatum = {
      id: slotId("a"),
      start: 1,
      end: 3,
      lane: "x",
      color: "#fff",
    };
    const { container } = wrapper(() => (
      <TimelineBar
        data={[bar]}
        bandHeight={12}
        bandY={{ anchor: "margin-bottom", gapPx: 6 }}
      />
    ));
    const rect = container.querySelector<SVGRectElement>(
      ".sui-chart__timeline-bar",
    )!;
    // innerHeight=84, gapPx=6 → bandTop=90. laneHeight=12, barHeight=0.6*12=7.2,
    // yTop = 90 + (12 - 7.2)/2 = 90 + 2.4 = 92.4.
    expect(parseFloat(rect.getAttribute("y")!)).toBeCloseTo(92.4, 1);
    expect(parseFloat(rect.getAttribute("y")!)).toBeGreaterThan(INNER_HEIGHT);
  });
});
