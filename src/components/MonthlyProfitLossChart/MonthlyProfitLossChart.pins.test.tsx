// THE PINS, DRIVEN BY POINTER EVENTS: a ghost pin shows where a click will put
// a pin; a click on empty plot adds one there; a press on a pin that moves
// DRAGS that pin and never adds one; a press on empty plot that moves does
// nothing. The rules themselves are pure (`./pins`). jsdom lays nothing out,
// so the chart is its fallback 640 by 220 with the plot from 56 to 632.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "../../internal/solid-compat";
import { render } from "@solidjs/web";
import { createPlotLock } from "../Chart/plotLock";
import { domainOf, extentOf } from "./layout";
import { MonthlyProfitLossChart } from "./MonthlyProfitLossChart";
import { LONG_PRESS_MS } from "./pins";
import { monthSpanX } from "./timeScale";

// jsdom applies no stylesheet, so this reads it.
const css = readFileSync(
  resolve(__dirname, "MonthlyProfitLossChart.css"),
  "utf8",
).replace(/\/\*[\s\S]*?\*\//g, "");

const span = ["2026-11-01", "2027-04-30"] as const;
const months = [
  "2026-11",
  "2026-12",
  "2027-01",
  "2027-02",
  "2027-03",
  "2027-04",
];
const LEFT = 56;
const RIGHT = 632;
/** Where a month's boundary stands in the chart. */
const xOf = (month: string): number => monthSpanX(month, span, LEFT, RIGHT).x0;
/** Inside the plot, clear of the pins' heads. */
const Y = 100;

let dispose: (() => void) | null = null;
afterEach(() => {
  dispose?.();
  dispose = null;
  document.body.innerHTML = "";
  vi.useRealTimers();
});
beforeEach(() => vi.useFakeTimers());

const draw = (pins: readonly string[]) => {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const onPick = vi.fn();
  const onSelectFlag = vi.fn();
  const onMovePin = vi.fn();
  const drags: ({ from: string; to: string } | null)[] = [];
  dispose = render(() => {
    // The page holds the drag.
    const [drag, setDrag] = createSignal<{
      readonly from: string;
      readonly to: string;
    } | null>(null);
    return (
      <MonthlyProfitLossChart
        plotLock={createPlotLock()}
        span={span}
        months={months}
        categories={[]}
        domain={domainOf(extentOf([], "full"))}
        mode="full"
        seriesLines={false}
        spotlight={null}
        onSpotlight={() => undefined}
        flags={pins}
        selected={null}
        drag={drag()}
        onDragPin={(d) => {
          drags.push(d === null ? null : { ...d });
          setDrag(d);
        }}
        onMovePin={onMovePin}
        onPick={onPick}
        onSelectFlag={onSelectFlag}
        format={String}
        formatShort={String}
      />
    );
  }, host);
  const svg = host.querySelector("svg[data-mode]") as SVGSVGElement;
  const fire = (
    type: string,
    x: number,
    y = Y,
    pointerType = "mouse",
  ): void => {
    svg.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        clientX: x,
        clientY: y,
        pointerType,
        pointerId: 1,
        button: 0,
      }),
    );
  };
  const ghost = (): string | null =>
    host.querySelector("[data-ghost-pin]")?.getAttribute("data-ghost-pin") ??
    null;
  const pinMonths = (): (string | null)[] =>
    [...host.querySelectorAll("[data-pin]")].map((p) =>
      p.getAttribute("data-pin-month"),
    );
  return {
    host,
    svg,
    fire,
    ghost,
    pinMonths,
    onPick,
    onSelectFlag,
    onMovePin,
    drags,
  };
};

