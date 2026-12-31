// Layout variants â every curried arrangement, rendered with placeholder
// children so the ARRANGEMENT is the only thing on screen.
//
// The library's rule is that a call site never writes flex/grid/gap CSS: it
// names the arrangement it wants. That only works if the names are legible, and
// a name is legible once you have seen what it does. This gallery is that
// reference â one frame per variant, each holding the same neutral children.
import { type Component, type JSX, For, createSignal } from "solid-js";
import { Dynamic } from "solid-js/web";
import {
  // rows
  StretchRow,
  TopSpreadRow,
  BaselineClusterRow,
  BaselineWrapRow,
  LooseWrapRow,
  IconClusterRow,
  SpacedClusterRow,
  EndSpacedClusterRow,
  DialogFixRow,
  GrowClusterRow,
  GrowCenterRow,
  GrowWrapRow,
  NoShrinkClusterRow,
  TightNoShrinkClusterRow,
  ChipCluster,
  PaneRow,
  ChartTitleRow,
  FloorStretchRow,
  GrowStretchRow,
  ShrinkCardRow,
  // columns
  FillCenteredColumn,
  CenteredColumn,
  SmallTightStack,
  SpacedStack,
  DialogFootStack,
  DialogReasonBox,
  DialogNoteBox,
  ConversationStack,
  PaddedStack,
  DividedHeaderStack,
  StickyPaneHeader,
  FrostedStickyPaneHeader,
  GrowColumn,
  GrowStack,
  WrapItemStack,
  NoShrinkColumn,
  ClipColumn,
  ClipFillColumn,
  ViewportColumn,
  FillWrapRow,
  GrowCenterColumn,
  MajorPaneBox,
  ClipFillColumnFlush,
  InsetScrollFillColumn,
  PlainBox,
  YieldingBox,
  ScrollFillColumn,
  // boxes
  AnchorBox,
  AnchorFillBox,
  TopRightOverlayBox,
  ClipBox,
  ClipFillBox,
  FixedHeightBox,
  StatedHeightBox,
  ViewportHeightBox,
  ScrollBox,
  ScrollXBox,
  ScrollYBox,
  FillScrollYBox,
  ScrollFillBox,
  ScrollPanel,
  NoShrinkScrollBox,
  FillMinHeightBox,
  // grids
  CardGrid,
  LooseCardGrid,
  LooseFillCardGrid,
  WideCardGrid,
  TwoUpGrid,
  ChipGrid,
  CellGrid,
  FullRowCell,
  LabelValueGrid,
  FillPaneRailGrid,
  // app chrome
  CompactAppHeader,
  InlineAppHeader,
  AppNavLink,
} from "../../src/components/Layout";
import {
  FitPlaceholder,
  FillPlaceholder,
  BlockPlaceholder,
  SmallPlaceholder,
  MediumPlaceholder,
  LargePlaceholder,
  Placeholder,
} from "../../src/components/Placeholder";
import {
  ContentStack,
  ClusterRow,
  FlexRow,
  MatchedWidthItem,
  ProportionalStack,
} from "../../src/components/Layout";
import {
  SubsectionTitle,
  TextSublabel,
  TextBody,
} from "../../src/components/Text";
import { SecondaryButton } from "../../src/components/Button";
import { EllipsisText } from "../../src/components/DataDisplay";
import "./layout-variants.css";

type Slot = Component<{ children?: JSX.Element; class?: string }>;

interface VariantSpec {
  name: string;
  /** What the arrangement is FOR â the sentence that makes the name usable. */
  note: string;
  Variant: Slot;
  /** Children shape. Defaults to three fit-width chips. */
  kind?: "chips" | "cells" | "blocks" | "tall" | "wide" | "pairs" | "paneRail" | "anchored";
  /** Demo inside a definite-height frame â only the clip/scroll families need
   *  one, and a plain stack looks broken in it. */
  bounded?: boolean;
}

