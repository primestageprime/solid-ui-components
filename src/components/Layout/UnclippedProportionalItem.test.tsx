import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { ProportionalItem, UnclippedProportionalItem } from "./ProportionalStack";

describe("UnclippedProportionalItem", () => {
  it("never takes the scroll class, and keeps its weight", () => {
    const { container } = render(() => (
      <>
        <ProportionalItem weight={2}>scrolls</ProportionalItem>
        <UnclippedProportionalItem weight={2}>does not</UnclippedProportionalItem>
      </>
    ));
    const [scrolls, unclipped] = Array.from(container.children) as HTMLElement[];
    expect(scrolls.classList.contains("proportional-item--scroll")).toBe(true);
    expect(unclipped.classList.contains("proportional-item--scroll")).toBe(false);
    expect(unclipped.getAttribute("style")).toBe(scrolls.getAttribute("style"));
  });

  it("keeps the least width it is given, and is free to go to nothing without one", () => {
    const { container } = render(() => (
      <>
        <UnclippedProportionalItem minWidthPx={84}>folds</UnclippedProportionalItem>
        <UnclippedProportionalItem>goes</UnclippedProportionalItem>
      </>
    ));
    const widths = Array.from(container.children).map((el) => (el as HTMLElement).style.minWidth);
    expect(widths).toEqual(["84px", ""]);
  });
});
