import { readFileSync } from "node:fs";
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { FillSkeletonLine, MediumSkeletonLine, ShortSkeletonLine } from ".";
import { SkeletonCover, SkeletonLine } from "./SkeletonLine";

const css = readFileSync("src/components/SkeletonLine/SkeletonLine.css", "utf8");

describe("SkeletonLine", () => {
  it("is hidden from a screen reader and holds no words", () => {
    const { container } = render(() => <SkeletonLine length="fill" />);
    const bar = container.querySelector(".sui-skeleton-line");
    expect(bar?.getAttribute("aria-hidden")).toBe("true");
    expect(bar?.textContent).toBe("");
  });

  it.each([
    ["fill", FillSkeletonLine],
    ["medium", MediumSkeletonLine],
    ["short", ShortSkeletonLine],
  ])("bakes the %s length", (length, Line) => {
    const { container } = render(() => <Line />);
    expect(container.querySelector(`.sui-skeleton-line--${length}`)).not.toBeNull();
  });

  it("covers a sample, which a screen reader does not read", () => {
    const { container } = render(() => <SkeletonCover>42</SkeletonCover>);
    const cover = container.querySelector(".sui-skeleton-cover");
    expect(cover?.getAttribute("aria-hidden")).toBe("true");
    expect(cover?.querySelector(".sui-skeleton-cover__sample")?.textContent).toBe("42");
  });

  it("waits one second, and reduced motion keeps that wait", () => {
    expect(css).toContain("sui-skeleton-appear 400ms ease-out 1s backwards");
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion"));
    expect(reduced).toContain("animation-duration: 1ms");
    expect(reduced).not.toMatch(/animation(-delay)?:/);
  });
});