const ROWS: VariantSpec[] = [
  {
    name: "ChartTitleRow",
    note: "a chart card's title bar: title left, actions right, always 30px tall; stamps data-chart-title-row",
    Variant: ChartTitleRow,
  },
  {
    name: "FloorStretchRow",
    note: "a full-height stretch row that never goes below its content (min-height:min-content): a pair of filling dials with a line under it",
    Variant: FloorStretchRow,
    kind: "tall",
    bounded: true,
  },
  {
    name: "GrowStretchRow",
    note: "a stretch row that GROWS into what its column leaves (flex:1 1 0): the dial row under a header in a fill chain",
    Variant: GrowStretchRow,
    kind: "tall",
    bounded: true,
  },
  {
    name: "ShrinkCardRow",
    note: "full-height row of ShrinkFixedCards: the cards share its width down to 200px, then it scrolls sideways",
    Variant: ShrinkCardRow,
    kind: "blocks",
    bounded: true,
  },
  {
    name: "StretchRow",
    note: "children stretch to equal height â a swimlane of cards",
    Variant: StretchRow,
    kind: "blocks",
  },
  {
    name: "TopSpreadRow",
    note: "title left, badge right, both pinned to the FIRST text line",
    Variant: TopSpreadRow,
  },
  {
    name: "BaselineClusterRow",
    note: "a cluster sharing one text baseline â value + units",
    Variant: BaselineClusterRow,
  },
  {
    name: "BaselineWrapRow",
    note: "the same, allowed to wrap on narrow widths",
    Variant: BaselineWrapRow,
  },
  {
    name: "LooseWrapRow",
    note: "WrapRow at the sm (8px) step â align left UNSET so tiles sharing a line stretch to equal height",
    Variant: LooseWrapRow,
  },
  {
    name: "EndSpacedClusterRow",
    note: "the main buttons of a dialog, at the right, 12px apart",
    Variant: EndSpacedClusterRow,
  },
  {
    name: "DialogFixRow",
    note: "the buttons that end a wait, 16px clear of the main buttons",
    Variant: DialogFixRow,
  },
  {
    name: "SpacedClusterRow",
    note: "a centred cluster at the md (12px) gap: between ClusterRow (sm) and LooseClusterRow (lg)",
    Variant: SpacedClusterRow,
  },
  {
    name: "IconClusterRow",
    note: "icon-only buttons spaced ~one glyph apart",
    Variant: IconClusterRow,
  },
  {
    name: "GrowClusterRow",
    note: "a cluster that itself grows inside a toolbar row",
    Variant: GrowClusterRow,
  },
  {
    name: "GrowCenterRow",
    note: "grows and centres its content â a meta cell",
    Variant: GrowCenterRow,
  },
  {
    name: "GrowWrapRow",
    note: "grows, wraps â assignee chips that overflow to a second line",
    Variant: GrowWrapRow,
  },
  {
    name: "NoShrinkClusterRow",
    note: "holds its intrinsic size beside a shrinking sibling",
    Variant: NoShrinkClusterRow,
  },
  {
    name: "TightNoShrinkClusterRow",
    note: "the same at an xs gap â a dense meta cell",
    Variant: TightNoShrinkClusterRow,
  },
  {
    name: "ChipCluster",
    note: "a wrapping chip group that refuses to shrink",
    Variant: ChipCluster,
  },
  {
    name: "PaneRow",
    note: "the top-level split: a sidebar beside a filling pane",
    Variant: PaneRow,
    kind: "blocks",
  },
];

