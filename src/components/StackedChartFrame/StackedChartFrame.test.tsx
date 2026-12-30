import { render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import { StackedChartFrame } from "./index";

const lower = { title: <>Pay levels</>, body: <p>low</p> };
const el = (c: HTMLElement, sel: string) => c.querySelector<HTMLElement>(sel)!;

describe("StackedChartFrame", () => {
  // ONE CHART TITLE TYPE (owner, 2026-12-09): both titles are ChartFrame's
  // TextTitle (18px / 600 from the title class), with no size of their own.
  it("draws both titles in ChartFrame's title type", () => {
    const { container } = render(() => (
      <StackedChartFrame title="Cash Flow" lower={lower}>
        <p>up</p>
      </StackedChartFrame>
    ));
    const up = el(container, '[data-stacked-title="upper"]');
    const low = el(container, '[data-stacked-title="lower"]');
    expect(up.textContent).toBe("Cash Flow");
    expect(low.textContent).toBe("Pay levels");
    for (const t of [up, low]) {
      expect(t.classList).toContain("text--title");
      expect(t.style.fontSize).toBe("");
    }
    expect(up.className).toBe(low.className);
  });

  // THE KEY IN THE HEAD (owner, 2026-12-18): a legend sits on its own line
  // under the title row, outside the title's type.
  it("puts each legend under its title row, outside the title", () => {
    const { container } = render(() => (
      <StackedChartFrame
        title="Cash Flow"
        legend={<i data-k="up">key up</i>}
        lower={{ ...lower, legend: <i data-k="low">key low</i> }}
      >
        <p>up</p>
      </StackedChartFrame>
    ));
    for (const [k, title] of [["up", "upper"], ["low", "lower"]] as const) {
      const key = el(container, `[data-k="${k}"]`);
      const t = el(container, `[data-stacked-title="${title}"]`);
      expect(t.contains(key)).toBe(false);
      expect(key.parentElement).toBe(t.parentElement!.parentElement);
    }
  });

  it("gives a `content` body only the height it needs", () => {
    const { container } = render(() => (
      <StackedChartFrame title="t" lower={{ ...lower, height: "content" }}>
        <p>up</p>
      </StackedChartFrame>
    ));
    const body = el(container, '[data-stacked-body="lower"]');
    expect(body.style.flex).toBe("0 0 auto");
    expect(body.textContent).toBe("low");
  });

  it("draws the rule and lower body only with `lower`", () => {
    const one = render(() => (
      <StackedChartFrame title="Cash Flow">
        <p>up</p>
      </StackedChartFrame>
    ));
    expect(one.container.querySelector("[data-stacked-rule]")).toBeNull();
    expect(
      one.container.querySelector('[data-stacked-body="lower"]'),
    ).toBeNull();
    one.unmount();
    const two = render(() => (
      <StackedChartFrame title="Cash Flow" lower={lower}>
        <p>up</p>
      </StackedChartFrame>
    ));
    expect(two.container.querySelector("[data-stacked-rule]")).toBeTruthy();
    expect(
      two.container.querySelector('[data-stacked-body="lower"]'),
    ).toBeTruthy();
  });

  it("applies weights, default 3:2, and 10px under the upper body", () => {
    const { container, unmount } = render(() => (
      <StackedChartFrame title="t" lower={lower}>
        <p>up</p>
      </StackedChartFrame>
    ));
    const up = el(container, '[data-stacked-body="upper"]');
    expect(up.style.flexGrow).toBe("3");
    expect(el(container, '[data-stacked-body="lower"]').style.flex).toContain(
      "2",
    );
    expect(up.style.minHeight).toBe("0px");
    expect(up.style.paddingBottom).toBe("var(--sui-space-2-5)");
    unmount();
    const w = render(() => (
      <StackedChartFrame title="t" lower={lower} weights={[1, 1]}>
        <p>up</p>
      </StackedChartFrame>
    ));
    expect(el(w.container, '[data-stacked-body="upper"]').style.flex).toContain(
      "1 1",
    );
  });

  it("follows `lower` and `weights` after mount", () => {
    const [low, setLow] = createSignal<typeof lower | undefined>(undefined);
    const [weights, setWeights] = createSignal<[number, number]>([3, 2]);
    const { container } = render(() => (
      <StackedChartFrame title="t" lower={low()} weights={weights()}>
        <p>up</p>
      </StackedChartFrame>
    ));
    const up = () => el(container, '[data-stacked-body="upper"]');
    expect(up().style.flexGrow).toBe("1");
    expect(up().style.paddingBottom).toBe("");
    setLow(lower);
    expect(up().style.flexGrow).toBe("3");
    expect(up().style.paddingBottom).toBe("var(--sui-space-2-5)");
    setWeights([1, 1]);
    expect(up().style.flexGrow).toBe("1");
  });

  it("fills its parent by default and takes px on request", () => {
    const fill = render(() => (
      <StackedChartFrame title="t">
        <p />
      </StackedChartFrame>
    ));
    expect(el(fill.container, "[data-stacked-chart-frame]").style.height).toBe(
      "100%",
    );
    fill.unmount();
    const px = render(() => (
      <StackedChartFrame title="t" height={300}>
        <p />
      </StackedChartFrame>
    ));
    expect(el(px.container, "[data-stacked-chart-frame]").style.height).toBe(
      "300px",
    );
  });

  it("has a fullscreen button", () => {
    const { getByLabelText } = render(() => (
      <StackedChartFrame title="t">
        <p />
      </StackedChartFrame>
    ));
    expect(getByLabelText("Full screen")).toBeTruthy();
  });
});

describe("StackedChartFrame y-axis and readout", () => {
  it("draws SUI's y-axis button and the readout in each card's header", () => {
    const onPress = vi.fn();
    const { container, getAllByText, getByLabelText } = render(() => (
      <StackedChartFrame
        title="Cash Flow"
        yAxis={{ mode: "auto", onModeChange: () => {}, onPress }}
        readout={{ date: "Mar 3", value: "$512k", change: { text: "−$40k", tone: "down" } }}
        lower={{
          title: "Pay Levels",
          body: <p>low</p>,
          yAxis: { mode: "fixed", onModeChange: () => {}, onPress: () => {} },
          readout: { date: "Mar 3", value: "$68k" },
        }}
      >
        <p>up</p>
      </StackedChartFrame>
    ));
    expect(getAllByText("Y-axis mode")).toHaveLength(2);
    getByLabelText("Shrink y-axis to fit current values").click();
    expect(onPress).toHaveBeenCalled();
    const readouts = container.querySelectorAll("[data-stacked-readout]");
    expect(readouts).toHaveLength(2);
    expect(readouts[0]?.textContent).toBe("Mar 3$512k−$40k");
    expect(readouts[1]?.textContent).toBe("Mar 3$68k");
  });
});
