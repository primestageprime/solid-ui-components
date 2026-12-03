import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

// Peter, 2026-12-02: "The phone and desktop themes should be identical"
// (diddit #4725). One theme value paints "now" in both calendars.
const read = (path: string) => readFileSync(join(__dirname, "../../..", path), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

it("the hud theme's now is its accent, and the phone and desktop calendars both read it", () => {
  expect(read("src/themes/hud.css")).toMatch(/--sui-now: var\(--sui-accent\);/);
  const stack = read("src/components/CalendarDayGrid/CalendarDayStack.css");
  expect(stack.replaceAll("var(--sui-now, var(--sui-accent))", "")).not.toContain("--sui-accent");
  expect(stack).toContain("var(--sui-now");
  expect(read("src/components/CalendarDayGrid/CalendarDayGrid.css")).toMatch(/--sui-tone-accent: var\(--sui-now/);
  expect(read("src/components/Accordion/Accordion.css")).not.toMatch(/compact-calendar[^{]*\{[^}]*--sui-accordion-tone:/);
});