const COLUMNS: VariantSpec[] = [
  {
    name: "FillCenteredColumn",
    note: "a tight centred column that takes its parent's whole height: one entity's dials when GroupedMutationSliders fills",
    Variant: FillCenteredColumn,
    kind: "tall",
    bounded: true,
  },
  {
    name: "CenteredColumn",
    note: "children centred on the cross axis â a stat cell",
    Variant: CenteredColumn,
  },
  {
    name: "SmallTightStack",
    note: "dense start-aligned column for indicator rows",
    Variant: SmallTightStack,
  },
  {
    name: "DialogNoteBox",
    note: "two lines of small text held open for a note that follows the answer",
    Variant: DialogNoteBox,
  },
  {
    name: "DialogReasonBox",
    note: "two lines of small text held open above a dialog's buttons",
    Variant: DialogReasonBox,
  },
  {
    name: "DialogFootStack",
    note: "a dialog's foot that says something above its buttons",
    Variant: DialogFootStack,
  },
  {
    name: "SpacedStack",
    note: "a plain column at the md (12px) gap step, one rung up from NarrowStack",
    Variant: SpacedStack,
  },
  {
    name: "ConversationStack",
    note: "capped reading width for a message tree",
    Variant: ConversationStack,
  },
  {
    name: "PaddedStack",
    note: "a stack with its own inset",
    Variant: PaddedStack,
  },
  {
    name: "DividedHeaderStack",
    note: "a side pane's header: 12px inset and a faint line under it",
    Variant: DividedHeaderStack,
  },
  {
    name: "StickyPaneHeader",
    note: "sticks to the top of a centre pane over its padding (solid)",
    Variant: StickyPaneHeader,
  },
  {
    name: "FrostedStickyPaneHeader",
    note: "the same in the frame colour with a blur, for a transparent layout",
    Variant: FrostedStickyPaneHeader,
  },
  {
    name: "GrowColumn",
    note: "takes its share of a row and may shrink past its content",
    Variant: GrowColumn,
  },
  {
    name: "GrowStack",
    note: "the same with an sm gap between sections",
    Variant: GrowStack,
  },
  {
    name: "NoShrinkColumn",
    note: "fixed data column beside a GrowColumn that absorbs the slack",
    Variant: NoShrinkColumn,
  },
  {
    name: "WrapItemStack",
    note: "one item in a WrapRow at its NATURAL width â shrinks so an inner fit table scrolls, capped at the row; deliberately not flex:1, which would equalise wrap items",
    Variant: WrapItemStack,
  },
  {
    name: "ClipColumn",
    note: "clips whatever overflows rather than scrolling",
    Variant: ClipColumn,
    kind: "tall",
    bounded: true,
  },
  {
    name: "ClipFillColumn",
    note: "fills the height it is given, clips the rest",
    Variant: ClipFillColumn,
    kind: "tall",
    bounded: true,
  },
  {
    name: "ClipFillColumnFlush",
    note: "the same with no gap between children",
    Variant: ClipFillColumnFlush,
    kind: "tall",
    bounded: true,
  },
  {
    name: "ScrollFillColumn",
    note: "fills its height and scrolls its own overflow",
    Variant: ScrollFillColumn,
    kind: "tall",
    bounded: true,
  },
  {
    name: "InsetScrollFillColumn",
    note: "ScrollFillColumn with 8px of room inside its edges",
    Variant: InsetScrollFillColumn,
    kind: "tall",
    bounded: true,
  },
  {
    name: "ViewportColumn",
    note: "fills a parent of DEFINITE height (height:100%) â the bridge from a CSS-sized block frame into Layout; FillColumn's flex:1 does nothing in a block parent",
    Variant: ViewportColumn,
    kind: "tall",
    bounded: true,
  },
];

