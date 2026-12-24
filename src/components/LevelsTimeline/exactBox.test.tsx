// A box with a fraction of a pixel: the drawing is as large as its box, so a
// day has the same x as on the other charts of a plot lock.
import { render } from "@solidjs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LevelsTimeline } from "./LevelsTimeline";

const utc = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
const BOX = { width: 1350, height: 159.59375 };

/** Tells each element's size once, as a browser does. */
class Observer {
  constructor(private readonly tell: ResizeObserverCallback) {}
  observe(target: Element): void {
    const entry = { target, contentRect: BOX } as ResizeObserverEntry;
    this.tell([entry], this as unknown as ResizeObserver);
  }
  unobserve(): void {}
  disconnect(): void {}
}

describe("LevelsTimeline in a box with a fraction of a pixel", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", Observer);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, BOX.width, BOX.height),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("draws at the box's own size, and never shrinks to fit", async () => {
    const { container } = render(() => (
      <LevelsTimeline
        levels={[
          {
            id: "a",
            label: "A",
            value: 1,
            points: [{ at: utc("2026-01-01"), count: 1 }],
          },
        ]}
        mutations={[]}
        domain={[utc("2026-01-01"), utc("2026-12-31")]}
      />
    ));
    // The observer's answer comes on the next frame.
    await new Promise((done) => requestAnimationFrame(() => done(null)));
    const svg = container.querySelector(".sui-levels-timeline__canvas");
    expect(svg?.getAttribute("viewBox")).toBe("0 0 1350 159.59375");
    expect(svg?.getAttribute("preserveAspectRatio")).toBe("none");
  });
});
