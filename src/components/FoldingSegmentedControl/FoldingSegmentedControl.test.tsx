import { describe, it, expect, vi, afterEach } from "vitest";
import { render, fireEvent, cleanup } from "@solidjs/testing-library";
import {
  FoldingSegmentedControl,
  createFoldingSegmentedControl,
} from "./index";
import { type FakeSizer, installFakeSizer } from "../../test-utils/fakeSizer";

// jsdom has no layout. Each box reads its width from a `data-w` attribute;
// the control's own box (it carries `data-folding-form`) reads `barWidth`, and
// the row's clientWidth reads `rowWidth`.
let rowWidth = 0;
let barWidth = 0;
const restore: Array<() => void> = [];
let sizer: FakeSizer | undefined;

const stub = (target: object, key: string, value: unknown) => {
  const original = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, {
    configurable: true,
    ...(value as object),
  });
  restore.push(() => {
    original
      ? Object.defineProperty(target, key, original)
      : Reflect.deleteProperty(target, key);
  });
};

const installGeometry = () => {
  stub(Element.prototype, "getBoundingClientRect", {
    value(this: Element) {
      const width = this.hasAttribute("data-folding-form")
        ? barWidth
        : Number(this.getAttribute("data-w") ?? 0);
      return {
        width,
        height: 28,
        top: 0,
        left: 0,
        right: width,
        bottom: 28,
        x: 0,
        y: 0,
        toJSON() {},
      };
    },
  });
  stub(Element.prototype, "clientWidth", {
    get(this: Element) {
      return this.hasAttribute("data-row") ? rowWidth : 0;
    },
  });
};

afterEach(() => {
  cleanup();
  sizer?.restore();
  sizer = undefined;
  restore.splice(0).forEach((undo) => {
    undo();
  });
});

const OPTIONS = [
  { value: "payroll", label: "Payroll" },
  { value: "hourly", label: "Hourly" },
  { value: "capex", label: "CapEx" },
];

/** The control in a SubHeader-like row: "for", a combo, and a spacer. */
const mount = (onValueChange = vi.fn()) => {
  const view = render(() => (
    <div data-row="" style={{ display: "flex" }}>
      <FoldingSegmentedControl
        aria-label="Builder"
        options={OPTIONS}
        value="payroll"
        onValueChange={onValueChange}
      />
      <span data-w="30">for</span>
      <span data-w="170">Scenario</span>
      <span data-w="999" style={{ "flex-grow": "1" }} />
    </div>
  ));
  return { ...view, onValueChange };
};

const bar = (c: HTMLElement) => c.querySelector('[role="radiogroup"]');
const trigger = (c: HTMLElement) =>
  c.querySelector(".sui-popover-menu__trigger") as HTMLElement | null;

describe("FoldingSegmentedControl", () => {
  it("shows the bar when the row has no layout", () => {
    const { container } = mount();
    expect(bar(container)?.getAttribute("aria-label")).toBe("Builder");
    expect(trigger(container)).toBeNull();
  });

  it("shows the bar when the room is enough (a growing spacer is free space)", () => {
    installGeometry();
    rowWidth = 500; // room = 500 - 30 - 170 = 300
    barWidth = 240;
    const { container } = mount();
    expect(bar(container)).not.toBeNull();
    expect(trigger(container)).toBeNull();
  });

  it("shows the menu when the room is too small, named by aria-label", () => {
    installGeometry();
    rowWidth = 400; // room = 200
    barWidth = 240;
    const { container } = mount();
    expect(bar(container)).toBeNull();
    const t = trigger(container);
    expect(t?.getAttribute("aria-label")).toBe("Builder: Payroll");
    expect(t?.textContent).toContain("Payroll");
  });

  it("a pick in the bar calls onValueChange", () => {
    const { container, onValueChange } = mount();
    const hourly = Array.from(
      container.querySelectorAll('[role="radio"]'),
    ).find((r) => r.textContent === "Hourly") as HTMLElement;
    fireEvent.click(hourly);
    expect(onValueChange).toHaveBeenCalledWith("hourly");
  });

  it("a pick in the menu calls onValueChange, and not for the selected one", () => {
    installGeometry();
    rowWidth = 300;
    barWidth = 240;
    const { container, onValueChange } = mount();
    fireEvent.click(trigger(container)!);
    const rows = Array.from(
      document.body.querySelectorAll(".sui-popover-menu__item"),
    ) as HTMLElement[];
    expect(rows.map((r) => r.textContent)).toEqual([
      "Payroll",
      "Hourly",
      "CapEx",
    ]);
    fireEvent.click(rows[0]);
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(trigger(container)!);
    fireEvent.click(
      Array.from(
        document.body.querySelectorAll(".sui-popover-menu__item"),
      ).find((r) => r.textContent === "CapEx") as HTMLElement,
    );
    expect(onValueChange).toHaveBeenCalledWith("capex");
  });

  it("folds and unfolds as the row resizes, from the cached bar width", async () => {
    installGeometry();
    sizer = installFakeSizer();
    rowWidth = 500;
    barWidth = 240;
    const { container } = mount();
    expect(bar(container)).not.toBeNull();

    rowWidth = 400;
    await sizer.resizeAll({ width: 400, height: 48 });
    expect(trigger(container)).not.toBeNull();

    // The menu's own box is narrower; the cached bar width still decides.
    rowWidth = 439; // room 239 < 240
    await sizer.resizeAll({ width: 439, height: 48 });
    expect(trigger(container)).not.toBeNull();

    rowWidth = 440; // room 240: fits exactly
    await sizer.resizeAll({ width: 440, height: 48 });
    expect(bar(container)).not.toBeNull();
  });

  it("createFoldingSegmentedControl bakes the menu alignment", () => {
    const Right = createFoldingSegmentedControl({ align: "right" });
    const { container } = render(() => (
      <Right
        aria-label="View"
        options={OPTIONS}
        value="hourly"
        onValueChange={() => {}}
      />
    ));
    expect(bar(container)).not.toBeNull();
  });
});
