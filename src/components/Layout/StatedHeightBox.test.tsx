import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { StatedHeightBox, statedHeight } from "./StatedHeightBox";
import layoutCss from "./Layout.css?raw";

// StatedHeightBox — a Box whose height the CALLER states (`FixedHeightBox`
// bakes the app chart height; this one takes it as a prop: a number and a
// named unit, never a raw CSS string). The content
// clips and scrolls inside, so a long list never pushes the page.
describe("statedHeight", () => {
  it("a number is pixels", () => {
    expect(statedHeight(300)).toBe("300px");
  });
  it("a named unit changes the suffix", () => {
    expect(statedHeight(18, "rem")).toBe("18rem");
    expect(statedHeight(60, "%")).toBe("60%");
  });
  it("a negative or non-finite number clamps to 0px", () => {
    expect(statedHeight(-5)).toBe("0px");
    expect(statedHeight(Number.NaN)).toBe("0px");
  });
});

describe("StatedHeightBox", () => {
  const box = (
    height: number,
    style?: Record<string, string>,
    unit?: "px" | "rem" | "%",
  ) =>
    render(() => (
      <StatedHeightBox height={height} unit={unit} style={style}>
        x
      </StatedHeightBox>
    )).container.firstElementChild as HTMLElement;

  it("renders a box with the stated height inline, number as px", () => {
    const el = box(260);
    expect(el.className).toMatch(/\bbox\b/);
    expect(el.className).toMatch(/box--stated-height/);
    expect(el.getAttribute("style") ?? "").toMatch(/height: ?260px/);
    expect(el.textContent).toBe("x");
  });

  it("reads the height in the named unit", () => {
    expect(box(60, undefined, "%").getAttribute("style") ?? "").toMatch(/height: ?60%/);
  });

  it("keeps the caller's other style keys beside the height", () => {
    const style = box(100, { opacity: "0.5" }).getAttribute("style") ?? "";
    expect(style).toMatch(/height: ?100px/);
    expect(style).toMatch(/opacity: ?0.5/);
  });

  it("the stated-height class clips and scrolls inside (min-height:0; overflow:auto)", () => {
    const rule = layoutCss.match(/\.box--stated-height\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(rule).toMatch(/min-height:\s*0/);
    expect(rule).toMatch(/overflow:\s*auto/);
  });
});
