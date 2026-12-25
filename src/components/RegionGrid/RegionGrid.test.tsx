import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@solidjs/testing-library";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { installFakeSizer } from "../../test-utils";
import { EarlyRegionGrid, PanelRegionGrid, RegionGrid, arrangementAt } from "./index";

describe("arrangementAt", () => {
  it("is narrow below mediumAt, medium below wideAt, wide from wideAt", () => {
    expect(arrangementAt(899, 900, 1400)).toBe("narrow");
    expect(arrangementAt(900, 900, 1400)).toBe("medium");
    expect(arrangementAt(1399, 900, 1400)).toBe("medium");
    expect(arrangementAt(1400, 900, 1400)).toBe("wide");
  });
});

describe("RegionGrid", () => {
  it("draws the three named regions, and marks a grid with no aside", () => {
    const { container, unmount } = render(() => (
      <RegionGrid side={<p>S</p>} main={<p>M</p>} aside={<p>A</p>} />
    ));
    const regions = [...container.querySelectorAll("[data-region]")].map((e) =>
      e.getAttribute("data-region"),
    );
    expect(regions).toEqual(["side", "main", "aside"]);
    expect(
      container.querySelector("[data-region-grid]")?.getAttribute("data-aside"),
    ).toBe("some");
    unmount();
    const two = render(() => <RegionGrid side={<p>S</p>} main={<p>M</p>} />);
    expect(two.container.querySelector("[data-region='aside']")).toBeNull();
    expect(
      two.container
        .querySelector("[data-region-grid]")
        ?.getAttribute("data-aside"),
    ).toBe("none");
  });

  it("keeps the fixed split by default", () => {
    const { container } = render(() => <RegionGrid side="S" main="M" />);
    expect(
      container.querySelector("[data-region-grid]")?.getAttribute("data-split"),
    ).toBe("fixed");
  });
});

describe("EarlyRegionGrid", () => {
  let sizer: ReturnType<typeof installFakeSizer>;
  beforeEach(() => {
    sizer = installFakeSizer();
  });
  afterEach(() => sizer.restore());

  it("is wide from 1200px, with the fixed columns", async () => {
    const { container } = render(() => (
      <EarlyRegionGrid side="S" main="M" aside="A" />
    ));
    const grid = container.querySelector("[data-region-grid]") as HTMLElement;
    expect(grid.getAttribute("data-split")).toBe("fixed");
    await sizer.resize(grid, { width: 1199, height: 600 });
    expect(grid.getAttribute("data-arrangement")).toBe("medium");
    await sizer.resize(grid, { width: 1200, height: 600 });
    expect(grid.getAttribute("data-arrangement")).toBe("wide");
  });
});

describe("a narrow grid under 575px", () => {
  let sizer: ReturnType<typeof installFakeSizer>;
  beforeEach(() => {
    sizer = installFakeSizer();
  });
  afterEach(() => sizer.restore());

  const stackedAt = async (width: number, grid: HTMLElement) => {
    await sizer.resize(grid, { width, height: 600 });
    return grid.hasAttribute("data-stacked");
  };
  const gridOf = (container: HTMLElement) =>
    container.querySelector("[data-region-grid]") as HTMLElement;

  it("stacks its three regions, and is still narrow", async () => {
    const { container } = render(() => (
      <RegionGrid side="S" main="M" aside="A" />
    ));
    const grid = gridOf(container);
    expect(await stackedAt(1400, grid)).toBe(false);
    expect(await stackedAt(575, grid)).toBe(false);
    expect(await stackedAt(574, grid)).toBe(true);
    expect(grid.getAttribute("data-arrangement")).toBe("narrow");
    expect(await stackedAt(900, grid)).toBe(false);
  });

  it("changes nothing with no aside, or with shares", async () => {
    const two = render(() => <RegionGrid side="S" main="M" />);
    expect(await stackedAt(335, gridOf(two.container))).toBe(false);
    const shares = render(() => (
      <PanelRegionGrid side="S" main="M" aside="A" />
    ));
    expect(await stackedAt(335, gridOf(shares.container))).toBe(false);
  });
});

describe("PanelRegionGrid", () => {
  const sizer = installFakeSizer();
  afterEach(() => sizer.restore());

  it("shares the width, and changes arrangement at the same widths", async () => {
    const { container } = render(() => (
      <PanelRegionGrid side="S" main="M" aside="A" />
    ));
    const grid = container.querySelector("[data-region-grid]") as HTMLElement;
    expect(grid.getAttribute("data-split")).toBe("shares");
    await sizer.resize(grid, { width: 768, height: 600 });
    expect(grid.getAttribute("data-arrangement")).toBe("narrow");
    await sizer.resize(grid, { width: 1200, height: 600 });
    expect(grid.getAttribute("data-arrangement")).toBe("medium");
  });
});

describe("the tracks", () => {
  // jsdom does no layout, so read the rules themselves.
  const css = readFileSync(resolve(__dirname, "RegionGrid.css"), "utf8");
  const rule = (selector: string) => {
    const start = css.indexOf(`${selector} {`);
    expect(start).toBeGreaterThan(-1);
    return css.slice(start, css.indexOf("}", start)).replace(/\s+/g, " ");
  };

  it("puts main, side and aside in one column that scrolls, when stacked", () => {
    const stacked = rule('[data-stacked][data-arrangement="narrow"]');
    expect(stacked).toContain("columns: minmax(0, 1fr);");
    expect(stacked).toContain('"main" "side" "aside"');
    expect(stacked).toContain("overflow-y: auto");
  });

  it("is side | main | aside at 1:2:1 in one row", () => {
    const wide = rule('[data-split="shares"][data-arrangement]');
    expect(wide).toContain("minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr);");
    expect(wide).toContain('"side main aside"');
  });

  it("puts main over aside at 1.618:1, beside a full-height side, when narrow", () => {
    const narrow = rule('[data-split="shares"][data-arrangement="narrow"]');
    expect(narrow).toContain("columns: minmax(0, 1fr) minmax(0, 2fr);");
    expect(narrow).toContain("rows: minmax(0, 1.618fr) minmax(0, 1fr);");
    expect(narrow).toContain('"side main" "side aside"');
  });
});
