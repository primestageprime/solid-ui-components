import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { ActivityChip, ACTIVITY_CHIP_SPARK } from "./ActivityChip";

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe("ActivityChip", () => {
  it("is active by default and draws a glyph hidden from speech, then a sparkline", () => {
    const { container } = render(() => <ActivityChip glyph="⇄" values={[0, 1, 2]} aria-label="3 agents" />);
    const el = root(container);
    expect(el.classList.contains("sui-activity-chip")).toBe(true);
    expect(el.getAttribute("data-state")).toBe("active");
    expect(el.getAttribute("aria-label")).toBe("3 agents");
    const glyph = el.querySelector(".sui-activity-chip__glyph");
    expect(glyph?.textContent).toBe("⇄");
    expect(glyph?.getAttribute("aria-hidden")).toBe("true");
    expect(el.querySelector(".sui-sparkline")).not.toBeNull();
  });

  it("carries idle and stale as data-state", () => {
    for (const state of ["idle", "stale"] as const) {
      const { container, unmount } = render(() => <ActivityChip values={[1]} state={state} />);
      expect(root(container).getAttribute("data-state")).toBe(state);
      unmount();
    }
  });

  it("draws no glyph when none is given", () => {
    const { container } = render(() => <ActivityChip values={[1, 2]} />);
    expect(container.querySelector(".sui-activity-chip__glyph")).toBeNull();
  });

  it("an empty series still draws a line, at the fixed size", () => {
    const { container } = render(() => <ActivityChip values={[]} />);
    const svg = container.querySelector(".sui-sparkline svg");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("width")).toBe(String(ACTIVITY_CHIP_SPARK.width));
  });

  it("passes data attributes and a class through to the root", () => {
    const { container } = render(() => <ActivityChip values={[1]} class="x" data-chip="stdb" />);
    const el = root(container);
    expect(el.getAttribute("data-chip")).toBe("stdb");
    expect(el.classList.contains("x")).toBe(true);
  });
});
