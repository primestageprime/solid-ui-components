import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { TOOLTIP_ARROW_STYLE } from "./arrowStyle";
import { PopoverTooltip } from "./PopoverTooltip";
import { Tooltip } from "./Tooltip";

afterEach(cleanup);

const here = dirname(fileURLToPath(import.meta.url));
const { fill, stroke } = TOOLTIP_ARROW_STYLE;

const expectTokens = (selector: string) => {
  const style = document.body.querySelector(selector)?.getAttribute("style");
  expect(style).toContain(`fill: ${fill}`);
  expect(style).toContain(`stroke: ${stroke}`);
  expect(style).toContain("stroke-width: 2px");
};

describe("the tooltip arrow has the border of its box", () => {
  it("Tooltip's arrow takes theme tokens and its own width, not values copied on open", () => {
    render(() => (
      <Tooltip open content="Tip">
        Word
      </Tooltip>
    ));
    expectTokens(".sui-tooltip__arrow");
  });

  it("PopoverTooltip's arrow does too", () => {
    const { getByText } = render(() => <PopoverTooltip content="Tip">Word</PopoverTooltip>);
    fireEvent.click(getByText("Word"));
    expectTokens(".sui-popover-tooltip__arrow");
  });

  it.each(["Tooltip.css", "PopoverTooltip.css"])("%s draws its content with the same tokens", (file) => {
    const css = readFileSync(join(here, file), "utf8");
    expect(css).toContain(`background-color: ${fill};`);
    expect(css).toContain(`border: 1px solid ${stroke};`);
  });
});
