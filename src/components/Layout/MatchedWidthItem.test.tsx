import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { MatchedWidthItem } from "./MatchedWidthItem";
import { ProportionalStack } from "./ProportionalStack";

const item = (width: number | undefined) =>
  render(() => (
    <ProportionalStack>
      <MatchedWidthItem width={width} data-testid="item">
        body
      </MatchedWidthItem>
    </ProportionalStack>
  )).getByTestId("item") as HTMLElement;

describe("MatchedWidthItem", () => {
  it("sets the measured width, capped at the parent", () => {
    const el = item(420);
    expect(el.style.width).toBe("420px");
    expect(el.style.maxWidth).toBe("100%");
    expect(el.textContent).toBe("body");
  });

  it("keeps ProportionalItem's flex", () => {
    expect(item(420).style.flex).not.toBe("");
  });

  it("sets no width before the measure lands", () => {
    expect(item(undefined).style.width).toBe("");
    expect(item(0).style.maxWidth).toBe("");
  });
});
