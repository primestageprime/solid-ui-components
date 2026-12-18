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