const BOXES: VariantSpec[] = [
  {
    name: "PlainBox",
    note: "no look of its own: it holds a data mark, a ref or a pointer handler",
    Variant: PlainBox,
    kind: "blocks",
  },
  {
    name: "FillMinHeightBox",
    note: "fills its parent and never goes below 160px: a definite height for a self-measuring chart",
    Variant: FillMinHeightBox,
    kind: "tall",
    bounded: true,
  },
  {
    name: "AnchorBox",
    note: "the CONTAINING BLOCK for an absolutely-positioned affordance (position:relative), no size of its own â the corner chip below is a TopRightOverlayBox",
    Variant: AnchorBox,
    kind: "anchored",
  },
  {
    name: "AnchorFillBox",
    note: "AnchorBox that FILLS a parent of definite height (height:100%; min-height:0) â a chartHeight=\"fill\" chart under a corner control measures the cell rather than 0px",
    Variant: AnchorFillBox,
    kind: "anchored",
    bounded: true,
  },
  {
    name: "GrowCenterColumn",
    note: "fills the height its parent column has left and CENTRES its child â the sibling of GrowFillBox for an instrument that keeps its own aspect and would otherwise pin to the top",
    Variant: GrowCenterColumn,
    kind: "tall",
    bounded: true,
  },
  {
    name: "FillWrapRow",
    note: "a wrapping row that fills its parent COLUMN's height and stretches its cells â a flex row in a flex column otherwise sits at content height and leaves the rest empty",
    Variant: FillWrapRow,
    kind: "tall",
    bounded: true,
  },
  {
    name: "MajorPaneBox",
    note: "60% of its row beside a companion filling the other 40% â DEFINITE, because a max-content box whose child measures itself to decide its content oscillates",
    Variant: MajorPaneBox,
  },
  {
    name: "ClipBox",
    note: "a plain box that clips overflow",
    Variant: ClipBox,
    kind: "tall",
    bounded: true,
  },
  {
    name: "ClipFillBox",
    note: "grows into its parent and clips",
    Variant: ClipFillBox,
    kind: "tall",
    bounded: true,
  },
  {
    name: "FixedHeightBox",
    note: "height STATED at the app chart height (200px), not left to a parent fill/flex context â a card that must match a sibling chart's height exactly",
    Variant: FixedHeightBox,
    kind: "tall",
    bounded: true,
  },
  {
    name: "StatedHeightBox",
    note: "height STATED by the caller as a prop (here 100px) â a scroll region whose height is a page-level number FixedHeightBox cannot know; content scrolls inside",
    Variant: (p) => <StatedHeightBox height={100} {...p} />,
    kind: "tall",
  },
  {
    name: "ViewportHeightBox",
    note: "a SHARE of the viewport (here 20%, vh with a dvh override so a phone's collapsing chrome leaves no gap); content scrolls inside",
    Variant: (p) => <ViewportHeightBox fraction={0.2} {...p} />,
    kind: "tall",
  },
  {
    name: "ScrollBox",
    note: "scrolls both axes",
    Variant: ScrollBox,
    kind: "tall",
    bounded: true,
  },
  {
    name: "ScrollYBox",
    note: "scrolls vertically only",
    Variant: ScrollYBox,
    kind: "tall",
    bounded: true,
  },
  {
    name: "ScrollXBox",
    note: "scrolls horizontally only â a wide table or timeline",
    Variant: ScrollXBox,
    kind: "wide",
    bounded: true,
  },
  {
    name: "FillScrollYBox",
    note: "as tall as its parent, then scrolls vertically",
    Variant: FillScrollYBox,
    kind: "tall",
    bounded: true,
  },
  {
    name: "ScrollFillBox",
    note: "fills its share of a flex parent, then scrolls",
    Variant: ScrollFillBox,
    kind: "tall",
    bounded: true,
  },
  {
    name: "ScrollPanel",
    note: "a bordered panel capped at 320px that scrolls inside",
    Variant: ScrollPanel,
    kind: "tall",
    bounded: true,
  },
  {
    name: "NoShrinkScrollBox",
    note: "keeps its size in a flex parent and scrolls itself",
    Variant: NoShrinkScrollBox,
    kind: "tall",
    bounded: true,
  },
];

