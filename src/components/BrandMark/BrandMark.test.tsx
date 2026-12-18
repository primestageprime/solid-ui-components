import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { BrandMark, HeaderBrandMark, createBrandMark } from "./BrandMark";

describe("BrandMark", () => {
  it("draws a decorative badge, then the name", () => {
    const { container } = render(() => <BrandMark name="thorcasting" />);
    expect(container.textContent).toBe("thorcasting");
    expect(container.querySelector(".sui-brand-mark__badge")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("a")).toBeNull();
  });

  it("is a link home when given an href", () => {
    const { container } = render(() => <BrandMark name="thorcasting" href="/" />);
    expect(container.querySelector("a.sui-brand-mark")?.getAttribute("href")).toBe("/");
  });

  it("HeaderBrandMark is the curried drop-in", () => {
    const { container } = render(() => <HeaderBrandMark name="thorcasting" />);
    expect(container.textContent).toBe("thorcasting");
    expect(createBrandMark({})).toBeTypeOf("function");
  });
});
