import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { RangeAmountGroup, createRangeAmountGroup } from "./RangeAmountGroup";

const slots = (labels: readonly string[]) =>
  labels.map((label) => ({ label, value: 100, onChange: () => {} }));

const labelsOf = (container: HTMLElement) =>
  [...container.querySelectorAll(".sui-range-amount-group__label")].map(
    (l) => l.textContent,
  );

const rootOf = (container: HTMLElement) =>
  container.firstElementChild as HTMLElement;

describe("RangeAmountGroup", () => {
  it("renders three labeled slots", () => {
    const { container } = render(() => (
      <RangeAmountGroup slots={slots(["Min", "p95", "Max"])} />
    ));
    expect(labelsOf(container)).toEqual(["Min", "p95", "Max"]);
    expect(container.querySelectorAll("input").length).toBeGreaterThanOrEqual(
      3,
    );
  });

  it("falls back to Min / Standard / Max for a trio's empty labels", () => {
    const { container } = render(() => (
      <RangeAmountGroup slots={slots(["", "", ""])} />
    ));
    expect(labelsOf(container)).toEqual(["Min", "Standard", "Max"]);
  });

  it("renders a min / max pair, with Min / Max for empty labels", () => {
    const { container } = render(() => (
      <RangeAmountGroup slots={slots(["", ""])} />
    ));
    expect(labelsOf(container)).toEqual(["Min", "Max"]);
    expect(rootOf(container).dataset.slots).toBe("2");
  });

  it("renders four slots, with no fallback for a count past three", () => {
    const { container } = render(() => (
      <RangeAmountGroup slots={slots(["p10", "", "p90", "Max"])} />
    ));
    expect(labelsOf(container)).toEqual(["p10", "", "p90", "Max"]);
    expect(rootOf(container).dataset.slots).toBe("4");
    expect(
      container.querySelector('input[name="range-amount-3"]'),
    ).toBeTruthy();
  });

  it("holds data-slots to the largest count the CSS sizes", () => {
    const { container } = render(() => (
      <RangeAmountGroup
        slots={slots(Array.from({ length: 11 }, (_, i) => `s${i}`))}
      />
    ));
    expect(rootOf(container).dataset.slots).toBe("8");
    expect(labelsOf(container).length).toBe(11);
  });

  it("emits no inline break var (the break comes from CSS and data-slots)", () => {
    const { container } = render(() => (
      <RangeAmountGroup slots={slots(["a", "b", "c"])} />
    ));
    const root = rootOf(container);
    expect(root.style.getPropertyValue("--rag-break")).toBe("");
    expect(root.style.getPropertyValue("--rag-slots")).toBe("");
    expect(root.className).toContain("sui-range-amount-group");
  });

  it("keeps a caller's --rag-break from style", () => {
    const { container } = render(() => (
      <RangeAmountGroup
        style={{ "--rag-break": "26rem" }}
        slots={slots(["a", "b"])}
      />
    ));
    expect(rootOf(container).style.getPropertyValue("--rag-break")).toBe(
      "26rem",
    );
  });

  it("children mode reuses the responsive container and counts the children", () => {
    const { container } = render(() => (
      <RangeAmountGroup>
        <div class="d">1</div>
        <div class="d">2</div>
        <div class="d">3</div>
        <div class="d">4</div>
      </RangeAmountGroup>
    ));
    expect(
      container.querySelectorAll(".sui-range-amount-group > .d").length,
    ).toBe(4);
    expect(container.querySelectorAll("input").length).toBe(0);
    expect(rootOf(container).dataset.slots).toBe("4");
  });

  it("createRangeAmountGroup bakes defaults", () => {
    const Curried = createRangeAmountGroup({ name: "baked" });
    const { container } = render(() => (
      <Curried slots={slots(["x", "y", "z"])} />
    ));
    expect(container.querySelector('input[name="baked-0"]')).toBeTruthy();
  });
});