const GRIDS: VariantSpec[] = [
  {
    name: "CardGrid",
    note: "dashboard tiles â¥280px, as many columns as fit",
    Variant: CardGrid,
    kind: "blocks",
  },
  {
    name: "LooseCardGrid",
    note: "the same at the sm (8px) gutter â for a KPI strip needing more air",
    Variant: LooseCardGrid,
    kind: "blocks",
  },
  {
    name: "LooseFillCardGrid",
    note: "the same with auto-fill tracks: one or two cards keep a single column's width",
    Variant: LooseFillCardGrid,
    kind: "blocks",
  },
  {
    name: "WideCardGrid",
    note: "the same for wide cards (â¥420px)",
    Variant: WideCardGrid,
    kind: "wide",
  },
  {
    name: "TwoUpGrid",
    note: "large tiles (≥560px) — two charts side by side on a wide panel, stacked on a narrow one",
    Variant: TwoUpGrid,
    kind: "wide",
  },
  {
    name: "ChipGrid",
    note: "many small equal cells (â¥150px) â a filter bar",
    Variant: ChipGrid,
    kind: "chips",
  },
  {
    name: "CellGrid",
    note: "small equal cells (100px or wider), three across on a phone; the FullRowCell after cell two opens under its row, and cell three still fills that row",
    Variant: CellGrid,
    kind: "cells",
  },
  {
    name: "LabelValueGrid",
    note: "a label column sized to its content beside a value column",
    Variant: LabelValueGrid,
    kind: "pairs",
  },
  {
    name: "FillPaneRailGrid",
    note: "a fluid pane beside a rail held to a STATED width (RateGauge's own natural 292px) â resize the window and the rail does not move; minmax(0,â¦) on both axes is what lets the cells shrink instead of overflowing, and a grid cannot wrap the rail underneath",
    Variant: FillPaneRailGrid,
    kind: "paneRail",
    bounded: true,
  },
];

const CHILDREN: Record<NonNullable<VariantSpec["kind"]>, () => JSX.Element> = {
  chips: () => (
    <>
      <FitPlaceholder label="one" />
      <FitPlaceholder label="two" />
      <FitPlaceholder label="three" />
    </>
  ),
  // The FullRowCell is the THIRD child on purpose: dense flow puts cell three
  // back in the first row, so the opened detail sits under the whole row.
  cells: () => (
    <>
      <FitPlaceholder label="one" />
      <FitPlaceholder label="two" />
      <FullRowCell>
        <FillPlaceholder label="FullRowCell: the detail cell two opens" />
      </FullRowCell>
      <FitPlaceholder label="three" />
      <FitPlaceholder label="four" />
    </>
  ),
  blocks: () => (
    <>
      <SmallPlaceholder label="tile" />
      <MediumPlaceholder label="taller tile" />
      <SmallPlaceholder label="tile" />
    </>
  ),
  tall: () => <BlockPlaceholder label="content taller than the frame" />,
  wide: () => (
    <div class="layout-demo-wide-content">
      <LargePlaceholder label="content wider than the frame" />
    </div>
  ),
  // EXACTLY TWO children, because the frame has exactly two tracks. A third
  // would land in an implicit row and demonstrate the opposite of the point.
  paneRail: () => (
    <>
      <FillPlaceholder label="pane â whatever is left over" />
      <FillPlaceholder label="rail â a stated width, at every viewport" />
    </>
  ),
  // The overlay is the second child ON PURPOSE: it must be inside the anchor
  // to take its box from it, and the placeholder under it is what it floats
  // over.
  anchored: () => (
    <>
      <FillPlaceholder label="anchor â the overlay's containing block" />
      <TopRightOverlayBox>
        <FitPlaceholder label="top-right" />
      </TopRightOverlayBox>
    </>
  ),
  pairs: () => (
    <>
      <FitPlaceholder label="Vessel" />
      <FillPlaceholder label="MSC Bellissima" />
      <FitPlaceholder label="Asset" />
      <FillPlaceholder label="xbox3-2" />
    </>
  ),
};

