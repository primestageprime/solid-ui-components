import { describe, it, expect, vi } from "vitest";
import { fireEvent, render } from "@solidjs/testing-library";
import { SpanTooltip } from "./Tooltip";

describe("SpanTooltip", () => {
  it("wraps a button in a span, so the button is not nested in another one", () => {
    const onClick = vi.fn();
    const { container } = render(() => (
      <SpanTooltip content="Reset the card">
        <button type="button" onClick={onClick}>
          Reset
        </button>
      </SpanTooltip>
    ));
    expect(container.querySelector(".sui-tooltip__trigger")?.tagName).toBe("SPAN");
    const buttons = container.querySelectorAll("button");
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
