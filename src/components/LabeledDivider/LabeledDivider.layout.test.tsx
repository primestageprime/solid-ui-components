import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@solidjs/testing-library";
import { LabeledDivider } from "./LabeledDivider";
import css from "./LabeledDivider.css?raw";
import { domStructure } from "../../test-utils/domStructure";

afterEach(cleanup);

// Layout-purity regression guard. The former ::before/::after flex:1 rule lines
// are now real GrowBox elements, and the outer flex row is a ClusterRow (Peter
// ruling 1). The centered label sits between two growing 1px rule lines.
describe("LabeledDivider layout purity", () => {
  it("composes ClusterRow + two GrowBox rule lines around the label", () => {
    const { container } = render(() => <LabeledDivider label="Section" />);
    expect(domStructure(container)).toBe(
      [
        "div.row.row--align-center.row--gap-sm.sui-labeled-divider[aria-label=Section]",
        "  div.box.box--grow.sui-labeled-divider__rule[aria-hidden=true]",
        "  span.sui-labeled-divider__label",
        '    "Section"',
        "  div.box.box--grow.sui-labeled-divider__rule[aria-hidden=true]",
      ].join("\n"),
    );
  });

  // jsdom lays nothing out, so this reads the rules that let a label wrap.
  it("lets a long label wrap, and keeps a piece of the line at each side", () => {
    expect(css).not.toMatch(/nowrap/);
    expect(css).toMatch(/__label \{[^}]*overflow-wrap: anywhere;/);
    expect(css).toMatch(/__rule \{[^}]*min-width: 16px;/);
  });

  // In a centered column the divider is as wide as its content, so a percentage
  // cap on the label takes its share out of the label: "or" broke into "o", "r".
  it("puts no width cap on the label, so a short one stays on one line", () => {
    expect(css).not.toMatch(/__label \{[^}]*max-width:/);
  });

  it("keeps deriving aria-label from a string label, overridable by prop", () => {
    const { container } = render(() => (
      <LabeledDivider label="X" aria-label="custom" />
    ));
    expect(
      container.querySelector(".sui-labeled-divider")!.getAttribute("aria-label"),
    ).toBe("custom");
  });
});