const frameClass = (spec: VariantSpec): string =>
  spec.bounded
    ? "layout-demo-frame layout-demo-frame--tall"
    : "layout-demo-frame";

const VariantFrame: Component<{ spec: VariantSpec }> = (props) => (
  <ContentStack>
    <TextBody>{props.spec.name}</TextBody>
    <TextSublabel>{props.spec.note}</TextSublabel>
    <div class={frameClass(props.spec)}>
      <Dynamic component={props.spec.Variant}>
        {CHILDREN[props.spec.kind ?? "chips"]()}
      </Dynamic>
    </div>
  </ContentStack>
);

const Group: Component<{ title: string; specs: VariantSpec[] }> = (props) => (
  <ContentStack>
    <SubsectionTitle>{props.title}</SubsectionTitle>
    <For each={props.specs}>{(spec) => <VariantFrame spec={spec} />}</For>
  </ContentStack>
);

const AppNavLinks: Component = () => {
  const [page, setPage] = createSignal("Vessel Calls");
  return (
    <ClusterRow>
      <For each={["Vessel Calls", "Reports", "Tools"]}>
        {(name) => (
          <AppNavLink active={page() === name} onClick={() => setPage(name)}>
            {name}
          </AppNavLink>
        )}
      </For>
    </ClusterRow>
  );
};

export const LayoutVariantsShowcase: Component = () => (
  <div class="component-section component-section--full">
    <h2>Layout Variants â Primitive (Depth 0)</h2>
    <p class="text-meta">
      Every curried arrangement, holding neutral placeholder children so the
      only thing on screen is the arrangement itself. A call site never writes
      flex/grid/gap CSS â it names one of these. Frames are sized by the
      gallery, not by the variants.
    </p>

    <Group title="Rows" specs={ROWS} />
    <Group title="Columns" specs={COLUMNS} />
    <Group title="Boxes â clipping and scrolling" specs={BOXES} />
    <Group title="Grids" specs={GRIDS} />

    <ContentStack>
      <SubsectionTitle>MatchedWidthItem</SubsectionTitle>
      <TextSublabel>
        A ProportionalItem at a measured px width, capped at its parent with
        max-width 100%. The width is data; undefined leaves it natural.
      </TextSublabel>
      <div class="layout-demo-frame">
        <ProportionalStack>
          <MatchedWidthItem width={240}>
            <Placeholder label="width={240}" />
          </MatchedWidthItem>
          <MatchedWidthItem width={undefined}>
            <Placeholder label="width={undefined}" />
          </MatchedWidthItem>
        </ProportionalStack>
      </div>
    </ContentStack>

    <ContentStack>
      <SubsectionTitle>YieldingBox</SubsectionTitle>
      <TextSublabel>
        An item of a row, as wide as its content while there is room. When the
        row is short it gives way, down to 96px, and its title cuts itself short.
      </TextSublabel>
      <div class="layout-demo-frame">
        <FlexRow>
          <YieldingBox>
            <EllipsisText tooltip="A scenario with a name that is much longer than the bar it stands in, beside a control that keeps its width" />
          </YieldingBox>
          <SecondaryButton>Keeps its width</SecondaryButton>
        </FlexRow>
      </div>
    </ContentStack>

    <ContentStack>
      <SubsectionTitle>App chrome</SubsectionTitle>
      <TextSublabel>
        CompactAppHeader is the dense page-top bar; InlineAppHeader is the same
        header rendered inside the main pane rather than above it. AppNavLink is
        its nav item, with an active state.
      </TextSublabel>
      <div class="layout-demo-frame">
        <CompactAppHeader>
          <AppNavLinks />
        </CompactAppHeader>
      </div>
      <div class="layout-demo-frame">
        <InlineAppHeader>
          <Placeholder label="inline header content" fit />
        </InlineAppHeader>
      </div>
    </ContentStack>
  </div>
);
