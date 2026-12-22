// A folding control keeps an unseen copy of its bar to measure. A rule that says
// `visibility: visible` shows through a hidden parent, so the copy's check mark
// stood at the corner of the page. jsdom draws no pseudo-element, so this reads
// the stylesheet.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { UnseenSizerBox } from "../Layout/variants";
import { render } from "@solidjs/testing-library";

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "SegmentedControl.css"),
  "utf8",
).replace(/\/\*[\s\S]*?\*\//g, "");

describe("a hidden bar stays hidden", () => {
  it("no rule of the bar shows a part of it through a hidden parent", () => {
    expect(css).not.toMatch(/visibility:\s*visible/);
    expect(css).toMatch(/\.sui-segmented__seg--selected::before\s*\{\s*visibility:\s*inherit;/);
  });

  it("the measuring copy lies where nothing scrolls", () => {
    const { container } = render(() => UnseenSizerBox({}));
    const style = (container.firstElementChild as HTMLElement).style;
    expect([style.position, style.visibility, style.bottom, style.right]).toEqual([
      "fixed",
      "hidden",
      "100%",
      "100%",
    ]);
  });
});
