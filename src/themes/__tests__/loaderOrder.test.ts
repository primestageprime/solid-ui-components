// @vitest-environment jsdom
// THE THEME STAYS LAST IN <head> (owner, 2026-12-09): a theme overrides the
// default tokens by order alone, so a sheet that lands after it must not stay
// after it.
import { describe, expect, it } from "vitest";
import { loadTheme } from "../loader";

const lastTwoIds = (): readonly string[] =>
  [...document.head.children].slice(-2).map((el) => el.id);
const settle = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

describe("theme loader order", () => {
  it("puts the baseline and then the theme last in <head>", () => {
    loadTheme("bronze");
    expect(lastTwoIds()).toEqual(["sui-baseline", "sui-theme"]);
  });

  it("moves them back to the end when another sheet lands after them", async () => {
    loadTheme("bronze");
    const late = document.createElement("style");
    late.textContent = ":root { --sui-bg-primary: #1a1a2e; }";
    document.head.appendChild(late);
    await settle();
    expect(lastTwoIds()).toEqual(["sui-baseline", "sui-theme"]);
    expect([...document.head.children].indexOf(late)).toBeLessThan(
      document.head.children.length - 2,
    );
  });

  it("keeps the theme last after a theme swap", async () => {
    loadTheme("bronze");
    loadTheme("bronze-dark");
    await settle();
    expect(lastTwoIds()).toEqual(["sui-baseline", "sui-theme"]);
  });
});
