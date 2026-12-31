import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { FlexRow, YieldingBox } from "./index";

describe("YieldingBox", () => {
  it("takes its content's width, and may shrink to a stated least width", () => {
    const { container } = render(() => (
      <FlexRow>
        <YieldingBox data-name="">a long name</YieldingBox>
      </FlexRow>
    ));
    const { style } = container.querySelector<HTMLElement>("[data-name]")!;
    expect([style.flexGrow, style.flexShrink, style.flexBasis]).toEqual([
      "0",
      "1",
      "auto",
    ]);
    expect(style.minWidth).toBe("96px");
  });
});
