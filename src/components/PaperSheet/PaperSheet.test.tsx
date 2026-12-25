import { readFileSync } from "node:fs";
import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";
import { PaperBar, PaperSheet, PaperWhole } from "./index";

afterEach(cleanup);
const css = readFileSync("src/components/PaperSheet/PaperSheet.css", "utf8");

it("marks the sheet, the bar and the whole by names that the paper rules use", () => {
  const { container } = render(() => (
    <PaperSheet>
      <PaperBar>bar</PaperBar>
      <PaperWhole>whole</PaperWhole>
    </PaperSheet>
  ));
  for (const name of [
    "sui-paper-sheet",
    "sui-paper-sheet__bar",
    "sui-paper-sheet__whole",
  ]) {
    expect(container.querySelector(`.${name}`)).not.toBeNull();
    expect(css).toMatch(new RegExp(`\\.${name}[\\s,){]`));
  }
});

it("keeps every rule for paper out of a page with no sheet", () => {
  // A bare `@page` would change the margin of every print of every app.
  expect(css).not.toMatch(/@page\s*\{/);
});

it("keeps controls off the paper, but not the words of a table heading", () => {
  const rule = css.slice(css.indexOf(":is("), css.indexOf(":not(th *)") + 10);
  const { container } = render(() => (
    <PaperSheet>
      <button type="button">menu</button>
      <table>
        <thead>
          <tr>
            <th>
              <button type="button">Due</button>
            </th>
          </tr>
        </thead>
      </table>
    </PaperSheet>
  ));
  const hidden = [...container.querySelectorAll(rule)];
  expect(hidden.map((e) => e.textContent)).toEqual(["menu"]);
});

it("takes the width of the paper only while the window prints", () => {
  const { container } = render(() => <PaperSheet>x</PaperSheet>);
  const fitted = () => container.querySelector(".sui-paper-sheet--fitted");
  expect(fitted()).toBeNull();
  window.dispatchEvent(new Event("beforeprint"));
  expect(fitted()).not.toBeNull();
  window.dispatchEvent(new Event("afterprint"));
  expect(fitted()).toBeNull();
});
