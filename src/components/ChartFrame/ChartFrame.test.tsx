import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HEIGHT_REVEAL_MS } from "../HeightReveal";
import { ICON_PATHS, type IconName } from "../Icon/Icon";
import {
  CHART_FRAME_HEIGHT,
  ChartFrame,
  ContentAutoGrowChartFrame,
  ContentChartFrame,
  FillAutoGrowChartFrame,
  type ChartYAxisMode,
  chartYAxisModeInfo,
  createChartFrame,
} from "./index";

const button = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`);

/** The markup an inline glyph renders, read back through jsdom. */
const glyphMarkup = (name: IconName): string => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.innerHTML = ICON_PATHS[name].outline;
  return svg.innerHTML;
};

const here = dirname(fileURLToPath(import.meta.url));

/** The declarations of one exact selector in a component stylesheet. */
const ruleOf = (file: string, selector: string): string => {
  const css = readFileSync(join(here, "..", file), "utf8");
  const at = css.indexOf(`${selector} {`);
  if (at < 0) return "";
  const block = css.slice(at);
  return block.slice(0, block.indexOf("}"));
};

describe("FillChartFrame — the fill chain reaches the body (G11)", () => {
  // jsdom has no layout, so this asserts the CSS that carries the chain:
  // parent (definite height) → in-flow FullscreenBox → frame column (100%)
  // → body row (flex 1). The FullscreenBox link was missing: in flow it was
  // content-sized, so the column's 100% resolved to ~30px and the body to 0.
  it("the in-flow fullscreen box fills its parent when the frame fills", () => {
    const Fill = createChartFrame({ height: "fill" });
    const { container } = render(() => (
      <Fill title="T">
        <span />
      </Fill>
    ));
    const box = container.querySelector(".sui-fullscreen-box")!;
    expect(box.classList.contains("sui-fullscreen-box--fill")).toBe(true);
    const rule = ruleOf("FullscreenBox/FullscreenBox.css", ".sui-fullscreen-box--fill");
    expect(rule).toMatch(/height:\s*100%/);
    expect(rule).toMatch(/min-height:\s*0/);
    expect(rule).toMatch(/flex:\s*1 1 0/);
  });

  it("the y-title rail is clipped to the body, never spilling into the header (G13)", () => {
    const Fill = createChartFrame({ height: "fill" });
    const { getByText } = render(() => (
      <Fill title="T" yTitle="Salary ($)">
        <span />
      </Fill>
    ));
    const rail = getByText("Salary ($)").parentElement as HTMLElement;
    expect(parseFloat(rail.style.minHeight)).toBe(0);
    expect(rail.style.overflow).toBe("hidden");
  });

  it("a fixed-height frame's box stays content-sized", () => {
    const { container } = render(() => (
      <ChartFrame title="T">
        <span />
      </ChartFrame>
    ));
    const box = container.querySelector(".sui-fullscreen-box")!;
    expect(box.classList.contains("sui-fullscreen-box--fill")).toBe(false);
  });
});

describe("ChartFrame", () => {
  it("draws the title, the vertical y-title and the chart", () => {
    const { getByText } = render(() => (
      <ChartFrame title="Pay levels" yTitle="Salary ($)">
        <span>chart</span>
      </ChartFrame>
    ));
    expect(getByText("Pay levels")).toBeTruthy();
    expect(getByText("chart")).toBeTruthy();
    const yTitle = getByText("Salary ($)") as HTMLElement;
    expect(yTitle.style.writingMode).toBe("vertical-rl");
  });

  it("states its in-flow height on the fullscreen box's first child", () => {
    const { container } = render(() => (
      <ChartFrame title="T">
        <span />
      </ChartFrame>
    ));
    const box = container.querySelector(".sui-fullscreen-box")!;
    const column = box.firstElementChild as HTMLElement;
    expect(column.style.height).toBe(`${CHART_FRAME_HEIGHT}px`);
    const Fill = createChartFrame({ height: "fill" });
    const filled = render(() => (
      <Fill title="T">
        <span />
      </Fill>
    ));
    const fillColumn = filled.container.querySelector(".sui-fullscreen-box")!
      .firstElementChild as HTMLElement;
    expect(fillColumn.style.height).toBe("100%");
  });

  it("toggles full screen from its own button, owned or controlled", () => {
    const onChange = vi.fn();
    const { container } = render(() => (
      <ChartFrame title="T" onFullscreenChange={onChange}>
        <span />
      </ChartFrame>
    ));
    const box = container.querySelector(".sui-fullscreen-box")!;
    expect(box.getAttribute("data-fullscreen")).toBe("false");
    const enter = button(container, "Full screen")!;
    expect(enter.querySelector('[aria-label="fullscreen"]')).toBeTruthy();
    fireEvent.click(enter);
    expect(box.getAttribute("data-fullscreen")).toBe("true");
    expect(onChange).toHaveBeenCalledWith(true);
    const exit = button(container, "Exit full screen")!;
    expect(exit.querySelector('[aria-label="fullscreen-exit"]')).toBeTruthy();
    // FullscreenBox's own corner is off: the frame's button is the only one.
    expect(container.querySelector(".sui-fullscreen-box__corner")).toBeNull();
  });

  it("draws no strategy button without a yAxisMode", () => {
    const { container } = render(() => (
      <ChartFrame title="T">
        <span />
      </ChartFrame>
    ));
    expect(container.querySelector(".sui-popover-menu")).toBeNull();
  });

  it("main face acts per mode; Full auto's is disabled", () => {
    const onPress = vi.fn();
    const [mode, setMode] = createSignal<ChartYAxisMode>("auto");
    const { container } = render(() => (
      <ChartFrame title="T" yAxisMode={mode()} onYAxisPress={onPress}>
        <span />
      </ChartFrame>
    ));
    fireEvent.click(button(container, chartYAxisModeInfo("auto").action)!);
    expect(onPress).toHaveBeenCalledTimes(1);
    setMode("autoscale");
    expect(button(container, chartYAxisModeInfo("autoscale").action)!.disabled).toBe(true);
    setMode("fixed");
    const lock = button(container, chartYAxisModeInfo("fixed").action)!;
    expect(lock.disabled).toBe(false);
    expect(lock.querySelector('[aria-label="lock"]')).toBeTruthy();
  });

  it("the hamburger has an accessible name and picks a mode", () => {
    const onMode = vi.fn();
    const { container } = render(() => (
      <ChartFrame title="T" yAxisMode="auto" onYAxisModeChange={onMode}>
        <span />
      </ChartFrame>
    ));
    const trigger = container.querySelector(".sui-popover-menu__trigger")!;
    expect(trigger.textContent).toBe("Y-axis mode");
    expect(trigger.querySelector(".sui-sr-only")).toBeTruthy();
    // A hamburger, not a ▾: the chevron means expand / collapse here.
    expect(trigger.querySelector(".sui-popover-menu__caret svg")?.innerHTML).toBe(
      glyphMarkup("menu"),
    );
    fireEvent.click(trigger);
    // The menu is portaled to document.body.
    const locked = [...document.querySelectorAll('[role="menuitem"]')].find(
      (item) => item.textContent?.includes("Locked"),
    )!;
    fireEvent.click(locked);
    expect(onMode).toHaveBeenCalledWith("fixed");
  });

  it("draws actions before fullscreen and the y-axis split, and nothing extra without them", () => {
    const { container } = render(() => (
      <ChartFrame title="Work mix" yAxisMode="auto" actions={<input aria-label="Cap" />}>
        <span />
      </ChartFrame>
    ));
    const cap = container.querySelector('input[aria-label="Cap"]')!;
    const full = button(container, "Full screen")!;
    // Cap precedes fullscreen in document order.
    expect(cap.compareDocumentPosition(full) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    // Without actions the header row is title + button group, as before.
    const bare = render(() => (
      <ChartFrame title="Work mix">
        <span />
      </ChartFrame>
    ));
    const header = bare.container.querySelector(".sui-fullscreen-box")!.firstElementChild!
      .firstElementChild as HTMLElement;
    expect(header.children).toHaveLength(2);
    expect(header.children[1].querySelector('button[aria-label="Full screen"]')).toBeTruthy();
    expect(header.children[1].querySelector("input")).toBeNull();
  });
});

// A chart whose height is its content's (a lane chart that packs into 2–5
// rows): no stated height, and the body does not flex to fill a column that
// has none. Contract scheduler, 2026-09-29.
describe("ContentChartFrame — sized by its chart", () => {
  it("states no height on the column, and the body row takes its content's height", () => {
    const { container } = render(() => (
      <ContentChartFrame title="T">
        <span />
      </ContentChartFrame>
    ));
    const column = container.querySelector(".sui-fullscreen-box")!
      .firstElementChild as HTMLElement;
    expect(column.style.height).toBe("");
    // The body row sits in the HeightReveal: reveal > inner > row.
    const body = column.querySelector(".sui-height-reveal__content")!
      .firstElementChild as HTMLElement;
    expect(body.style.flex).toBe("1 0 auto");
  });
});

describe("FillAutoGrowChartFrame — the y-axis only auto-grows", () => {
  it("draws one fit button and no mode menu; the button reports onYAxisPress", () => {
    const onPress = vi.fn();
    const { container } = render(() => (
      <FillAutoGrowChartFrame title="T" onYAxisPress={onPress}>
        <span />
      </FillAutoGrowChartFrame>
    ));
    expect(container.querySelector(".sui-popover-menu")).toBeNull();
    const fit = button(container, chartYAxisModeInfo("auto").action)!;
    expect(fit.querySelector('[aria-label="fit"]')).toBeTruthy();
    fireEvent.click(fit);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("ignores a yAxisMode: there is no mode to pick", () => {
    const { container } = render(() => (
      <FillAutoGrowChartFrame title="T" yAxisMode="fixed">
        <span />
      </FillAutoGrowChartFrame>
    ));
    expect(container.querySelector(".sui-popover-menu")).toBeNull();
    expect(button(container, chartYAxisModeInfo("fixed").action)).toBeNull();
  });
});

describe("ContentAutoGrowChartFrame — content height, auto-grow-only axis", () => {
  it("is as tall as its chart and draws one fit button wired to onYAxisPress", () => {
    const onPress = vi.fn();
    const { container } = render(() => (
      <ContentAutoGrowChartFrame title="T" onYAxisPress={onPress}>
        <span />
      </ContentAutoGrowChartFrame>
    ));
    const column = container.querySelector(".sui-fullscreen-box")!
      .firstElementChild as HTMLElement;
    expect(column.style.height).toBe("");
    expect(container.querySelector(".sui-popover-menu")).toBeNull();
    fireEvent.click(button(container, chartYAxisModeInfo("auto").action)!);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe("ChartFrame — collapsible", () => {
  // The body unmounts when the HeightReveal's close ends.
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const settle = () => vi.advanceTimersByTime(HEIGHT_REVEAL_MS);
  const chevron = (container: HTMLElement) =>
    container.querySelector<HTMLButtonElement>("button[aria-expanded]");
  const column = (container: HTMLElement) =>
    container.querySelector(".sui-fullscreen-box")!.firstElementChild as HTMLElement;

  it("draws no chevron unless collapsible, and ignores collapsed then", () => {
    const { container, getByText } = render(() => (
      <ChartFrame title="T" collapsed>
        <span>chart</span>
      </ChartFrame>
    ));
    expect(chevron(container)).toBeNull();
    expect(getByText("chart")).toBeTruthy();
  });

  it("owns its state: the chevron collapses and expands, with labels to match", () => {
    const onChange = vi.fn();
    const { container, queryByText } = render(() => (
      <ChartFrame title="Cash flow" yTitle="Balance ($)" collapsible onCollapsedChange={onChange}>
        <span>chart</span>
      </ChartFrame>
    ));
    const open = button(container, "Collapse chart")!;
    expect(open.getAttribute("aria-expanded")).toBe("true");
    expect(open.title).toBe("Collapse chart");
    const chevron = open.querySelector('[aria-label="chevron-up"]')!;
    expect(chevron.classList.contains("jtf-icon--flipped")).toBe(false);
    expect(column(container).style.height).toBe(`${CHART_FRAME_HEIGHT}px`);

    fireEvent.click(open);
    expect(onChange).toHaveBeenLastCalledWith(true);
    const shut = button(container, "Expand chart")!;
    expect(shut.getAttribute("aria-expanded")).toBe("false");
    expect(shut.title).toBe("Expand chart");
    // One chevron turns 180°; it is not swapped for another glyph.
    expect(shut.querySelector('[aria-label="chevron-up"]')).toBe(chevron);
    expect(chevron.classList.contains("jtf-icon--flipped")).toBe(true);
    // The column drops its stated height at once and eases to the header's.
    // The body (y-title, chart) stays while its row shuts, then unmounts.
    expect(column(container).style.height).toBe("auto");
    expect(column(container).classList.contains("stack--size-motion")).toBe(true);
    expect(queryByText("chart")).toBeTruthy();
    settle();
    expect(queryByText("Cash flow")).toBeTruthy();
    expect(queryByText("chart")).toBeNull();
    expect(queryByText("Balance ($)")).toBeNull();

    fireEvent.click(shut);
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(queryByText("chart")).toBeTruthy();
  });

  it("is controlled when collapsed is given: the chevron only reports", () => {
    const onChange = vi.fn();
    const [collapsed, setCollapsed] = createSignal(true);
    const { container, queryByText } = render(() => (
      <ChartFrame title="T" collapsible collapsed={collapsed()} onCollapsedChange={onChange}>
        <span>chart</span>
      </ChartFrame>
    ));
    expect(queryByText("chart")).toBeNull();
    fireEvent.click(button(container, "Expand chart")!);
    expect(onChange).toHaveBeenCalledWith(false);
    // The caller has not answered yet, so the frame stays collapsed.
    expect(queryByText("chart")).toBeNull();
    setCollapsed(false);
    expect(queryByText("chart")).toBeTruthy();
    expect(button(container, "Collapse chart")).toBeTruthy();
  });

  it("sits after fullscreen and actions, before the y-axis split, so the hamburger is rightmost", () => {
    const { container } = render(() => (
      <ChartFrame title="T" yAxisMode="auto" collapsible actions={<input aria-label="Cap" />}>
        <span />
      </ChartFrame>
    ));
    const follows = (a: Element, b: Element) =>
      (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    const trigger = container.querySelector(".sui-popover-menu__trigger")!;
    const cap = container.querySelector('input[aria-label="Cap"]')!;
    const full = button(container, "Full screen")!;
    expect(follows(cap, chevron(container)!)).toBe(true);
    expect(follows(full, chevron(container)!)).toBe(true);
    expect(follows(chevron(container)!, trigger)).toBe(true);
    const buttons = [...container.querySelectorAll("button")];
    expect(buttons[buttons.length - 1]).toBe(trigger.closest("button") ?? trigger);
  });

  it("entering fullscreen expands it; collapsing from fullscreen leaves fullscreen", () => {
    const onCollapsed = vi.fn();
    const { container, queryByText } = render(() => (
      <ChartFrame title="T" collapsible onCollapsedChange={onCollapsed}>
        <span>chart</span>
      </ChartFrame>
    ));
    const box = container.querySelector(".sui-fullscreen-box")!;
    fireEvent.click(button(container, "Collapse chart")!);
    settle();
    expect(queryByText("chart")).toBeNull();

    fireEvent.click(button(container, "Full screen")!);
    expect(box.getAttribute("data-fullscreen")).toBe("true");
    expect(onCollapsed).toHaveBeenLastCalledWith(false);
    expect(queryByText("chart")).toBeTruthy();

    fireEvent.click(button(container, "Collapse chart")!);
    expect(box.getAttribute("data-fullscreen")).toBe("false");
    expect(onCollapsed).toHaveBeenLastCalledWith(true);
    settle();
    expect(queryByText("chart")).toBeNull();
  });

  it("a collapsed fill frame's box drops its fill, and gets it back on expand", () => {
    const Fill = createChartFrame({ height: "fill" });
    const [collapsed, setCollapsed] = createSignal(true);
    const { container } = render(() => (
      <Fill title="T" collapsible collapsed={collapsed()}>
        <span />
      </Fill>
    ));
    const box = container.querySelector(".sui-fullscreen-box") as HTMLElement;
    expect(box.style.height).toBe("auto");
    expect(box.style.flex).toBe("0 0 auto");
    expect(column(container).style.flex).toBe("0 0 auto");
    // It opens content-sized, so the reveal eases the frame; then it fills.
    setCollapsed(false);
    expect(box.style.height).toBe("auto");
    vi.advanceTimersByTime(HEIGHT_REVEAL_MS);
    expect(box.style.height).toBe("");
    expect(column(container).style.height).toBe("100%");
    // A close takes the content size at once.
    setCollapsed(true);
    expect(box.style.height).toBe("auto");
    expect(column(container).style.flex).toBe("0 0 auto");
  });

  it("a fill frame's column does not ease its own height; a stated one does", () => {
    const Fill = createChartFrame({ height: "fill" });
    const fill = render(() => (
      <Fill title="T" collapsible>
        <span />
      </Fill>
    ));
    expect(column(fill.container).classList.contains("stack--size-motion")).toBe(false);
    const stated = render(() => (
      <ChartFrame title="T" collapsible>
        <span />
      </ChartFrame>
    ));
    expect(column(stated.container).classList.contains("stack--size-motion")).toBe(true);
  });

  it("a controlled collapsed frame still shows its chart while fullscreen", () => {
    const { queryByText } = render(() => (
      <ChartFrame title="T" collapsible collapsed fullscreen>
        <span>chart</span>
      </ChartFrame>
    ));
    expect(queryByText("chart")).toBeTruthy();
  });
});