describe("the ghost pin", () => {
  it("shows at the month boundary nearest the pointer, dashed, and follows it", () => {
    const c = draw(["2026-12"]);
    c.fire("pointermove", xOf("2027-02") + 20);
    expect(c.ghost()).toBe("2027-02");
    c.fire("pointermove", xOf("2027-03") - 10);
    expect(c.ghost()).toBe("2027-03");
    const mark = c.host.querySelector("[data-ghost-pin]");
    expect(
      mark?.querySelector("line")?.getAttribute("stroke-dasharray"),
    ).toBeTruthy();
    expect(
      mark?.querySelector("circle")?.getAttribute("stroke-dasharray"),
    ).toBeTruthy();
    expect(mark?.querySelector("line")?.getAttribute("x1")).toBe(
      String(xOf("2027-03")),
    );
  });
  it("hides over an existing pin, and where the click would land on one", () => {
    const c = draw(["2026-12"]);
    c.fire("pointermove", xOf("2026-12") + 2);
    expect(c.ghost()).toBeNull();
    c.fire("pointermove", xOf("2026-12") + 30);
    expect(c.ghost()).toBeNull();
  });
  it("hides when the pointer leaves the plot", () => {
    const c = draw([]);
    c.fire("pointermove", xOf("2027-02"));
    expect(c.ghost()).toBe("2027-02");
    c.fire("pointermove", xOf("2027-02"), 215); // under the plot, on the month names
    expect(c.ghost()).toBeNull();
    c.fire("pointermove", xOf("2027-02"));
    c.svg.dispatchEvent(
      new PointerEvent("pointerleave", { pointerType: "mouse" }),
    );
    expect(c.ghost()).toBeNull();
  });
});

describe("a click", () => {
  it("on empty plot adds a pin where the ghost showed", () => {
    const c = draw(["2026-12"]);
    const x = xOf("2027-02") + 25;
    c.fire("pointermove", x);
    const shown = c.ghost();
    c.fire("pointerdown", x);
    c.fire("pointerup", x + 1);
    expect(shown).toBe("2027-02");
    expect(c.onPick).toHaveBeenCalledExactlyOnceWith("2027-02");
    expect(c.onMovePin).not.toHaveBeenCalled();
  });
  it("on a pin selects it and adds nothing", () => {
    const c = draw(["2026-12"]);
    c.fire("pointerdown", xOf("2026-12") + 2);
    c.fire("pointerup", xOf("2026-12") + 2);
    expect(c.onSelectFlag).toHaveBeenCalledExactlyOnceWith("2026-12");
    expect(c.onPick).not.toHaveBeenCalled();
  });
  it("outside the plot adds nothing", () => {
    const c = draw([]);
    c.fire("pointerdown", 20);
    c.fire("pointerup", 20);
    expect(c.onPick).not.toHaveBeenCalled();
  });
});

describe("a drag", () => {
  it("on a pin moves THAT pin, snapping to month boundaries, and adds none", () => {
    const c = draw(["2026-12", "2027-03"]);
    c.fire("pointerdown", xOf("2026-12"));
    c.fire("pointermove", xOf("2027-01") - 10);
    expect(c.pinMonths()).toEqual(["2027-01", "2027-03"]);
    c.fire("pointermove", xOf("2027-02") + 12);
    expect(c.pinMonths()).toEqual(["2027-02", "2027-03"]);
    c.fire("pointerup", xOf("2027-02") + 12);
    expect(c.onMovePin).toHaveBeenCalledExactlyOnceWith("2026-12", "2027-02");
    expect(c.onPick).not.toHaveBeenCalled();
    expect(c.onSelectFlag).not.toHaveBeenCalled();
    expect(c.host.querySelectorAll("[data-pin]")).toHaveLength(2);
    // the page was told each snapped month, then that the drag is over
    expect(c.drags).toEqual([
      { from: "2026-12", to: "2027-01" },
      { from: "2026-12", to: "2027-02" },
      null,
    ]);
  });
  it("stops one month short of its neighbour and never passes it", () => {
    const c = draw(["2026-12", "2027-03"]);
    c.fire("pointerdown", xOf("2026-12"));
    c.fire("pointermove", xOf("2027-03"));
    expect(c.pinMonths()).toEqual(["2027-02", "2027-03"]);
    c.fire("pointermove", xOf("2027-04") + 40);
    expect(c.pinMonths()).toEqual(["2027-02", "2027-03"]);
    c.fire("pointerup", xOf("2027-04") + 40);
    expect(c.onMovePin).toHaveBeenCalledExactlyOnceWith("2026-12", "2027-02");
  });
  it("brought back to where it began writes nothing", () => {
    const c = draw(["2026-12", "2027-03"]);
    c.fire("pointerdown", xOf("2026-12"));
    c.fire("pointermove", xOf("2027-01"));
    c.fire("pointermove", xOf("2026-12") + 1);
    c.fire("pointerup", xOf("2026-12") + 1);
    expect(c.onMovePin).not.toHaveBeenCalled();
    expect(c.onSelectFlag).not.toHaveBeenCalled();
  });
  it("that starts on EMPTY plot adds nothing and moves nothing", () => {
    const c = draw(["2026-12"]);
    c.fire("pointerdown", xOf("2027-02") + 20);
    c.fire("pointermove", xOf("2027-03"));
    c.fire("pointerup", xOf("2027-03"));
    expect(c.onPick).not.toHaveBeenCalled();
    expect(c.onMovePin).not.toHaveBeenCalled();
    expect(c.drags.filter((d) => d !== null)).toEqual([]);
  });
  it("shows no ghost pin while a pin is in hand", () => {
    const c = draw(["2026-12"]);
    c.fire("pointerdown", xOf("2026-12"));
    c.fire("pointermove", xOf("2027-02") + 20);
    expect(c.ghost()).toBeNull();
  });
  it("cancelled by the browser writes nothing", () => {
    const c = draw(["2026-12"]);
    c.fire("pointerdown", xOf("2026-12"));
    c.fire("pointermove", xOf("2027-02"));
    c.fire("pointercancel", xOf("2027-02"));
    expect(c.onMovePin).not.toHaveBeenCalled();
    expect(c.pinMonths()).toEqual(["2026-12"]);
  });
});

