import { expect, it } from "vitest";
import { cutToWidth, textWidth, wrapTo } from "./textWidth";

it("states a width that is never under the real one of the report's fonts", () => {
  // Real widths in px, read from the font files.
  expect(textWidth("$1,250,000 floor", 12)).toBeGreaterThanOrEqual(93.8);
  expect(textWidth("Low $3,358", 12, "strong")).toBeGreaterThanOrEqual(69.1);
  expect(textWidth("$3,417,591,200", 14, "figures")).toBeGreaterThanOrEqual(101.5);
  // A letter outside the table counts as the widest.
  expect(textWidth("木", 10)).toBeGreaterThanOrEqual(10);
});

it("cuts at a letter and ends in an ellipsis, only when the text is too wide", () => {
  const name = "Kitchen remodels with custom cabinets";
  expect(cutToWidth(name, 400, 12)).toBe(name);
  const cut = cutToWidth(name, 160, 12);
  expect(cut).toMatch(/^Kitchen remodels with ?[a-z]*…$/);
  expect(textWidth(cut, 12)).toBeLessThanOrEqual(160);
  expect(cutToWidth("🪵🪵🪵🪵🪵🪵", 40, 12)).toMatch(/^(🪵)+…$/u);
});

it("wraps to a second line, and never cuts inside a word", () => {
  expect(wrapTo("on 2027-11-16", 141, 151, 12)).toEqual({ text: "on 2027-11-16", wraps: false });
  const amounts = "$144,037,700 of $3,417,591,200";
  expect(wrapTo(amounts, 141, 151, 12)).toEqual({ text: amounts, wraps: true });
  const long = wrapTo("$144,037,700 of $3,417,591,200 and $144,037,700 of the rest", 141, 151, 12);
  expect(long).toEqual({ text: "$144,037,700 of $3,417,591,200 and…", wraps: true });
});
