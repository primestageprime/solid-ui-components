import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { createSegmentedTabs } from "./SegmentedTabs";
import { ClampedSegmentedTabs, SegmentedTabs } from "./variants";

const RANGES = [
  { id: "week", label: "Week" },
  { id: "today", label: "Today" },
  { id: "six", label: "6 h" },
];

function mount(Comp = SegmentedTabs, initial = "week", tabs = RANGES) {
  const [value, setValue] = createSignal(initial);
  const r = render(() => (
    <Comp tabs={tabs} value={value()} onChange={setValue} label="Chart range" />
  ));
  const buttons = () => Array.from(r.container.querySelectorAll("button"));
  const pressed = () =>
    buttons()
      .filter((b) => b.getAttribute("aria-pressed") === "true")
      .map((b) => b.dataset.tabId);
  return { ...r, value, buttons, pressed };
}

describe("SegmentedTabs — semantics", () => {
  it("is a fieldset named by its legend, not a tablist", () => {
    const { container } = mount();
    const host = container.firstElementChild as HTMLElement;
    expect(host.tagName).toBe("FIELDSET");
    expect(host.querySelector("legend")?.textContent).toBe("Chart range");
    expect(container.querySelector('[role="tablist"]')).toBeNull();
  });

  it("every tab is a button with aria-pressed; exactly the value is true", () => {
    const { buttons, pressed } = mount();
    expect(buttons()).toHaveLength(3);
    for (const b of buttons())
      expect(b.hasAttribute("aria-pressed")).toBe(true);
    expect(pressed()).toEqual(["week"]);
  });

  it("only the pressed tab is in the page tab order (roving tabindex)", () => {
    const { buttons } = mount(SegmentedTabs, "today");
    expect(buttons().map((b) => b.tabIndex)).toEqual([-1, 0, -1]);
  });

  it("clicking a tab selects it; clicking the pressed one is a no-op", () => {
    const { buttons, value } = mount();
    fireEvent.click(buttons()[2]);
    expect(value()).toBe("six");
    fireEvent.click(buttons()[2]);
    expect(value()).toBe("six");
  });
});

describe("SegmentedTabs — keyboard", () => {
  const press = (el: Element, key: string) =>
    fireEvent.keyDown(el, { key, bubbles: true });

  it("ArrowRight moves the selection and focus to the next tab", () => {
    const { buttons, value } = mount();
    buttons()[0].focus();
    press(buttons()[0], "ArrowRight");
    expect(value()).toBe("today");
    expect(document.activeElement).toBe(buttons()[1]);
    expect(buttons().map((b) => b.tabIndex)).toEqual([-1, 0, -1]);
  });

  it("ArrowLeft then ArrowRight returns to where it started (inverse law in the DOM)", () => {
    const { buttons, value } = mount(SegmentedTabs, "today");
    press(buttons()[1], "ArrowLeft");
    expect(value()).toBe("week");
    press(buttons()[0], "ArrowRight");
    expect(value()).toBe("today");
  });

  it("wraps by default: ArrowRight from the last lands on the first", () => {
    const { buttons, value } = mount(SegmentedTabs, "six");
    press(buttons()[2], "ArrowRight");
    expect(value()).toBe("week");
  });

  it("ClampedSegmentedTabs stops at the ends", () => {
    const { buttons, value } = mount(ClampedSegmentedTabs, "six");
    press(buttons()[2], "ArrowRight");
    expect(value()).toBe("six");
    press(buttons()[2], "ArrowLeft");
    expect(value()).toBe("today");
  });

  it("Home and End jump; unrelated keys change nothing", () => {
    const { buttons, value } = mount(SegmentedTabs, "today");
    press(buttons()[1], "End");
    expect(value()).toBe("six");
    press(buttons()[2], "Home");
    expect(value()).toBe("week");
    press(buttons()[0], "Enter");
    press(buttons()[0], "a");
    expect(value()).toBe("week");
  });

  it("skips disabled tabs when moving", () => {
    const tabs = [RANGES[0], { ...RANGES[1], disabled: true }, RANGES[2]];
    const { buttons, value } = mount(SegmentedTabs, "week", tabs);
    expect(buttons()[1].disabled).toBe(true);
    press(buttons()[0], "ArrowRight");
    expect(value()).toBe("six");
  });
});

describe("SegmentedTabs — variants", () => {
  it("createSegmentedTabs bakes size as a modifier class", () => {
    const Compact = createSegmentedTabs({ size: "compact" });
    const { container } = mount(Compact);
    expect(container.firstElementChild?.className).toMatch(
      /sui-segmented-tabs--compact/,
    );
  });
});
