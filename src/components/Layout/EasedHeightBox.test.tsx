import { render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { EasedHeightBox } from "./EasedHeightBox";
import { FillScrollYBox, InsetScrollFillColumn, PlainBox } from "./variants";

const first = (container: HTMLElement): HTMLElement =>
  container.firstElementChild as HTMLElement;

describe("EasedHeightBox", () => {
  it("takes the stated height, and its content's height when none is stated", () => {
    const [height, setHeight] = createSignal<number | undefined>(338);
    const { container } = render(() => (
      <EasedHeightBox heightPx={height()}>chart</EasedHeightBox>
    ));
    const box = first(container);
    expect(box.style.height).toBe("338px");
    setHeight(undefined);
    expect(box.style.height).toBe("");
    setHeight(0);
    expect(box.style.height).toBe("0px");
  });

  it("carries the class that eases the height, and the caller's marks", () => {
    const { container } = render(() => <EasedHeightBox data-chart-room="" />);
    expect(first(container).className).toBe("box box--eased-height");
    expect(first(container).hasAttribute("data-chart-room")).toBe(true);
  });
});

describe("plain and scrolling boxes", () => {
  it("PlainBox sets no style and passes marks and a ref", () => {
    let el: HTMLDivElement | undefined;
    const { container } = render(() => (
      <PlainBox ref={el} data-fold="a1">
        x
      </PlainBox>
    ));
    expect(first(container)).toBe(el);
    expect(first(container).getAttribute("style")).toBeNull();
    expect(first(container).getAttribute("data-fold")).toBe("a1");
  });

  it("FillScrollYBox is as tall as its parent and scrolls vertically", () => {
    const { style } = first(render(() => <FillScrollYBox />).container);
    expect([style.height, style.minHeight, style.overflowY]).toEqual([
      "100%",
      "0px",
      "auto",
    ]);
  });

  it("InsetScrollFillColumn scrolls and keeps 8px inside its edges", () => {
    const { style } = first(render(() => <InsetScrollFillColumn />).container);
    expect([style.overflow, style.padding]).toEqual(["auto", "8px"]);
  });
});