describe("a finger", () => {
  it("moving at once on a pin is a scroll: the pin stays", () => {
    const c = draw(["2026-12"]);
    c.fire("pointerdown", xOf("2026-12"), Y, "touch");
    c.fire("pointermove", xOf("2027-02"), Y, "touch");
    c.fire("pointerup", xOf("2027-02"), Y, "touch");
    expect(c.onMovePin).not.toHaveBeenCalled();
    expect(c.pinMonths()).toEqual(["2026-12"]);
  });
  it("resting on a pin picks it up, and then drags it", () => {
    const c = draw(["2026-12"]);
    c.fire("pointerdown", xOf("2026-12"), Y, "touch");
    vi.advanceTimersByTime(LONG_PRESS_MS + 10);
    expect(c.host.querySelector("[data-pin-held]")).not.toBeNull();
    c.fire("pointermove", xOf("2027-02"), Y, "touch");
    expect(c.pinMonths()).toEqual(["2027-02"]);
    c.fire("pointerup", xOf("2027-02"), Y, "touch");
    expect(c.onMovePin).toHaveBeenCalledExactlyOnceWith("2026-12", "2027-02");
  });
  it("a tap on empty plot adds a pin; a tap on a pin selects it", () => {
    const c = draw(["2026-12"]);
    c.fire("pointerdown", xOf("2027-02") + 5, Y, "touch");
    c.fire("pointerup", xOf("2027-02") + 5, Y, "touch");
    expect(c.onPick).toHaveBeenCalledExactlyOnceWith("2027-02");
    c.fire("pointerdown", xOf("2026-12"), Y, "touch");
    c.fire("pointerup", xOf("2026-12"), Y, "touch");
    expect(c.onSelectFlag).toHaveBeenCalledExactlyOnceWith("2026-12");
  });
  it("the pin's grab area refuses the browser's own touch scrolling; the rest of the chart does not", () => {
    const c = draw(["2026-12"]);
    const grab = c.host.querySelector("[data-pin] line");
    expect(grab?.getAttribute("class")).toBe("sui-pnl-chart__pin-grab");
    const refused = [
      ...css.matchAll(/([^{}]+)\{[^{}]*touch-action:\s*none/g),
    ].map((m) => m[1]?.trim());
    expect(refused).toEqual([".sui-pnl-chart__pin-grab"]);
  });
});

describe("the keyboard", () => {
  const key = (el: Element, k: string): void => {
    el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
  };
  it("a pin takes the focus, and the arrow keys move it a month by the neighbour rule", () => {
    const c = draw(["2026-12", "2027-01"]);
    const [first, second] = [...c.host.querySelectorAll("[data-pin]")];
    expect(first?.getAttribute("tabindex")).toBe("0");
    key(first as Element, "ArrowLeft");
    expect(c.onMovePin).toHaveBeenLastCalledWith("2026-12", "2026-11");
    key(second as Element, "ArrowRight");
    expect(c.onMovePin).toHaveBeenLastCalledWith("2027-01", "2027-02");
    // into its neighbour: nothing
    key(first as Element, "ArrowRight");
    expect(c.onMovePin).toHaveBeenCalledTimes(2);
  });
  it("Enter selects the pin", () => {
    const c = draw(["2026-12"]);
    key(c.host.querySelector("[data-pin]") as Element, "Enter");
    expect(c.onSelectFlag).toHaveBeenCalledExactlyOnceWith("2026-12");
  });
});
