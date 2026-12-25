import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import layoutCss from "./Layout.css?raw";
import { Stack, type StackProps, createStack } from "./Stack";
import { Row } from "./Row";
import { Box } from "./Box";
import {
  ProportionalStack,
  ProportionalItem,
  TightStack,
  ClusterRow,
  SpacedClusterRow,
  DelineatedSidebar,
  PageCanvas,
  ScrollPanel,
  PaddedStack,
  DividedHeaderStack,
  CellGrid,
  FullRowCell,
  StickyPaneHeader,
  FrostedStickyPaneHeader,
  WrapItemStack,
  GrowTightStack,
  WrapRow,
  LooseWrapRow,
  CardGrid,
  LooseCardGrid,
  LooseFillCardGrid,
  WrappedClusterRow,
  FixedHeightBox,
  FillPaneRailGrid,
} from "./index";
import { DEFAULT_CHART_HEIGHT } from "../ScrubChart/helpers";
import { NATURAL_GAUGE_WIDTH } from "../RateGauge/geometry";

describe("Layout primitives", () => {
  it("Stack applies gap class", () => {
    const { container } = render(() => <Stack gap="sm">a</Stack>);
    expect(container.firstElementChild!.className).toMatch(/stack--gap-sm/);
  });

  it("Row applies align/justify classes", () => {
    const { container } = render(() => (
      <Row align="center" justify="between">
        x
      </Row>
    ));
    const cls = container.firstElementChild!.className;
    expect(cls).toMatch(/row--align-center/);
    expect(cls).toMatch(/row--justify-between/);
  });

  it("Box applies grow modifier", () => {
    const { container } = render(() => <Box grow>x</Box>);
    expect(container.firstElementChild!.className).toMatch(/box--grow/);
  });
});

