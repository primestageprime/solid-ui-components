import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { SUB_HEADER_HEIGHT, SubHeader } from "./index";

const bar = (c: HTMLElement) =>
  c.querySelector<HTMLElement>("[data-sub-header]")!;

describe("SubHeader", () => {
  it("renders start, spacer, end, divider and lens in order", () => {
    const { container } = render(() => (
      <SubHeader
        start={<span data-slot="start">s</span>}
        end={<span data-slot="end">e</span>}
        lens={<span data-slot="lens">l</span>}
      />
    ));
    const kids = Array.from(bar(container).children).map(
      (el) =>
        el.getAttribute("data-slot") ??
        (el.classList.contains("sui-divider") ? "divider" : "spacer"),
    );
    expect(kids).toEqual(["start", "spacer", "end", "divider", "lens"]);
  });

  it("draws the divider only when a lens is given", () => {
    const { container } = render(() => <SubHeader end={<span>e</span>} />);
    expect(container.querySelector(".sui-divider")).toBeNull();
  });

  it("keeps the divider when there is a lens but no end", () => {
    const { container } = render(() => <SubHeader lens={<span>l</span>} />);
    expect(container.querySelector(".sui-divider--vertical")).toBeTruthy();
  });

  it("is a 48px, no-wrap row named Page controls", () => {
    const { container } = render(() => <SubHeader />);
    const el = bar(container);
    expect(SUB_HEADER_HEIGHT).toBe(48);
    expect(el.style.height).toBe("48px");
    expect(el.style.whiteSpace).toBe("nowrap");
    expect(el.getAttribute("aria-label")).toBe("Page controls");
  });

  it("draws its own bottom rule from the theme's token, on no other side", () => {
    const { container } = render(() => <SubHeader />);
    const { style } = bar(container);
    expect(style.borderBottom).toBe(
      "var(--sui-subheader-rule, 1px) solid var(--sui-border)",
    );
    expect(style.borderTop).toBe("");
    expect(style.borderLeft).toBe("");
    expect(style.borderRight).toBe("");
  });

  it("takes an aria-label and a class", () => {
    const { container } = render(() => (
      <SubHeader aria-label="Scenario" class="mine" />
    ));
    expect(bar(container).getAttribute("aria-label")).toBe("Scenario");
    expect(bar(container).classList.contains("mine")).toBe(true);
  });
});
