import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { ViewportHeightBox, viewportUnits } from "./ViewportHeightBox";
import layoutCss from "./Layout.css?raw";

// ViewportHeightBox — a Box as tall as a SHARE of the viewport, stated as a
// fraction (0-1) or in vh (0-100). The unit lives in Layout.css as `vh` with
// a `dvh` override, driven by the inline custom property `--sui-vh`.
describe("viewportUnits", () => {
  it("a fraction is a share of the viewport", () => {
    expect(viewportUnits({ fraction: 0.6 })).toBe(60);
    expect(viewportUnits({ fraction: 0.333 })).toBe(33.3);
  });
  it("vh is taken as given", () => {
    expect(viewportUnits({ vh: 45 })).toBe(45);
  });
  it("vh wins when both are given", () => {
    expect(viewportUnits({ fraction: 0.2, vh: 70 })).toBe(70);
  });
  it("neither means the whole viewport", () => {
    expect(viewportUnits({})).toBe(100);
  });
  it("clamps to 0..100 and treats non-finite as the whole viewport", () => {
    expect(viewportUnits({ fraction: 1.5 })).toBe(100);
    expect(viewportUnits({ vh: -10 })).toBe(0);
    expect(viewportUnits({ vh: Number.NaN })).toBe(100);
  });
});

describe("ViewportHeightBox", () => {
  const box = (props: { fraction?: number; vh?: number }, style?: Record<string, string>) =>
    render(() => (
      <ViewportHeightBox {...props} style={style}>
        x
      </ViewportHeightBox>
    )).container.firstElementChild as HTMLElement;

  it("renders a box carrying the viewport-height class and --sui-vh from the fraction", () => {
    const el = box({ fraction: 0.6 });
    expect(el.className).toMatch(/\bbox\b/);
    expect(el.className).toMatch(/box--viewport-height/);
    expect(el.getAttribute("style") ?? "").toMatch(/--sui-vh: ?60\b/);
    expect(el.textContent).toBe("x");
  });

  it("takes vh directly", () => {
    expect(box({ vh: 45 }).getAttribute("style") ?? "").toMatch(/--sui-vh: ?45\b/);
  });

  it("keeps the caller's other style keys", () => {
    const style = box({ vh: 50 }, { opacity: "0.5" }).getAttribute("style") ?? "";
    expect(style).toMatch(/--sui-vh: ?50\b/);
    expect(style).toMatch(/opacity: ?0.5/);
  });

  it("the class states height in vh, a @supports block overrides it in dvh, and it clips and scrolls inside", () => {
    const rules = [...layoutCss.matchAll(/\.box--viewport-height\s*\{([^}]*)\}/g)].map((m) => m[1]);
    const heightOf = (rule: string) =>
      rule.match(/(?<![-\w])height:\s*([^;]+);/)?.[1].trim();
    expect(rules.map(heightOf)).toEqual([
      "calc(var(--sui-vh, 100) * 1vh)",
      "calc(var(--sui-vh, 100) * 1dvh)",
    ]);
    // The dvh rule sits inside a feature query, so a browser without the unit
    // never parses it and keeps the vh.
    const supportsAt = layoutCss.indexOf("@supports (height: 1dvh)");
    const dvhAt = layoutCss.indexOf("* 1dvh)");
    expect(supportsAt).toBeGreaterThan(-1);
    expect(dvhAt).toBeGreaterThan(supportsAt);
    expect(rules[0]).toMatch(/min-height:\s*0/);
    expect(rules[0]).toMatch(/overflow:\s*auto/);
  });
});