describe("Layout curried variants", () => {
  it("TightStack uses gap-xs", () => {
    const { container } = render(() => <TightStack>x</TightStack>);
    expect(container.firstElementChild!.className).toMatch(/stack--gap-xs/);
  });

  it("FixedHeightBox bakes the app chart height, min-height:0, and overflow:hidden", () => {
    const { container } = render(() => <FixedHeightBox>x</FixedHeightBox>);
    const style = container.firstElementChild!.getAttribute("style") ?? "";
    expect(style).toMatch(new RegExp(`height: ?${DEFAULT_CHART_HEIGHT}px`));
    expect(style).toMatch(/min-height: ?0/);
    expect(style).toMatch(/overflow: ?hidden/);
  });

  it("SpacedClusterRow uses gap-md + align-center", () => {
    const { container } = render(() => <SpacedClusterRow>x</SpacedClusterRow>);
    const cls = container.firstElementChild!.className;
    expect(cls).toMatch(/row--gap-md/);
    expect(cls).toMatch(/row--align-center/);
  });

  it("ClusterRow uses gap-sm + align-center", () => {
    const { container } = render(() => <ClusterRow>x</ClusterRow>);
    const cls = container.firstElementChild!.className;
    expect(cls).toMatch(/row--gap-sm/);
    expect(cls).toMatch(/row--align-center/);
  });

  it("WrapItemStack carries both wrap-item guards at gap-xs", () => {
    const { container } = render(() => <WrapItemStack>x</WrapItemStack>);
    const el = container.firstElementChild!;
    const style = el.getAttribute("style") ?? "";
    expect(el.className).toMatch(/stack--gap-xs/);
    // min-width:0 lets an inner `fit` table scroll instead of overflowing.
    expect(style).toMatch(/min-width: ?0/);
    // max-width:100% caps it at the row so it can't blow out the page.
    expect(style).toMatch(/max-width: ?100%/);
  });

  it("WrapItemStack does NOT grow — that is what separates it from GrowTightStack", () => {
    // flex:1 would equalise items in a wrap row, destroying the natural-width
    // packing the wrap row exists for. This is the whole reason the variant
    // exists rather than reusing GrowTightStack.
    const { container } = render(() => <WrapItemStack>x</WrapItemStack>);
    expect(container.firstElementChild!.getAttribute("style") ?? "").not.toMatch(
      /flex: ?1/,
    );
    const grow = render(() => <GrowTightStack>x</GrowTightStack>);
    expect(grow.container.firstElementChild!.getAttribute("style") ?? "").toMatch(
      /flex: ?1/,
    );
  });

  it("LooseWrapRow is WrapRow at the sm step — gap is the ONLY difference", () => {
    const loose = render(() => <LooseWrapRow>x</LooseWrapRow>);
    const tight = render(() => <WrapRow>x</WrapRow>);
    const lc = loose.container.firstElementChild!.className;
    const tc = tight.container.firstElementChild!.className;
    expect(lc).toMatch(/row--gap-sm/);
    expect(tc).toMatch(/row--gap-xs/);
    // Same wrap, and everything else about the two must agree.
    expect(lc).toMatch(/row--wrap/);
    expect(lc.replace(/row--gap-sm/, "GAP")).toBe(tc.replace(/row--gap-xs/, "GAP"));
  });

  it("LooseWrapRow sets NO align — tiles on a line stretch to equal height", () => {
    // The load-bearing detail: an explicit align would change the look beyond
    // the gap. WrappedClusterRow is the sm wrap row that DOES centre, and is
    // exactly what this variant exists to avoid.
    const { container } = render(() => <LooseWrapRow>x</LooseWrapRow>);
    expect(container.firstElementChild!.className).not.toMatch(/row--align-/);
    const centred = render(() => <WrappedClusterRow>x</WrappedClusterRow>);
    expect(centred.container.firstElementChild!.className).toMatch(
      /row--align-center/,
    );
  });

  it("LooseCardGrid is CardGrid at the sm step — same tracks, looser gutter", () => {
    const loose = render(() => <LooseCardGrid>x</LooseCardGrid>);
    const base = render(() => <CardGrid>x</CardGrid>);
    expect(loose.container.firstElementChild!.className).toMatch(/grid--gap-sm/);
    expect(base.container.firstElementChild!.className).toMatch(/grid--gap-xs/);
    // Track sizing must be untouched — only the gutter differs.
    const tracks = (el: Element) =>
      (el.getAttribute("style") ?? "").match(/repeat\(auto-fit[^;]*/)?.[0];
    expect(tracks(loose.container.firstElementChild!)).toBe(
      tracks(base.container.firstElementChild!),
    );
  });

  it("LooseFillCardGrid keeps empty tracks (auto-fill), so a lone card stays one column wide", () => {
    const fill = render(() => <LooseFillCardGrid>x</LooseFillCardGrid>);
    const el = fill.container.firstElementChild!;
    expect(el.className).toMatch(/grid--gap-sm/);
    expect(el.getAttribute("style") ?? "").toMatch(/repeat\(auto-fill, minmax\(280px, 1fr\)\)/);
  });

  it("DelineatedSidebar produces a stack with min-width 400", () => {
    const { container } = render(() => (
      <DelineatedSidebar>x</DelineatedSidebar>
    ));
    const style = container.firstElementChild!.getAttribute("style") ?? "";
    expect(style).toMatch(/min-width: ?400px/);
  });

  it("PageCanvas fills 100% with no padding", () => {
    const { container } = render(() => <PageCanvas>x</PageCanvas>);
    const style = container.firstElementChild!.getAttribute("style") ?? "";
    expect(style).toMatch(/width: ?100%/);
    expect(style).toMatch(/height: ?100%/);
  });

  it("ScrollPanel sets overflow auto + max-height", () => {
    const { container } = render(() => <ScrollPanel>x</ScrollPanel>);
    const style = container.firstElementChild!.getAttribute("style") ?? "";
    expect(style).toMatch(/overflow: ?auto/);
    expect(style).toMatch(/max-height/);
  });

  it("CellGrid packs 100px-or-wider cells, filling the row", () => {
    const el = render(() => <CellGrid>x</CellGrid>).container.firstElementChild as HTMLElement;
    expect(el.getAttribute("style") ?? el.className).toMatch(/minmax\(100px, 1fr\)|auto-fill/);
  });

  it("CellGrid flows dense, so a full row opens under the row it follows", () => {
    const el = render(() => <CellGrid>x</CellGrid>).container.firstElementChild as HTMLElement;
    expect(el.style.gridAutoFlow).toBe("row dense");
  });

  it("FullRowCell spans every column of its grid", () => {
    const el = render(() => <FullRowCell>x</FullRowCell>).container.firstElementChild as HTMLElement;
    expect(el.style.gridColumn).toBe("1 / -1");
  });

  it("DividedHeaderStack pads 12px and draws a line under itself", () => {
    const { container } = render(() => <DividedHeaderStack>x</DividedHeaderStack>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.padding).toBe("12px");
    expect(el.style.borderBottom).toContain("1px solid");
  });

  it("StickyPaneHeader sticks over the pane padding; the frosted one blurs on the frame colour", () => {
    const solid = render(() => <StickyPaneHeader>x</StickyPaneHeader>).container.firstElementChild as HTMLElement;
    expect(solid.style.position).toBe("sticky");
    expect(solid.style.top).toContain("--sui-dense-panel-pad");
    expect(solid.style.background).toContain("--sui-bg-primary");
    const frosted = render(() => <FrostedStickyPaneHeader>x</FrostedStickyPaneHeader>).container.firstElementChild as HTMLElement;
    expect(frosted.style.background).toContain("--sui-bg-secondary");
    expect(frosted.getAttribute("style")).toContain("blur(8px)");
  });

  it("PaddedStack applies gap-sm and inline padding", () => {
    const { container } = render(() => <PaddedStack>x</PaddedStack>);
    const el = container.firstElementChild!;
    expect(el.className).toMatch(/stack--gap-sm/);
    const style = el.getAttribute("style") ?? "";
    expect(style).toMatch(/padding/);
  });

  // FillPaneRailGrid — the TRACK LIST is the component, so it is asserted
  // literally rather than matched loosely. Three separate claims, because each
  // one fails differently and silently:
  //   • the rail track is the gauge's own NATURAL_GAUGE_WIDTH, not a number
  //     somebody typed here — a copy would rot the moment the gauge's geometry
  //     moved, which is the whole reason it is imported;
  //   • the pane track is `minmax(0, 1fr)` and NOT a bare `1fr`, which is
  //     `minmax(auto, 1fr)` and would let a self-measuring pane push the rail
  //     off its stated width;
  //   • `grid-template-rows: minmax(0, 1fr)` is what suppresses the row's
  //     content-based minimum — drop it and the band overflows its half again.
  it("FillPaneRailGrid states the rail track at RateGauge's natural width", () => {
    const { container } = render(() => (
      <FillPaneRailGrid>
        <div>pane</div>
        <div>rail</div>
      </FillPaneRailGrid>
    ));
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toBe("grid grid--gap-sm sui-pane-rail");
    expect(el.style.gridTemplateColumns).toBe(
      `minmax(0, 1fr) ${NATURAL_GAUGE_WIDTH}px`,
    );
    expect(el.style.gridTemplateRows).toBe("minmax(0, 1fr)");
    expect(el.style.flex).toBe("1 1 0%");
    expect(el.style.minHeight).toBe("0px");
    expect(el.textContent).toBe("panerail");
  });

  it("FillPaneRailGrid's rail is a STATED width, not a percentage", () => {
    const { container } = render(() => <FillPaneRailGrid>x</FillPaneRailGrid>);
    const tracks = (container.firstElementChild as HTMLElement).style
      .gridTemplateColumns;
    expect(tracks).not.toMatch(/%/);
    expect(tracks).toMatch(/\d+px$/);
  });
});

describe("ProportionalStack / ProportionalItem", () => {
  it("ProportionalStack applies direction + gap class", () => {
    const { container } = render(() => (
      <ProportionalStack direction="column" gap="sm">
        <ProportionalItem weight={1}>a</ProportionalItem>
      </ProportionalStack>
    ));
    const root = container.firstElementChild!;
    expect(root.className).toMatch(/proportional-stack--column/);
    expect(root.className).toMatch(/proportional-stack--gap-sm/);
  });

  it("ProportionalItem with weight=0 is fixed-content", () => {
    const { container } = render(() => (
      <ProportionalStack>
        <ProportionalItem weight={0}>head</ProportionalItem>
      </ProportionalStack>
    ));
    const item = container.querySelector(".proportional-item") as HTMLElement;
    expect(item.style.flex).toBe("0 0 auto");
  });

  it("ProportionalItem with weight=N grows by N", () => {
    const { container } = render(() => (
      <ProportionalStack>
        <ProportionalItem weight={3}>body</ProportionalItem>
      </ProportionalStack>
    ));
    const item = container.querySelector(".proportional-item") as HTMLElement;
    expect(item.style.flex).toBe("3 1 0px");
  });
});

// Stack/Row build their gap class by string template, so a step with no CSS
// rule renders as no gap at all rather than erroring — see
// `internal/dom/assertModifierClass.ts`. Asserting the class name alone would
// pass for a step that does not exist, so assert against the stylesheet.
describe("Stack/Row gap scale", () => {
  const STEPS: ReadonlyArray<readonly [NonNullable<StackProps["gap"]>, string]> =
    [
      ["xs", "4px"],
      ["sm", "8px"],
      ["md", "12px"],
      ["lg", "16px"],
    ];

  for (const [step, px] of STEPS) {
    it(`.stack--gap-${step} and .row--gap-${step} are defined at ${px}`, () => {
      expect(layoutCss).toMatch(
        new RegExp(`\\.stack--gap-${step}\\s*\\{\\s*gap:\\s*${px};`),
      );
      expect(layoutCss).toMatch(
        new RegExp(`\\.row--gap-${step}\\s*\\{\\s*gap:\\s*${px};`),
      );
    });

    it(`Stack and Row emit the ${step} gap class`, () => {
      const stack = render(() => <Stack gap={step}>a</Stack>);
      const row = render(() => <Row gap={step}>a</Row>);
      expect(stack.container.firstElementChild!.className).toMatch(
        new RegExp(`stack--gap-${step}`),
      );
      expect(row.container.firstElementChild!.className).toMatch(
        new RegExp(`row--gap-${step}`),
      );
    });
  }
});

describe("Stack sizeMotion", () => {
  it("adds the size-motion class only when asked", () => {
    const Moving = createStack({ sizeMotion: true });
    const { container } = render(() => (
      <>
        <Moving data-testid="m" />
        <Stack data-testid="s" />
      </>
    ));
    expect(container.querySelector('[data-testid="m"]')!.className).toBe(
      "stack stack--size-motion",
    );
    expect(container.querySelector('[data-testid="s"]')!.className).toBe("stack");
  });
});
