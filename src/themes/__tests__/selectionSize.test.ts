// @vitest-environment node
/**
 * Selecting something must not change its size (STYLE_GUIDE.md § Quality
 * Checks; Adlai, 2026-12-21).
 *
 * jsdom has no layout, so this reads the stylesheets. It lists every rule for a
 * selected, active, current, checked or pressed state that sets a property
 * which changes a box: weight, text size, tracking, padding, a border's width,
 * a mark in `content`. A value that a resting rule in the same file also gives
 * that element is not a change.
 *
 * DELIBERATE holds the ones with a reason. RETIRING holds the tab looks that
 * NavTabs replaces. A new entry fails: hold the room in both states, or add it
 * to DELIBERATE with its reason. A fixed entry fails too, until it leaves.
 *
 * It cannot see a mark that a component adds in its markup, and it does not
 * say how far a box moves. The browser pass in every theme does.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join as path, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { type CssRule, parseRules, requiredClasses } from "./_cssRules";

const SRC = path(__dirname, "../..");
const STATE =
  /(--|__)([a-z-]*-)?(active|selected|current|checked|pressed)(?![\w-])|\[(aria-(current|selected|pressed|checked)|data-(active|selected|checked|pressed))|:checked/;
const SIZED =
  /^(font|font-weight|font-size|letter-spacing|padding(-[a-z-]+)?|border(-(top|right|bottom|left))?(-width)?)$/;

const sizes = (prop: string, value: string): boolean =>
  SIZED.test(prop) || (prop === "content" && !/^(""|''|none)$/.test(value));

/** The classes of the element a selector draws, with a state's own suffix off. */
const drawn = (selector: string): string[] =>
  requiredClasses(selector.split(/[\s>+~]+/).pop() ?? "").map((c) =>
    c.replace(/(--|__)([a-z-]*-)?(active|selected|current|checked|pressed)$/, ""),
  );

/** `selector { prop: value }` for each state rule that can change a box. */
const findings = (css: string): string[] => {
  const rules = parseRules(css);
  const isState = (r: CssRule) => STATE.test(r.selector);
  const resting = rules.filter((r) => !isState(r));
  const atRest = (r: CssRule, prop: string, value: string): boolean => {
    const el = new Set(drawn(r.selector));
    return resting.some(
      (o) => o.decls[prop] === value && drawn(o.selector).some((c) => el.has(c)),
    );
  };
  return rules.filter(isState).flatMap((r) =>
    Object.entries(r.decls)
      .filter(([p, v]) => sizes(p, v) && !atRest(r, p, v))
      .map(([p, v]) => `${r.selector.replace(/\s+/g, " ")} { ${p}: ${v} }`),
  );
};

const stylesheets = (): string[] =>
  (readdirSync(SRC, { recursive: true }) as string[])
    .filter((f) => f.endsWith(".css"))
    .map((f) => path(SRC, f))
    .sort();

const DELIBERATE: readonly string[] = [
  // A checkbox's tick: positioned inside a box of fixed size.
  "components/Table/Table.css: .hud-table__checkbox input:checked + .hud-table__checkbox-indicator::after { border-width: 0 2px 2px 0 }",
  "components/Table/Table.css: .hud-table__checkbox input:checked + .hud-table__checkbox-indicator::after { border: solid var(--sui-bg-deep) }",
  "components/Table/statusCells.css: .sui-value-checkbox input:checked + .sui-value-checkbox__indicator::after { border-width: 0 2px 2px 0 }",
  "components/Table/statusCells.css: .sui-value-checkbox input:checked + .sui-value-checkbox__indicator::after { border: solid var(--sui-bg-deep) }",
  // The tab has a fixed height, so its size holds. The open one rises to join its tray.
  "components/FolderTab/FolderTab.css: .sui-folder-tab--opens-up.sui-folder-tab--active { border-bottom: var(--sui-tab-border-width) solid var(--sui-folder-tab-color) }",
  // Equal by arithmetic: a 3px border and 3px less padding.
  "components/Selector/SidebarSelector.css: .sidebar-selector__card--selected { border-left: 3px solid var(--sui-accent) }",
  "components/Selector/SidebarSelector.css: .sidebar-selector__card--selected { padding-left: 11px }",
  // "active" is the big node of the flow here, not a selection.
  "components/ConfiguredViews/ConfiguredViews.css: .sui-flow-node--active .sui-flow-node__label { font-size: 16px }",
  "components/ConfiguredViews/ConfiguredViews.css: .sui-flow-node--active { border-width: 2px }",
  "components/ConfiguredViews/ConfiguredViews.css: .sui-flow-node--active { padding: 12px 14px }",
  // The grid sets the cell's size, so a bolder number moves nothing (measured in every theme).
  "components/DayOfMonthPicker/DayOfMonthPicker.css: .sui-dom-picker__cell--selected { font-weight: 600 }",
  "components/DayOfMonthPicker/DayOfMonthPicker.css: .sui-dom-picker__cell--selected:hover { font-weight: 600 }",
  "components/DayOfWeekPicker/DayOfWeekPicker.css: .sui-dow-picker__cell--selected { font-weight: 600 }",
  "components/DayOfWeekPicker/DayOfWeekPicker.css: .sui-dow-picker__cell--selected:hover { font-weight: 600 }",
  "components/MonthDayGrid/MonthDayGrid.css: .sui-month-day-grid__day--selected { font-weight: 700 }",
  "components/MonthOfYearPicker/MonthOfYearPicker.css: .sui-moy-picker__cell--selected { font-weight: 600 }",
  "components/MonthOfYearPicker/MonthOfYearPicker.css: .sui-moy-picker__cell--selected:hover { font-weight: 600 }",
];

const RETIRING: readonly string[] = [
  // NavTabs replaces UnderlineTabs and BoxedTabs, so their size change stays until they go.
  "components/Tabs/Tabs.css: .sui-tabs--vertical.sui-tabs--underline .sui-tab--active { border-right: 2px solid var(--sui-accent) }",
  "themes/_baseline.css: .sui-tabs--boxed .sui-tab--active { border: 1px solid var(--sui-accent) }",
  "themes/hud.css: .sui-tabs--boxed .sui-tab--active { border: 1px solid var(--sui-accent) }",
];

describe("selecting something must not change its size", () => {
  it("no stylesheet gains a size change on a selected state", () => {
    const found = stylesheets().flatMap((file) =>
      findings(readFileSync(file, "utf8")).map(
        (f) => `${relative(SRC, file)}: ${f}`,
      ),
    );
    expect([...new Set(found)].sort()).toEqual([...DELIBERATE, ...RETIRING].sort());
  });

  // Adlai, 2026-12-22: the switcher in an app header may move the later items.
  // "most instances of the picker should maintain the size of the largest option".
  it("a pick can change Picker's width in an app header only", () => {
    const css = readFileSync(path(SRC, "components/Picker/Picker.css"), "utf8");
    expect(
      parseRules(css)
        .map((r) => r.selector)
        .filter((s) => /data-sizer.*data-picked/.test(s)),
    ).toEqual([".app-header .sui-picker [data-sizer]:not([data-picked])"]);
  });

  it("sees a bolder selected label, and not one whose weight is the resting one", () => {
    const rest = ".t { font-weight: var(--w, 400); }";
    expect(findings(`${rest} .t[aria-selected="true"] { font-weight: 600; }`)).toHaveLength(1);
    expect(findings(`${rest} .t--active { font-weight: var(--w, 400); }`)).toEqual([]);
    expect(findings(".t--active { color: red; } .t:active { padding: 1px; }")).toEqual([]);
  });
});
