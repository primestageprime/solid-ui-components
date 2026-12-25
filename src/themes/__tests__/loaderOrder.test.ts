// @vitest-environment jsdom
// THE THEME STAYS LAST IN <head> (owner, 2026-12-09): a theme overrides the
// default tokens by order alone, so a sheet that lands after it must not stay
// after it.
import { describe, expect, it, vi } from "vitest";
import { loadTheme } from "../loader";

const lastTwoIds = (): readonly string[] =>
  [...document.head.children].slice(-2).map((el) => el.id);
const settle = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

describe("theme loader order", () => {
  it("puts the baseline and then the theme last in <head>", () => {
    loadTheme("m3-light");
    expect(lastTwoIds()).toEqual(["sui-baseline", "sui-theme"]);
  });

  it("keeps every @import out of the theme's tag, and the web font in its own", () => {
    loadTheme("m3-light");
    loadTheme("m3-dark");
    const text = (id: string) => document.getElementById(id)?.textContent ?? "";
    expect(text("sui-theme")).toContain("--sui-accent:");
    expect(text("sui-theme")).not.toMatch(/^@import/m);
    expect(text("sui-theme-fonts")).toMatch(/^@import url\("https:/);
  });

  it("moves them back to the end when another sheet lands after them", async () => {
    loadTheme("m3-light");
    const late = document.createElement("style");
    late.textContent = ":root { --sui-bg-primary: #1a1a2e; }";
    document.head.appendChild(late);
    await settle();
    expect(lastTwoIds()).toEqual(["sui-baseline", "sui-theme"]);
    expect([...document.head.children].indexOf(late)).toBeLessThan(
      document.head.children.length - 2,
    );
  });

  it("leaves the theme tags in place when a <script> or <meta> lands after them", async () => {
    loadTheme("m3-light");
    await settle();
    const baseline = document.getElementById("sui-baseline");
    const theme = document.getElementById("sui-theme");
    const append = vi.spyOn(document.head, "appendChild");
    document.head.appendChild(document.createElement("script"));
    document.head.appendChild(document.createElement("meta"));
    await settle();
    // Two calls: the test's own. The loader re-appended nothing.
    expect(append).toHaveBeenCalledTimes(2);
    append.mockRestore();
    expect(document.getElementById("sui-baseline")).toBe(baseline);
    expect(document.getElementById("sui-theme")).toBe(theme);
    expect(lastTwoIds()).toEqual(["", ""]);
  });

  it("keeps the theme last after a theme swap", async () => {
    loadTheme("m3-light");
    loadTheme("m3-dark");
    await settle();
    expect(lastTwoIds()).toEqual(["sui-baseline", "sui-theme"]);
  });
});
