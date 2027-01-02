import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { TagPill } from "./TagPill";

describe("TagPill", () => {
  it("renders a plain label as a single lozenge", () => {
    const { container } = render(() => <TagPill tag={{ label: "acme" }} />);
    const root = container.firstElementChild!;
    expect(root.className).not.toMatch(/--split/);
    expect(root.textContent).toBe("acme");
  });

  it("splits a label containing ':' into namespace + value", () => {
    const { container } = render(() => <TagPill tag={{ label: "primestage:dside" }} />);
    const root = container.firstElementChild!;
    expect(root.className).toMatch(/--split/);
    expect(container.querySelector(".sui-tag-pill__ns")?.textContent).toBe("primestage");
    expect(container.querySelector(".sui-tag-pill__val")?.textContent).toBe("dside");
  });

  it("renders the explicit key/value shape as a split lozenge", () => {
    const { container } = render(() => <TagPill tag={{ key: "acme", value: "apollo" }} />);
    expect(container.firstElementChild!.className).toMatch(/--split/);
    expect(container.querySelector(".sui-tag-pill__ns")?.textContent).toBe("acme");
    expect(container.querySelector(".sui-tag-pill__val")?.textContent).toBe("apollo");
  });

  it("active flag adds the highlight class", () => {
    const { container } = render(() => <TagPill tag={{ label: "acme", active: true }} />);
    expect(container.firstElementChild!.className).toMatch(/--active/);
  });

  it("draws no icon when the tag has none", () => {
    const { container } = render(() => <TagPill tag={{ label: "acme" }} />);
    expect(container.querySelector(".sui-tag-pill__icon")).toBeNull();
  });

  it("draws the tag's icon before a plain label, hidden from speech", () => {
    const { container } = render(() => <TagPill tag={{ label: "diddit", icon: "check" }} />);
    const root = container.firstElementChild!;
    expect(root.className).toMatch(/--with-icon/);
    const icon = root.querySelector(".sui-tag-pill__icon");
    expect(icon).not.toBeNull();
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(root.firstElementChild).toBe(icon);
    expect(root.textContent).toBe("diddit");
  });

  it("draws the icon before the namespace of a split lozenge", () => {
    const { container } = render(() => <TagPill tag={{ key: "project", value: "sui", icon: "info" }} />);
    const ns = container.querySelector(".sui-tag-pill__ns")!;
    expect(ns.firstElementChild?.classList.contains("sui-tag-pill__icon")).toBe(true);
    expect(ns.textContent?.trim()).toBe("project");
  });
});
