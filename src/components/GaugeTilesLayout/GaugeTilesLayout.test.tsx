import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { CardGaugeTilesLayout } from "./GaugeTilesLayout";

describe("GaugeTilesLayout", () => {
  it("renders the four regions", () => {
    const { container } = render(() => (
      <CardGaugeTilesLayout head="h" gauge="g" top="t" bottom="b" />
    ));
    const slot = (n: string) =>
      container.querySelector(`[data-gauge-tiles-slot="${n}"]`)?.textContent;
    expect([slot("gauge"), slot("top"), slot("bottom")]).toEqual(["g", "t", "b"]);
    expect(container.textContent).toBe("hgtb");
  });
});

describe("GaugeTilesLayout reading", () => {
  it("sets the figure and the note in the reading slot, after the gauge", () => {
    const { container } = render(() => (
      <CardGaugeTilesLayout head="h" gauge="g" top="t" bottom="b" reading={{ figure: "+$4,604/mo", note: "over breakeven" }} />
    ));
    expect(container.querySelector('[data-gauge-tiles-slot="reading"]')?.textContent).toBe("+$4,604/moover breakeven");
    expect(container.textContent).toBe("hg+$4,604/moover breakeventb");
  });

  it("draws no reading slot without one", () => {
    const { container } = render(() => <CardGaugeTilesLayout head="h" gauge="g" top="t" bottom="b" />);
    expect(container.querySelector('[data-gauge-tiles-slot="reading"]')).toBeNull();
  });
});
