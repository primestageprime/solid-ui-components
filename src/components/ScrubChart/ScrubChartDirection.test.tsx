import { attrValue } from "../../internal/solid-compat";
import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createPlotLock } from "../Chart/plotLock";
import { ScrubChart } from "./ScrubChart";
import { FramedCashflowScrubChart } from "../CashflowScrubChart";

afterEach(cleanup);

const DAY = 86_400_000;
const cells = Array.from({ length: 10 }, (_, i) => ({
  start: new Date(Date.UTC(2026, 0, 1) + i * DAY),
  end: new Date(Date.UTC(2026, 0, 1) + (i + 1) * DAY),
}));

describe("ScrubChart running down", () => {
  it("turns the frame and reads a tap along the screen's height", () => {
    const onScrub = vi.fn();
    const { container } = render(() => (
      <ScrubChart
        cells={cells}
        direction="down"
        onScrub={onScrub}
        renderCell={() => <span />}
        renderChart={(ctx) => <svg data-direction={attrValue(ctx.direction)} />}
      />
    ));
    expect(container.querySelector(".sui-scrub-chart--down")).not.toBeNull();
    expect(container.querySelector("svg[data-direction='down']")).not.toBeNull();
    const frame = container.querySelector(".sui-scrub-chart__frame") as HTMLElement;
    const overlay = container.querySelector(".sui-scrub-chart__overlay") as HTMLElement;
    // A frame 100 wide and 200 tall on the page; the drawing is 1200 long until measured.
    frame.getBoundingClientRect = () =>
      ({ left: 0, top: 0, right: 100, bottom: 200, width: 100, height: 200 }) as DOMRect;
    fireEvent.pointerDown(overlay, { button: 0, pointerId: 1, clientX: 50, clientY: 150 });
    fireEvent.pointerUp(overlay, { button: 0, pointerId: 1, clientX: 50, clientY: 150 });
    expect(onScrub.mock.calls[0]?.[0]).toBe(7);
  });

  it("follows the phone width after mount on a lock nobody asked", () => {
    let phone = false;
    const listeners = new Set<(e: { matches: boolean }) => void>();
    vi.stubGlobal("matchMedia", (query: string) => ({
      get matches() {
        return query.includes("max-width") && phone;
      },
      addEventListener: (_: string, f: (e: { matches: boolean }) => void) => {
        if (query.includes("max-width")) listeners.add(f);
      },
      removeEventListener: () => {},
    }));
    const lock = createPlotLock();
    const { container } = render(() => <FramedCashflowScrubChart plotLock={lock} cells={[]} />);
    expect(container.querySelector(".sui-scrub-chart--down")).toBeNull();
    phone = true;
    for (const f of listeners) f({ matches: true });
    expect(container.querySelector(".sui-scrub-chart--down")).not.toBeNull();
    expect(lock.asked()).toBeUndefined();
    vi.unstubAllGlobals();
  });

  it("turns every chart of a lock when one is asked", () => {
    const lock = createPlotLock();
    const { container } = render(() => (
      <>
        <FramedCashflowScrubChart plotLock={lock} direction="down" cells={[]} />
        <ScrubChart cells={cells} plotLock={lock} renderCell={() => <span />} renderChart={() => <svg />} />
      </>
    ));
    expect(container.querySelectorAll(".sui-scrub-chart--down")).toHaveLength(2);
  });
});
