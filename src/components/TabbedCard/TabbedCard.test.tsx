import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { StandardThreePanel } from "../ThreePanelLayout";
import { TabbedCard } from "./TabbedCard";

afterEach(cleanup);

const el = (root: Element, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`no ${selector}`);
  return found;
};

describe("TabbedCard", () => {
  it("runs the rule from border to border: no padding on the card, no margin on the rule", () => {
    const { container } = render(() => (
      <TabbedCard tabs={<span>strip</span>}>body</TabbedCard>
    ));
    expect(container.querySelector(".surface--padding-none")).not.toBeNull();
    const rule = el(container, ".sui-divider");
    expect(rule.style.margin).toBe("0px");
    // The rule's neighbours pad themselves, and the body starts at the rule.
    expect((rule.previousElementSibling as HTMLElement).style.padding).toBe("8px");
    expect((rule.nextElementSibling as HTMLElement).style.padding).toBe("0px 8px 8px");
  });

  it("puts the lead and the strip above the rule, and the body under it", () => {
    const { container } = render(() => (
      <TabbedCard lead={<i>lead</i>} tabs={<b>strip</b>}>
        <p>body</p>
      </TabbedCard>
    ));
    const rule = el(container, ".sui-divider");
    expect(rule.previousElementSibling?.textContent).toBe("leadstrip");
    expect(rule.nextElementSibling?.textContent).toBe("body");
  });

  it("draws no rule without a strip", () => {
    const { container } = render(() => (
      <TabbedCard lead={<i>lead</i>}>
        <p>body</p>
      </TabbedCard>
    ));
    expect(container.querySelector(".sui-divider")).toBeNull();
    expect(container.textContent).toBe("leadbody");
  });

  it("lets the card's ground show through a three-panel page in it", () => {
    const { container } = render(() => (
      <TabbedCard tabs="strip">
        <StandardThreePanel centerPanel="c" />
      </TabbedCard>
    ));
    const card = el(container, ".surface");
    expect(card.contains(el(container, ".sui-three-panel"))).toBe(true);
    expect(card.style.getPropertyValue("--sui-three-panel-bg")).toBe("transparent");
  });
});
