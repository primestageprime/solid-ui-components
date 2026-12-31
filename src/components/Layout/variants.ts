// ============================================
// Layout Curried Variants — Depth 1 (zero CSS)
// Pre-configured Stack, Row, Box via factories.
//
// Exports carry explicit `Component<…DataProps>` annotations to keep
// `vite-plugin-dts` from inlining solid-js type paths through pnpm's
// github-dep build store (TS2742 "inferred type cannot be named without
// a reference to …"). Without the annotation the generated `.d.ts` can
// end up with references to pnpm's ephemeral temp paths, which then
// strip the declarations entirely and surface as TS2305 downstream.
// ============================================
import { createStack } from "./Stack";
import { corner } from "../../internal/style/corner";
import { createRow } from "./Row";
import { createBox } from "./Box";
import { createGrid } from "./Grid";
import { createAppHeader } from "./AppShell";
import type { AppHeaderDataProps } from "./AppShell";
import type { StackDataProps } from "./Stack";
import type { RowDataProps } from "./Row";
import type { BoxDataProps } from "./Box";
import type { GridDataProps } from "./Grid";
import type { Component } from "solid-js";
// Data import (not a component import) — see FixedHeightBox docstring.
import { DEFAULT_CHART_HEIGHT } from "../ScrubChart/helpers";
// Same disposition, other axis — see FillPaneRailGrid.
import { NATURAL_GAUGE_WIDTH } from "../RateGauge/geometry";
// Same disposition — see FixedDialColumn.
// Same disposition — the dial card's stated rows (the strip variants below).
import {
  HEAD_ACTION_GAP,
  HEAD_ONES_CENTER,
  STRIP_BUTTON_ROW,
  STRIP_COUNT_ABOVE,
  STRIP_COUNT_BELOW,
  STRIP_COUNT_ROW,
  STRIP_NAME_TOP,
  STRIP_READOUT_ROW,
  STRIP_DIAL_BOTTOM,
  STRIP_MARK_ROOM,
  STRIP_CARD_BORDER,
  FOLDER_TAB_HEIGHT,
  FOLDER_TAB_RADIUS,
  FOLDER_TAB_WIDTH,
  STRIP_TOTAL_ROW,
  stripDialTop,
  stripNameRowHeight,
} from "../MutationSliders/stripRows";
import {
  DIAL_COLUMN_WIDTH as DIAL_VIEW_WIDTH,
  VIEW_WIDTH as VIEW_WIDTH_FOR_EMPTY,
} from "../MarkedSlider/geometry";

// Plain flex column, no baked gap — a bare vertical stack whose children space
// themselves (own margins) or sit flush. For a wrapper that just needs a flex
// column context (e.g. a caption above a scroll region) without imposing a gap.
export const Column: Component<StackDataProps> = createStack({});

// Stack variants — named by gap
export const TightStack: Component<StackDataProps> = createStack({ gap: "xs" });
export const NarrowStack: Component<StackDataProps> = createStack({
  gap: "sm",
});
// SpacedStack — a plain vertical column at the `md` (12px) gap step, the
// sibling of TightStack (xs) / NarrowStack (sm) one rung up the scale. For
// content that wants more air than NarrowStack without reaching for a
// padded/region variant (e.g. a card body's own field stack).
export const SpacedStack: Component<StackDataProps> = createStack({
  gap: "md",
});

// Conversation root — capped reading width and conversation-typography for a
// multi-participant chat tree. Width math: bubble max = 80ch, body width = 80%
// of container; for `self` bubbles to overlap `other` bubbles, container needs
// >= 80ch / 0.8 = 100ch. Cap at ~110ch — full-width bubbles + ~20% breathing
// room without sprawling on wide displays.
export const ConversationStack: Component<StackDataProps> = createStack({
  gap: "sm",
  style: {
    "font-size": "0.85rem",
    "line-height": "1.4",
    color: "var(--sui-text-primary, inherit)",
    width: "100%",
    "max-width": "110ch",
  },
});

// Small, tight, start-aligned column — for dense indicator rows (e.g.
// label-on-top / status-trace-beneath). Smaller font and tighter line-height
// than the default body text so it sits comfortably in a packed dashboard.
export const SmallTightStack: Component<StackDataProps> = createStack({
  gap: "xs",
  align: "start",
  style: { "font-size": "0.8rem", "line-height": "1.2" },
});

// Stack variants — named by role / page layout
export const PageStack = createStack({
  gap: "sm",
  style: { padding: "24px", "max-width": "1000px" },
});
export const ContentStack: Component<StackDataProps> = createStack({
  gap: "xs",
  style: { flex: "1", "min-width": "0" },
});
export const CenteredStack: Component<StackDataProps> = createStack({
  align: "center",
  justify: "center",
  gap: "sm",
});
// Horizontally-centered column (align:center, sm gap, NO vertical justify) — a
// content-sized column whose children center on the cross axis. For small
// centered cards/cells (label over a bar). Differs from CenteredStack, which
// also justifies center (vertical distribution) for fixed-height regions.
export const CenteredColumn: Component<StackDataProps> = createStack({
  align: "center",
  gap: "sm",
});
// TightCenteredColumn — a horizontally-centered column with an xs gap (the tight
// sibling of CenteredColumn). For a small centered stat cell (an icon over its
// count, a totals label over its number).
export const TightCenteredColumn: Component<StackDataProps> = createStack({
  align: "center",
  gap: "xs",
});

/** FillCenteredColumn — a `TightCenteredColumn` that takes its parent's whole
 *  height (`height:100%; min-height:0`). A link in a FILL CHAIN: a column of
 *  dials whose slider takes the height its column leaves (GroupedMutationSliders
 *  `fill`). Its parent must give it a definite height (a stretched row item).
 *  Approved by the owner, 2026-12-09, with GroupedMutationSliders `fill`. */
export const FillCenteredColumn: Component<StackDataProps> = createStack({
  align: "center",
  gap: "xs",
  style: { height: "100%", "min-height": "0" },
});

// DialStack — a centered xs-gap stack as wide as the dial's column
// (`DIAL_COLUMN_WIDTH`, 128px: the canvas plus a margin either side), never
// sized by its text: a name, readout or note that
// changes with the data ("roofer x 4", "$119.6K") must not thicken it. Text
// inside should ellipsize (Text `Ellipsis*` variants). `flex: none` keeps a flex
// parent from squeezing it. `DIAL_VIEW_WIDTH` is a data import, not a component
// import — see `FixedHeightBox`.
// It is POSITIONED (an `EdgeRoundButton` in it sits on its right edge) and
// padded top and bottom, with an sm gap between its parts (the payroll
// role-card mockup, 2026-11-30).
const DIAL_STACK_STYLE = {
  position: "relative",
  width: `${DIAL_VIEW_WIDTH}px`,
  "min-width": `${DIAL_VIEW_WIDTH}px`,
  "max-width": `${DIAL_VIEW_WIDTH}px`,
  padding: "14px 0 12px",
  "box-sizing": "border-box",
  flex: "none",
} as const;

// A top-level object spread is a side effect to a bundler, so it keeps the
// variant in every bundle. A PURE call to this helper lets it drop the variant.
const withStyle = <A extends object, B extends object>(base: A, extra: B): A & B => ({ ...base, ...extra });

export const DialStack: Component<StackDataProps> = createStack({
  align: "center",
  gap: "sm",
  style: DIAL_STACK_STYLE,
});

// FillDialStack — a dial column that FILLS its card's height (MutationDial
// `fill`, the approved payroll prototype, version 82, owner 2026-12-02): no
// padding and no gap, because every row under it states its own height and
// margins (MutationSliders/stripRows.ts), and the dial takes what the rows
// leave. `min-height: 0` lets a short card shrink it to the dial's floor.
const FILL_STYLE = {
  position: "relative",
  width: `${DIAL_VIEW_WIDTH}px`,
  "min-width": `${DIAL_VIEW_WIDTH}px`,
  "max-width": `${DIAL_VIEW_WIDTH}px`,
  "box-sizing": "border-box",
  flex: "none",
  height: "100%",
  "min-height": "0",
  "align-self": "stretch",
} as const;

export const FillDialStack: Component<StackDataProps> = createStack({
  align: "center",
  style: FILL_STYLE,
});

// FillRuledDialStack — a `FillDialStack` with a dashed rule on its right.
export const FillRuledDialStack: Component<StackDataProps> = createStack({
  align: "center",
  style: /* @__PURE__ */ withStyle(FILL_STYLE, {
    "border-right": "1px dashed var(--sui-border)",
  }),
});

// ── The rows of a filling dial column (MutationSliders/stripRows.ts) ──────
//
// StripNameRow / TallStripNameRow — the name row: one or two 16px lines, the
// name at the TOP of the row and centred. Every card in a strip takes the
// same one, so the dials share one top.
const STRIP_NAME_ROW_STYLE = {
  "margin-top": `${STRIP_NAME_TOP}px`,
  width: "100%",
  "max-width": "100%",
  "min-width": "0",
  padding: "0 6px",
  "box-sizing": "border-box",
  flex: "none",
} as const;

export const StripNameRow: Component<RowDataProps> = createRow({
  align: "start",
  justify: "center",
  gap: "xs",
  style: /* @__PURE__ */ withStyle(STRIP_NAME_ROW_STYLE, {
    height: `${stripNameRowHeight(1)}px`,
  }),
});

export const TallStripNameRow: Component<RowDataProps> = createRow({
  align: "start",
  justify: "center",
  gap: "xs",
  style: /* @__PURE__ */ withStyle(STRIP_NAME_ROW_STYLE, {
    height: `${stripNameRowHeight(2)}px`,
  }),
});

// StripCountRow — the head-count row: 20px, 2px below the name and pulled 5px
// into the dial's top inset. Its two slots are placed against the dial's
// line, the column's centre: the count field ENDS `HEAD_ONES_CENTER` right
// of it, so its ones digit sits on the line and more digits grow it to the
// left, and the action slot (the split button) starts `HEAD_ACTION_GAP` after
// the field, 1px down, so an 18px button sits at the row's middle. While the
// field holds focus, its ▲▼ stand in that gap and the action steps right
// (ThemedNumberInput.css, `data-strip-count-action`).
export const StripCountRow: Component<BoxDataProps> = createBox({
  style: {
    position: "relative",
    width: "100%",
    height: `${STRIP_COUNT_ROW}px`,
    margin: `${STRIP_COUNT_ABOVE}px 0 ${STRIP_COUNT_BELOW}px`,
    flex: "none",
  },
});

export const StripCountFieldBox: Component<BoxDataProps> = createBox({
  style: {
    position: "absolute",
    top: "0",
    right: `calc(50% - ${HEAD_ONES_CENTER}px)`,
    height: `${STRIP_COUNT_ROW}px`,
  },
});

export const StripCountActionBox: Component<BoxDataProps> = createBox({
  style: {
    position: "absolute",
    top: "1px",
    left: `calc(50% + ${HEAD_ONES_CENTER + HEAD_ACTION_GAP}px)`,
    height: `${STRIP_COUNT_ROW - 2}px`,
  },
});

// StripReadoutRow — ONE muted line under the dial, at the row's bottom. The
// off-range tag takes the line's place when the role is off range.
export const StripReadoutRow: Component<RowDataProps> = createRow({
  align: "end",
  justify: "center",
  style: {
    width: "100%",
    height: `${STRIP_READOUT_ROW}px`,
    "max-width": "100%",
    "min-width": "0",
    flex: "none",
  },
});

// StripTotalRow — the total, or the field it is typed in, on one 18px row.
export const StripTotalRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "center",
  style: {
    height: `${STRIP_TOTAL_ROW}px`,
    "max-width": "100%",
    "min-width": "0",
    flex: "none",
  },
});

// StripFooterRow — the round buttons at the bottom of a 36px row: a 6px gap
// above the 30px buttons.
export const StripFooterRow: Component<RowDataProps> = createRow({
  align: "end",
  justify: "center",
  style: { height: `${STRIP_BUTTON_ROW}px`, flex: "none" },
});

// StripScaleBox / StripScaleTrackStack / TallStripScaleTrackStack — the shared
// axis of a strip: a 40px column as tall as the cards, its figures in a
// stretch that starts and ends where the dials do (the two offsets come from
// stripRows.ts). `TallStripScaleTrackStack` is the stretch beside cards with a
// two-line name row; `DialScale` picks one from its `nameLines`.
// The figures sit 2px in from the stretch's ends, so a 14px line is centred
// on the track's 9px inset.
export const StripScaleBox: Component<BoxDataProps> = createBox({
  style: {
    position: "relative",
    width: "40px",
    flex: "none",
    "align-self": "stretch",
  },
});

const STRIP_SCALE_TRACK_STYLE = {
  position: "absolute",
  left: "0",
  right: "0",
  bottom: `${STRIP_DIAL_BOTTOM}px`,
  padding: "2px 4px 2px 0",
  "box-sizing": "border-box",
} as const;

export const StripScaleTrackStack: Component<StackDataProps> = createStack({
  align: "end",
  justify: "between",
  style: /* @__PURE__ */ withStyle(STRIP_SCALE_TRACK_STYLE, {
    top: `${stripDialTop(1)}px`,
  }),
});

export const TallStripScaleTrackStack: Component<StackDataProps> = createStack({
  align: "end",
  justify: "between",
  style: /* @__PURE__ */ withStyle(STRIP_SCALE_TRACK_STYLE, {
    top: `${stripDialTop(2)}px`,
  }),
});

/** PlainBox — a box with no look and no flex behavior of its own. It holds what
 *  a page must put on an element: a data mark, a ref, or a pointer handler
 *  around controls that take none. In a stack that stretches its children, it
 *  also lets a button keep its own width. */
export const PlainBox: Component<BoxDataProps> = createBox({});

/** YieldingBox — an item of a row that is as wide as its content while the row
 *  has room, and gives way when it has none, down to 96px. The content must cut
 *  itself short, as a title with an ellipsis does. For the name in a page's bar,
 *  beside controls that keep their width. */
export const YieldingBox: Component<BoxDataProps> = createBox({
  style: { flex: "0 1 auto", "min-width": "96px" },
});

// ShownSlotBox / HiddenSlotBox — the two states of a slot that a hover
// reveals (MutationDial `countAction`): the same box, visible or
// `visibility: hidden`, so revealing it moves nothing, and a hidden one is
// out of the tab order and the accessibility tree.
export const ShownSlotBox: Component<BoxDataProps> = createBox({});
export const HiddenSlotBox: Component<BoxDataProps> = createBox({
  style: { visibility: "hidden" },
});

// RuledDialStack — a `DialStack` with a dashed rule on its right: the summary
// column of a card whose own columns follow it (a role rolled out, the payroll
// role-card mockup, 2026-11-30).
export const RuledDialStack: Component<StackDataProps> = createStack({
  align: "center",
  gap: "sm",
  style: /* @__PURE__ */ withStyle(DIAL_STACK_STYLE, { "border-right": "1px dashed var(--sui-border)" }),
});

// AddDialStack — the narrow column at the end of a card of dials that adds
// one more: 56px, centred, a dashed rule on its left, its buttons stacked at
// the sm gap (the payroll role-card mockup's add panel, 2026-11-30). It
// takes the card's full height (Peter, 2026-12-02): the dashed rule runs from
// the card's top to the bottom edge of the dials beside it, at any strip
// height, and the buttons sit at its vertical middle. `height: 100%` holds
// inside a `SlideReveal` in a `StripDialCardSurface`, the same as
// `FillDialStack`.
export const AddDialStack: Component<StackDataProps> = createStack({
  align: "center",
  justify: "center",
  gap: "sm",
  style: {
    width: "56px",
    "min-width": "56px",
    height: "100%",
    padding: "14px 8px",
    "box-sizing": "border-box",
    flex: "none",
    "align-self": "stretch",
    "border-left": "1px dashed var(--sui-border)",
  },
});

// DialMathStack — a dial's muted lines of figures, stacked with no gap
// between them ("3 × $72k" over "$216k"), never wider than the column.
export const DialMathStack: Component<StackDataProps> = createStack({
  align: "center",
  style: { gap: "0", "max-width": "100%", "min-width": "0" },
});

// DialFigureStack — a dial's amount over its flag line, at the xs gap (the
// mockup's figure block).
export const DialFigureStack: Component<StackDataProps> = createStack({
  align: "center",
  gap: "xs",
  style: { "max-width": "100%", "min-width": "0" },
});

// DialEmptyBox — the dial's place when it has nothing to draw: as wide as
// the drawing, its words a third of the way down. The caller states the
// height (the dial's own), so the column keeps its height.
export const DialEmptyBox: Component<BoxDataProps> = createBox({
  style: {
    width: `${VIEW_WIDTH_FOR_EMPTY}px`,
    "padding-top": "100px",
    "box-sizing": "border-box",
    flex: "none",
  },
});

// DialScaleStack — the column a `DialScale` stands in: padded and spaced like
// a `DialStack` (and 1px lower, for the card border), so its figures sit
// level with the dials of the cards beside it. As wide as its figures.
export const DialScaleStack: Component<StackDataProps> = createStack({
  align: "end",
  gap: "sm",
  style: {
    padding: "15px 0 12px",
    "box-sizing": "border-box",
    flex: "none",
  },
});

// DialScaleTrackStack — the stretch of a `DialScale` beside the dials: its
// two figures at its ends, each centred on the end of a track
// (`TRACK_TOP` in, less half a 16px line). The caller states the height.
export const DialScaleTrackStack: Component<StackDataProps> = createStack({
  align: "end",
  justify: "between",
  style: { padding: "4px 0", "box-sizing": "border-box" },
});

// DialCardRow — a row of dial cards (and the `DialScale` before them): 16px
// apart, tops aligned, wrapping when the row runs out of room (the payroll
// role-card mockup's row, 2026-11-30, side by side and wrapping per Adlai,
// 2026-11-30).
export const DialCardRow: Component<RowDataProps> = createRow({
  align: "start",
  wrap: true,
  gap: "lg",
});

// DialCardStripRow — a row of dial cards that NEVER WRAPS: one strip, set in
// a `ScrollXBox` so it scrolls sideways when it runs out of room (the
// approved payroll prototype, owner 2026-12-02). Cards stretch to the row's
// full height. It has NO GAP: a card that slides shut is a 0-wide item, and
// a gap stays beside a 0-wide item. Each card holds its own space in a
// `DialCardSlotBox` instead, so the space slides shut with the card.
export const DialCardStripRow: Component<RowDataProps> = createRow({
  align: "stretch",
  style: { height: "100%", "min-height": "0" },
});

// DialCardSlotBox — the place of one item in a `DialCardStripRow`: the item
// at the full height of the row, 12px after the item before it (the
// prototype's 10px, snapped to `md`). Put it INSIDE the item's `SlideReveal`,
// so the 12px closes with the item and a hidden card leaves no gap.
export const DialCardSlotBox: Component<BoxDataProps> = createBox({
  style: {
    height: "100%",
    "padding-left": "12px",
    "box-sizing": "border-box",
  },
});

// DialStripFrame — the payroll changes panel a `DialCardStrip` fills: a
// column 600px tall (the approved prototype's 640px panel less its padding),
// its parts at the sm gap, the strip taking the height left.
export const DialStripFrame: Component<StackDataProps> = createStack({
  gap: "sm",
  style: { height: "600px", "min-height": "0" },
});

// FillDialStripFrame — a `DialStripFrame` that FILLS a parent of definite
// height instead of standing 600px tall (the approved payroll prototype,
// version 82): its parts 6px apart (`--sui-space-1-5`), the strip taking the
// height left. Put it in the changes panel; the dials take the spare height.
export const FillDialStripFrame: Component<StackDataProps> = createStack({
  style: {
    height: "100%",
    "min-height": "0",
    gap: "var(--sui-space-1-5)",
  },
});

// FillScrollXBox — a `ScrollXBox` that fills the rest of a column's height
// and never scrolls vertically: the box a `DialCardStrip` scrolls sideways
// in, so the cards in it can fill its height. It keeps `STRIP_MARK_ROOM`
// clear above the cards, so a change mark's badge on a card's top border is
// not cut off (the payroll change marks, owner 2026-12-03). It draws no
// scrollbar (`box--no-scrollbar`, the group open animation, owner
// 2026-12-03): the strip still scrolls by wheel, trackpad and keyboard.
export const FillScrollXBox: Component<BoxDataProps> = createBox({
  class: "box--no-scrollbar",
  style: {
    "overflow-x": "auto",
    "overflow-y": "hidden",
    flex: "1 1 auto",
    "min-height": "0",
    height: "100%",
    "box-sizing": "border-box",
    "padding-top": `${STRIP_MARK_ROOM}px`,
  },
});

// ClosedFolderTabBox / OpenFolderTabBox — the folder tab round a group
// column's roll-out chevron (the approved group look 9, owner 2026-12-03): 15
// × 30px, vertically centred, inner corners rounded, a fill a little lighter
// than the card, a border in the group card's bright front colour on the top,
// left and bottom, open toward the right. It sits in the column's
// `ColumnToggleButton`, so it is the hinge and never moves to the far right.
// Closed, the tab's right side lies on the card's outer right edge (the
// button ends inside the card's border, so 1px further out). Open, it lies on
// the dashed line after the group column (`OpenColumnToggleButton` ends there).
const FOLDER_TAB_STYLE = {
  position: "absolute",
  top: "50%",
  "margin-top": `${-FOLDER_TAB_HEIGHT / 2}px`,
  width: `${FOLDER_TAB_WIDTH}px`,
  height: `${FOLDER_TAB_HEIGHT}px`,
  "box-sizing": "border-box",
  display: "flex",
  "align-items": "center",
  "justify-content": "center",
  // The two colours come through custom properties, so the column toggle
  // can light the tab on hover and focus (Button.css).
  background: "var(--sui-folder-tab-bg, var(--sui-bg-elevated))",
  border: "1px solid var(--sui-folder-tab-border, rgba(var(--sui-accent-rgb), 0.7))",
  "border-right": "0",
  "border-radius": `${corner(FOLDER_TAB_RADIUS)} 0 0 ${corner(FOLDER_TAB_RADIUS)}`,
  "pointer-events": "none",
} as const;

export const ClosedFolderTabBox: Component<BoxDataProps> = createBox({
  style: /* @__PURE__ */ withStyle(FOLDER_TAB_STYLE, {
    right: `${-STRIP_CARD_BORDER}px`,
  }),
});

export const OpenFolderTabBox: Component<BoxDataProps> = createBox({
  style: /* @__PURE__ */ withStyle(FOLDER_TAB_STYLE, { right: "0" }),
});

// NameSlotRow — a dial's name line: 24px tall whatever it holds, centred, and
// never wider than its column, so a name with an icon after it (split, link)
// shrinks with an ellipsis instead of running into the next column. Its height
// is stated so a `DialScale` beside the row can reserve the same line.
export const NameSlotRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "center",
  gap: "xs",
  style: { height: "24px", "max-width": "100%", "min-width": "0" },
});

// TallNameSlotRow — a `NameSlotRow` 36px tall, for a name that wraps to two
// lines (MutationDial `nameWrap`, the approved payroll prototype, owner
// 2026-12-02). Stated height, so every column's dial starts on one line.
export const TallNameSlotRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "center",
  gap: "xs",
  style: {
    height: "36px",
    "max-width": "100%",
    "min-width": "0",
    padding: "0 6px",
    "box-sizing": "border-box",
  },
});

// AmountSlotRow — a dial's amount line: 30px tall whatever it holds (the
// read-only figure or the field you type it in), centred, never wider than
// its column. Stated height, so a group column and a role column line up row
// by row (owner, 2026-12-02).
export const AmountSlotRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "center",
  style: { height: "30px", "min-height": "30px", "max-width": "100%", "min-width": "0" },
});

// CountSlotBox — the 28px line under a dial's name that holds its count (a
// `CountInput100`'s − N + stepper, or a `DashedCountText`). Stated height, so
// every column in a card starts its dial on one line whether or not its slot
// is filled, and a `DialScale` can reserve the same line.
export const CountSlotBox: Component<RowDataProps> = createRow({
  align: "center",
  justify: "center",
  style: { height: "28px", "min-height": "28px" },
});

// Empty regions — centered stacks with size-specific padding and min-height
export const SmRegion: Component<StackDataProps> = createStack({
  align: "center",
  justify: "center",
  gap: "sm",
  style: { padding: "16px 12px", "min-height": "60px", "text-align": "center" },
});
export const MdRegion: Component<StackDataProps> = createStack({
  align: "center",
  justify: "center",
  gap: "sm",
  style: {
    padding: "32px 16px",
    "min-height": "120px",
    "text-align": "center",
  },
});
export const LgRegion: Component<StackDataProps> = createStack({
  align: "center",
  justify: "center",
  gap: "sm",
  style: {
    padding: "48px 24px",
    "min-height": "200px",
    "text-align": "center",
  },
});

// EmptyState's frames — a centered message in the space it is given. The room above
// and below the message (`…EmptyRoom`) is equal, and in a short container it is
// what gives way, so the message and its buttons stay in view. `max-height`
// counts only where the container's own height is stated.
/** SmEmptyFrame — the small centered frame of an `EmptyState`. In a short container
 *  its `SmEmptyRoom`s give way first. */
export const SmEmptyFrame: Component<StackDataProps> = createStack({
  align: "center",
  style: {
    "min-height": "60px",
    "max-height": "100%",
    padding: "0 12px",
    "text-align": "center",
  },
});
/** MdEmptyFrame — the medium centered frame of an `EmptyState`. In a short container
 *  its `MdEmptyRoom`s give way first. */
export const MdEmptyFrame: Component<StackDataProps> = createStack({
  align: "center",
  style: {
    "min-height": "120px",
    "max-height": "100%",
    padding: "0 16px",
    "text-align": "center",
  },
});
/** LgEmptyFrame — the large centered frame of an `EmptyState`. In a short container
 *  its `LgEmptyRoom`s give way first. */
export const LgEmptyFrame: Component<StackDataProps> = createStack({
  align: "center",
  style: {
    "min-height": "200px",
    "max-height": "100%",
    padding: "0 24px",
    "text-align": "center",
  },
});
/** SmEmptyRoom — the room above or below the message of a `SmEmptyFrame`: 16px,
 *  more in a tall container, and down to 4px in a short one. */
export const SmEmptyRoom: Component<BoxDataProps> = createBox({
  style: { flex: "1 1 16px", "min-height": "4px" },
});
/** MdEmptyRoom — the room above or below the message of a `MdEmptyFrame`: 32px,
 *  more in a tall container, and down to 4px in a short one. */
export const MdEmptyRoom: Component<BoxDataProps> = createBox({
  style: { flex: "1 1 32px", "min-height": "4px" },
});
/** LgEmptyRoom — the room above or below the message of a `LgEmptyFrame`: 48px,
 *  more in a tall container, and down to 4px in a short one. */
export const LgEmptyRoom: Component<BoxDataProps> = createBox({
  style: { flex: "1 1 48px", "min-height": "4px" },
});
/** CenteredTightStack — a centered column at the xs (4px) gap: a title over its
 *  message (`EmptyState`). */
export const CenteredTightStack: Component<StackDataProps> = createStack({
  align: "center",
  gap: "xs",
});

// Row variants — named by layout behavior
export const SpreadRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "between",
  gap: "sm",
});
/** A chart card's title row: the spread row at ONE fixed height, so every
 *  chart title bar is the same height whatever sits in it (owner, 2026-12-09:
 *  "the height of this title bar is different to the height of the title bars
 *  of the other graphs. they should all be the same"). 30px holds an 18px
 *  title, a 26px icon button and a 29px `sm` field. Approved by the owner,
 *  2026-12-09. It stamps `data-chart-title-row`, so a consumer's layout test
 *  can find every chart title bar by the marker, not by its style string. */
// A data-* attribute is not in RowProps' type, so the marker joins the
// defaults by spread (no excess-property check); createRow passes every
// default through to the element.
const CHART_TITLE_ROW_MARKER = { "data-chart-title-row": "" };
export const ChartTitleRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "between",
  gap: "sm",
  // The buttons in it stand 8px apart, some of them several wrappers deep, so a
  // finger's area grows 4px to the left.
  style: { height: "30px", "flex-shrink": "0", "--sui-touch-left": "4px" },
  ...CHART_TITLE_ROW_MARKER,
});
/** Spread row that wraps: when the groups do not fit on one line, the trailing
 *  group moves to its own line instead of each group breaking inside itself
 *  (e.g. a card's "date · duration" line with a status chip at the end). */
export const SpreadWrapRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "between",
  gap: "sm",
  wrap: true,
});
/** Tight spread row — 4px gap, baseline-aligned key+count rows for compact
 *  data displays (pivot cells, legend rows, chip groupings). */
export const TightSpreadRow: Component<RowDataProps> = createRow({
  align: "baseline",
  justify: "between",
  gap: "xs",
});
export const ClusterRow: Component<RowDataProps> = createRow({
  align: "center",
  gap: "sm",
});
// LooseClusterRow — a centred cluster at the LOOSE (lg, 16px) gap: for an
// action that must sit out of fat-finger reach of its neighbour (DirtyComboBox
// keeps its reset this far from its save).
export const LooseClusterRow: Component<RowDataProps> = createRow({
  align: "center",
  gap: "lg",
});
// CenteredClusterRow — a cluster in the middle of its line, also after it wraps.
// For the actions under a centred message (EmptyState). At the lg (16px) gap the
// 44px tap areas of two small buttons meet and do not overlap.
export const CenteredClusterRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "center",
  gap: "lg",
  wrap: true,
});
// SpacedClusterRow — a centred cluster at the md (12px) gap, between
// ClusterRow (sm) and LooseClusterRow (lg). "Spaced" names the md step, as
// SpacedStack does for a column. For a settings row whose label and control
// want more air than ClusterRow gives (thorcasting's display tab).
// Approved by the owner, 2026-12-10.
export const SpacedClusterRow: Component<RowDataProps> = createRow({
  align: "center",
  gap: "md",
});
// IconClusterRow — a row of icon-only action buttons spaced so adjacent
// GLYPHS sit ~one icon-width apart (ruled 2026-07-17): the sm gap plus each
// IconOnlyButton's internal padding sums to ≈1em of visual separation.
export const IconClusterRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "center",
  gap: "sm",
});
// StretchRow — a plain gapped row whose children STRETCH to equal height (the
// flex default cross-axis). For a row of equal-height columns/cards where a
// taller cell makes its neighbours grow to match (e.g. a swimlane of cards).
export const StretchRow: Component<RowDataProps> = createRow({ gap: "sm" });
// EqualRow — a flush row whose children each take an EQUAL share of the width
// (no gap, flex: 1 1 0): a toolbar of two buttons that reads as one tight bar
// (the tasklist sketch's "Oldest | Create", 2026-10-20).
export const EqualRow: Component<RowDataProps> = createRow({ equal: true, align: "stretch" });
// TopSpreadRow — a spread row pinned to the TOP (align:start) rather than
// centered: a title on the left and a badge on the right that must sit at the
// first text line even when the title wraps to two lines. The align:start
// sibling of BaselineSpreadRow / SpreadRow.
export const TopSpreadRow: Component<RowDataProps> = createRow({
  align: "start",
  justify: "between",
  gap: "sm",
});
// CenteredWrapRow — a center-justified, wrapping, top-aligned cluster: for a
// group of small stat cells that center under their card and wrap to a new line
// on narrow widths, each cell hanging from the top of its row.
export const CenteredWrapRow: Component<RowDataProps> = createRow({
  align: "start",
  justify: "center",
  wrap: true,
  gap: "sm",
});
// Baseline-aligned spread row — a label on the left, a status/meta on the right,
// sharing a text baseline, pushed to opposite ends (justify:between). For a card
// header (name/claimed + status). gap:sm is a min-gap that only shows when the
// two ends approach each other; with justify:between they normally sit apart.
export const BaselineSpreadRow: Component<RowDataProps> = createRow({
  align: "baseline",
  justify: "between",
  gap: "sm",
});
export const TightClusterRow: Component<RowDataProps> = createRow({
  gap: "xs",
  align: "center",
});
// GrowClusterRow — a center-aligned cluster row that itself grows to fill its
// parent and may shrink past its content (`flex:1 1 auto; min-width:0`), gap:sm.
// The growing sibling of ClusterRow: for a control root that arranges a fixed
// leading slot (label) beside a growing region (a chip bar / trigger) AND takes
// its own share of a parent toolbar row.
export const GrowClusterRow: Component<RowDataProps> = createRow({
  align: "center",
  gap: "sm",
  style: { flex: "1 1 auto", "min-width": "0" },
});
export const TopClusterRow: Component<RowDataProps> = createRow({
  gap: "sm",
  align: "start",
});
// Baseline-aligned cluster row (align:baseline, gap:sm, no justify). A left-
// packed row whose items share a text baseline — e.g. a section header pairing a
// bold label with a lighter hint that sit on the same baseline. The non-spread
// sibling of BaselineSpreadRow (which pushes the pair to opposite ends).
export const BaselineClusterRow: Component<RowDataProps> = createRow({
  align: "baseline",
  gap: "sm",
});
// Center cluster that refuses to be compressed by a flex parent (baked
// `flex-shrink: 0`). For fixed leading/trailing slots (icons, badges) beside a
// growing body, where the slot must keep its intrinsic width.
export const NoShrinkClusterRow: Component<RowDataProps> = createRow({
  align: "center",
  gap: "sm",
  style: { "flex-shrink": 0 },
});
// CompactLineRow — one 22px line (`min-height:22px`): items centred, `sm` gap, no
// wrap. The row of a dense list where every line holds a glyph, a label and a
// trailing value (a log, an activity trail). The 40px sibling is `BarLineRow`.
export const CompactLineRow: Component<RowDataProps> = createRow({
  align: "center",
  gap: "sm",
  style: { "min-height": "22px" },
});
// BarLineRow — one 40px line (`min-height:40px`): the `CompactLineRow` shape on a
// bar's height. The row of a PINNED line — the current step above a scrolling
// region — which needs the room a list line does not.
export const BarLineRow: Component<RowDataProps> = createRow({
  align: "center",
  gap: "sm",
  style: { "min-height": "40px" },
});
// Right-aligned wrapping row — items pack to the end and wrap. For a trailing
// action-button cluster that right-aligns and wraps on narrow widths.
export const EndWrapRow: Component<RowDataProps> = createRow({
  justify: "end",
  wrap: true,
  gap: "xs",
});
export const TagRow: Component<RowDataProps> = createRow({
  gap: "xs",
  wrap: true,
  align: "center",
});
export const WrapRow: Component<RowDataProps> = createRow({
  gap: "xs",
  wrap: true,
});
// ActionWrapRow — a wrapping cluster of inline actions whose LABELS share a
// line. Same geometry as WrapRow plus `align: center`, which is load-bearing
// rather than cosmetic: an inline action renders as a bare anchor when it
// navigates and as a padded text button when it doesn't, and those two have
// different box heights. Under the default stretch both boxes fill the line,
// but the anchor keeps its text at the top while the button centres its own —
// so the labels sit ~9px apart. Centring the cross-axis puts them on one line.
// (Distinct from TagRow, which happens to share the config but describes a run
// of uniform-height pills — the roles, and so the names, are different.)
export const ActionWrapRow: Component<RowDataProps> = createRow({
  gap: "xs",
  wrap: true,
  align: "center",
});
/** LooseWrapRow — `WrapRow` at the `sm` (8px) step instead of `xs` (4px), for
 *  tile-to-tile spacing on a dashboard of breakdown widgets where the tighter
 *  gap reads as crowding.
 *
 *  `align` is deliberately UNSET, exactly as in `WrapRow`. Items therefore take
 *  the flex default `stretch`, which is what makes tiles sharing a line render
 *  at equal height — the thing that separates this from the two `sm` wrap rows
 *  that already exist. `WrappedClusterRow` (`align:center`) floats a short tile
 *  in the middle of a tall neighbour's band, and `BaselineWrapRow`
 *  (`align:baseline`) lines tiles up by their first text line, which lands
 *  arbitrarily across tiles with different header heights. Do not add an align
 *  here: this variant differs from `WrapRow` in the gap and nothing else. */
export const LooseWrapRow: Component<RowDataProps> = createRow({
  gap: "sm",
  wrap: true,
});
export const FlexRow: Component<RowDataProps> = createRow({});

// Baseline-aligned wrapping row — a row whose items share a text baseline and
// wrap to a new line when they don't fit. For a before/arrow/after or
// value+unit pairing where the pieces must sit on the same baseline.
export const BaselineWrapRow: Component<RowDataProps> = createRow({
  gap: "sm",
  align: "baseline",
  wrap: true,
});

// ChipCluster — a wrapping cluster of chips/tags that must NOT be compressed by
// a flex parent (baked `flex-shrink: 0`). Like TagRow (4px gap, wrap, centered)
// but holds its intrinsic width so the chips wrap to a new line instead of
// being squeezed narrower. For inline pill/tag groups sitting beside flexible
// siblings (e.g. an assignee-chip group in a card meta row). The baked flex is
// the Layout family defining its own vocabulary — allowed here, not in a
// consuming component's CSS.
export const ChipCluster: Component<RowDataProps> = createRow({
  gap: "xs",
  wrap: true,
  align: "center",
  style: { "flex-shrink": 0 },
});

// Wrapping center-aligned cluster — for header rows where a name + timestamp
// pair must collapse onto a second line on narrow widths without forcing a
// large vertical row-gap.
export const WrappedClusterRow: Component<RowDataProps> = createRow({
  gap: "sm",
  align: "center",
  wrap: true,
});

// Box variants — named by flex-child behavior
export const ActionSlot: Component<BoxDataProps> = createBox({ shrink: false });

/** StickyFooterBox — sticks to the bottom of its SCROLL container
 *  (`position: sticky; bottom: 0`): the HUD reply composer under a scrolling
 *  item body (diddit #4632). Opaque on the secondary background so the body
 *  slides under it. Distinct from `PinnedFooterBox`, which is the fixed foot
 *  of a flex column and does not scroll with anything. */
export const StickyFooterBox: Component<BoxDataProps> = createBox({
  pin: "bottom",
});
// GrowBox — the "growing column": fills remaining space (flex-grow:1, basis 0)
// AND may shrink past its content (min-width:0). The min-width:0 is the load-
// bearing part — without it a flex child refuses to shrink below its content
// width, so a wide table/center pane forces the layout to content-width instead
// of letting fixed siblings (sidebars, images) keep their size. The `box--grow`
// class supplies flex-grow:1; the baked style adds flex-basis:0% + min-width:0.
export const GrowBox: Component<BoxDataProps> = createBox({
  grow: true,
  style: { "flex-basis": "0%", "min-width": "0" },
});
/** BarNavBox — the nav's place in an app's top bar: a GrowBox that keeps at
 *  least 160px, the room of an open tab and the ⋮ menu. The number is fixed, so
 *  the width that NavTabs folds to never depends on the tabs it shows. The
 *  switcher beside it gives way instead. Consumer: AppTopBar. */
export const BarNavBox: Component<BoxDataProps> = createBox({
  grow: true,
  style: { "flex-basis": "0%", "min-width": "160px" },
});
export const FadedBox: Component<BoxDataProps> = createBox({
  style: { opacity: "0.5" },
});

// ScrollXBox — a Box that scrolls its own horizontal overflow
// (`overflow-x: auto`). For a wide child (a table, a code line, a timeline) that
// must scroll sideways inside a bounded width without pushing the page. The
// horizontal sibling of ScrollColumn/ScrollFillColumn (which scroll vertically).
export const ScrollXBox: Component<BoxDataProps> = createBox({
  style: { "overflow-x": "auto" },
});

// ScrollYBox — a Box that scrolls its own VERTICAL overflow (`overflow-y: auto`),
// with no baked flex. For a height-CAPPED scroll region: pair it with an inline
// `max-height` (a size, not banned) so a long list/table scrolls within the cap
// without pushing the page. The non-growing sibling of ScrollFillColumn (which
// flex-fills its parent's leftover height); use this when the height is an
// explicit cap rather than a fill. Consumed by BaseTable's `maxHeight` scroll mode.
export const ScrollYBox: Component<BoxDataProps> = createBox({
  style: { "overflow-y": "auto" },
});

// ScrollBox — a Box that scrolls its own overflow on BOTH axes (`overflow: auto`),
// with no baked flex. For a height-CAPPED region that may also overflow sideways
// (a wide data table inside a bounded box): pair it with an inline `max-height`
// (a size, not banned). The both-axis sibling of ScrollXBox/ScrollYBox.
export const ScrollBox: Component<BoxDataProps> = createBox({
  style: { overflow: "auto" },
});

// ScrollFillBox — a (non-flex) block that grows to fill its flex parent's leftover
// space AND scrolls its own overflow on both axes: `flex-grow:1; min-height:0;
// overflow:auto`. The scroll sibling of `ClipFillBox` (which clips) and the
// block-flow sibling of `ScrollFillColumn` (a flex column) — use this when the
// scrolled child (a table) must keep its own block/table sizing rather than
// becoming a stretched flex item. For a fill-mode table scroll container.
export const ScrollFillBox: Component<BoxDataProps> = createBox({
  grow: true,
  style: { "min-height": "0", overflow: "auto" },
});

// ClipBox — a Box that clips overflowing content (`overflow: hidden`). For
// masking/clipping visuals: a max-height collapse animation, a progress-bar
// fill mask, a rounded avatar. NOT for scroll regions (use ScrollColumn/
// ScrollPanel). Routing clip-overflow through Layout keeps `overflow` out of
// component CSS per the layout-purity rule.
export const ClipBox: Component<BoxDataProps> = createBox({
  style: { overflow: "hidden" },
});

// LabelValueGrid — a 2-column label/value grid: a first column sized to the
// label (min 80px, growing to its content) and a second flexible value column,
// items aligned on the baseline. For labeled key/value pairs (e.g. DiffPair's
// "Label: before → after").
export const LabelValueGrid: Component<GridDataProps> = createGrid({
  columns: "minmax(80px, max-content) 1fr",
  gap: "md",
  align: "baseline",
});
/**
 * FillPaneRailGrid — a two-track frame that fills its parent's remaining
 * height: a PANE that takes whatever is left beside a RAIL held to an
 * instrument's own natural width
 * (`minmax(0, 1fr) {NATURAL_GAUGE_WIDTH}px; grid-template-rows: minmax(0, 1fr);
 * flex:1; min-height:0`).
 *
 * The frame a proportional row cannot draw, for two reasons:
 *
 *   • A PERCENTAGE is not a width. `MajorPaneBox` + `GrowFillBox` in a
 *     `FillWrapRow` hands the minor cell a share, so the instrument in it
 *     resizes with the window — 438px at a 1439px viewport and 262px at a
 *     1000px one, measured on the License Board. An instrument that is drawn
 *     against a stated width is then drawn at a different size on every
 *     screen, and below its natural width it does not shrink gracefully: the
 *     dial starves to its floor to leave the words room. A track states the
 *     width once and the pane takes the remainder, which is the same picture
 *     at every viewport.
 *   • A `minmax(0, …)` track has a min sizing function of ZERO, so a grid item
 *     in it has NO content-based automatic minimum and can be shrunk to the
 *     track. A flex item cannot: its cross-size stretch is floored by its
 *     content, which is why the bottom row of the License Board measured 468px
 *     inside its own 393px half at 1000×900 — the halves were exact and the
 *     CONTENT overflowed them. `grid-template-rows: minmax(0, 1fr)` is that
 *     same trick on the other axis and is the load-bearing half of this
 *     variant; without it the implicit row is auto-sized to content and the
 *     overflow comes straight back.
 *
 * It also cannot WRAP, which `FillWrapRow` will: a wrapped rail drops below
 * its pane and takes the row's height with it.
 *
 * `NATURAL_GAUGE_WIDTH` is `RateGauge`'s own derived width (a data import, not
 * a component import — see `FixedHeightBox`): the smallest width at which its
 * label column is unclamped and its ring still reaches full size. The rail is
 * named for the SHAPE, not for that gauge — anything that wants a stated width
 * beside a fluid pane belongs in it.
 *
 * Use for: a board's bottom band — a pane of controls beside one instrument
 * held to a constant size. Use `PaneRow` when both sides are fluid,
 * `FillWrapRow` when the cells SHOULD wrap at narrow widths, and
 * `HalfFillColumn` for a proportional split rather than a stated one.
 *
 * ON A PHONE (below 600px) a frame that is an item of a `ProportionalStack`
 * puts the rail UNDER the pane, both at the full width. The stack then stops
 * sharing out one screen: each item takes a height of its own and the page
 * scrolls. No prop: the rule is `phoneRail.css`. `BuilderBoard` draws its own
 * single column, so the rule does not reach a frame inside it.
 */
export const FillPaneRailGrid: Component<GridDataProps> = createGrid({
  columns: `minmax(0, 1fr) ${NATURAL_GAUGE_WIDTH}px`,
  gap: "sm",
  class: "sui-pane-rail",
  style: {
    flex: "1",
    "min-height": "0",
    "grid-template-rows": "minmax(0, 1fr)",
  },
});

/** AnchorBox — the CONTAINING BLOCK for an absolutely-positioned affordance
 *  (`position: relative`). A corner button, a legend pinned to an edge, a
 *  badge over a picture: each is `position: absolute` and takes its box from
 *  the nearest positioned ancestor, and without one it takes the page. This
 *  is that ancestor, and nothing else — no size, no flex, so it lays out as
 *  the plain block it wraps. Pair it with `TopRightOverlayBox` for the
 *  affordance itself. Use `AnchorFillBox` when the anchor must also take a
 *  parent's height. */
export const AnchorBox: Component<BoxDataProps> = createBox({
  style: { position: "relative" },
});

/** AnchorFillBox — `AnchorBox` that FILLS a parent of definite height
 *  (`position: relative; height: 100%; min-height: 0`).
 *
 *  For a chart drawn at `chartHeight="fill"` under a corner control: the
 *  chart's `fill` is `height: 100%`, which resolves against the nearest box
 *  with a height — so a plain `AnchorBox` between the chart and its cell
 *  computes it to `auto` and the chart measures 0px tall. Measured
 *  2026-09-22 in the thorcasting builder tabs: a 284px card, a 1472×0 svg.
 *  This variant carries the height through and, with `min-height: 0`, lets
 *  the chart shrink into it. Against a parent of INDEFINITE height the
 *  `100%` computes to `auto` (the same trick `FillStretchRow` relies on), so
 *  a stated-height chart inside it is unharmed. */
export const AnchorFillBox: Component<BoxDataProps> = createBox({
  style: { position: "relative", height: "100%", "min-height": "0" },
});

/** TopRightOverlayBox — an affordance pinned to the top-right corner of its
 *  `AnchorBox` (`position: absolute; top: 4px; right: 4px; z-index: 2`).
 *  The corner the board kit and `ScrubChart`'s own `topAction` use for a
 *  chart's one page-level control, inset by the `xs` step so it clears the
 *  frame's border. `z-index: 2` puts it over an svg that is itself stacked
 *  (`isolation: isolate`) rather than under it. */
export const TopRightOverlayBox: Component<BoxDataProps> = createBox({
  style: { position: "absolute", top: "4px", right: "4px", "z-index": "2" },
});

export const ConstrainedBox: Component<BoxDataProps> = createBox({
  style: { "max-width": "400px" },
});

// ScrollPanel — curried Box for a height-bounded, bordered, scrolling region.
// Use to drop a long table/list/log into a detail area without letting it push
// the page. Override `max-height` per-instance via style if needed.
export const ScrollPanel = createBox({
  style: {
    "max-height": "320px",
    overflow: "auto",
    border: "1px solid var(--sui-border)",
    "border-radius": corner(4),
  },
});

// PageCanvas — curried Box that fills its parent and paints the mocked-app
// thematic background. No margin, no padding. Drop it between the sandbox
// frame (the gray border) and the mock's top-level layout to give the mock a
// distinct surface that reads as "this is the app".
export const PageCanvas = createBox({
  style: {
    background: "var(--sui-bg-primary)",
    width: "100%",
    height: "100%",
    margin: "0",
    padding: "0",
  },
});

// "shrink-wrapped delineated sidebar with chosen cards" — see DESIGN_LANGUAGE.md.
// 200px wide column — the floor doubles as a practical cap so cards fit a
// predictable slot and long titles ellipsize inside them rather than blowing
// the column out. A right-edge line denotes the column delimiter even when
// empty.
export const DelineatedSidebar = createStack({
  gap: "sm",
  style: {
    width: "400px",
    "min-width": "400px",
    "max-width": "400px",
    "align-self": "stretch",
    "border-right": "1px solid var(--sui-border)",
    padding: "12px",
    "box-sizing": "border-box",
    "overflow-y": "auto",
  },
});

// PaddedStack — vertical column with sm gap and inset padding. The default
// goto for any content region that lives inside a Surface or card. Gives
// content the breathing room that bare Stack withholds.
export const PaddedStack: Component<StackDataProps> = createStack({
  gap: "sm",
  style: { padding: "16px" },
});

// DividedHeaderStack — the header block at the top of a side pane (a title, a
// filter row, a search field): 12px inset and a faint line under it, so the
// list below reads as separate. VesselCallPanel's header.
export const DividedHeaderStack: Component<StackDataProps> = createStack({
  gap: "sm",
  style: {
    padding: "12px",
    "border-bottom": "1px solid rgba(var(--sui-accent-rgb), 0.1)",
  },
});

// StickyPaneHeader — a header that sticks to the top of a ThreePanelLayout
// centre pane while its content scrolls under it. The pane pads itself by
// --sui-dense-panel-pad, so the header sticks that far up and pads itself by
// the same amount to cover the strip. Solid background (--sui-bg-primary).
const stickyPane = {
  position: "sticky",
  top: "calc(-1 * var(--sui-dense-panel-pad, 16px))",
  "margin-top": "calc(-1 * var(--sui-dense-panel-pad, 16px))",
  "padding-top": "var(--sui-dense-panel-pad, 16px)",
  "padding-bottom": "8px",
  "z-index": "5",
} as const;
export const StickyPaneHeader: Component<StackDataProps> = createStack({
  gap: "sm",
  style: { ...stickyPane, background: "var(--sui-bg-primary)" },
});

// FrostedStickyPaneHeader — StickyPaneHeader for a `transparent`
// ThreePanelLayout: the frame's own colour (--sui-bg-secondary) and an 8px
// blur, so content scrolling under it blurs instead of showing through, and no
// solid block sits on the frame's texture.
export const FrostedStickyPaneHeader: Component<StackDataProps> = createStack({
  gap: "sm",
  style: { ...stickyPane, background: "var(--sui-bg-secondary)", "backdrop-filter": "blur(8px)" },
});

// --- Page-structure columns / rows (full-height layout skeleton) ---
// These bake the fill/flex/overflow plumbing so route code never hand-rolls
// `createStack({ fill, style:{flex,min-height,overflow} })` at the call site.

/** Flex column that fills its parent — `flex:1; min-height:0`. The full-height
 *  body region of a page (wraps a PaneRow / Sidebar layout). Sibling of
 *  ScrollColumn; bakes fill plumbing so routes never hand-roll it. */
export const FillColumn: Component<StackDataProps> = createStack({
  gap: "sm",
  style: { flex: "1", "min-height": "0" },
});

/** FillColumnFlush — the no-gap sibling of `FillColumn`: fills its parent's
 *  height (`flex:1; min-height:0`) and stacks its children FLUSH (no baked gap,
 *  they space themselves via their own margins). For a full-height container
 *  whose regions (a label with its own margin above a growing layout row) must
 *  not get an extra flex gap. */
export const FillColumnFlush: Component<StackDataProps> = createStack({
  style: { flex: "1", "min-height": "0" },
});

/** ViewportColumn — a flex column that fills a parent of DEFINITE height
 *  (`fill` → `height:100%; min-height:0`).
 *
 *  The BRIDGE between a plain block container whose height is set in CSS — a
 *  page frame, a bench frame, anything sized with `calc(100vh - N)` — and the
 *  Layout vocabulary. `FillColumn` is NOT interchangeable with it: that one
 *  bakes `flex:1`, which does nothing at all inside a BLOCK parent, so a column
 *  that looks right in a flex page silently grows to its content in a block
 *  one. This variant resolves against the block's own height instead.
 *
 *  A variant rather than a call-site prop because `fill` is a Stack OVERRIDE,
 *  locked at variant-definition time. Put proportional children
 *  (`HalfFillColumn`) inside it. */
export const ViewportColumn: Component<StackDataProps> = createStack({
  gap: "sm",
  fill: true,
});

/** GrowFillBox — the COLUMN-context sibling of `GrowBox`: fills the space its
 *  parent column has left and may shrink past its content
 *  (`flex-grow:1; flex-basis:0%; min-height:0; min-width:0`).
 *
 *  `GrowBox` carries `min-width:0` and nothing for the other axis, because it
 *  was written for a row. In a COLUMN that omission is decisive: a flex item's
 *  automatic minimum size is its content, so a `GrowBox` holding a chart that
 *  reports an 800px intrinsic height refuses to shrink into a 150px cell and
 *  overflows it instead — silently, since the parent is the one with
 *  `overflow` and the child is simply taller than its box. `min-height:0` is
 *  what lets the cell win. For the growing region of a card whose header keeps
 *  its own height. */
export const GrowFillBox: Component<BoxDataProps> = createBox({
  grow: true,
  style: { "flex-basis": "0%", "min-height": "0", "min-width": "0" },
});

/** PageBodyBox — a page's body under its chart, in a `ScrollingPageShell`: it
 *  takes the height that is left, and never less than 360px. In a shorter
 *  window the page scrolls instead of squeezing the body to nothing. */
export const PageBodyBox: Component<BoxDataProps> = createBox({
  grow: true,
  style: { "min-height": "360px" },
});

/** PageFillChartBox — a chart that is the whole page, in a
 *  `ScrollingPageShell`: it takes the height that is left, and never less than
 *  320px, the stated height of a `ChartFrame`. */
export const PageFillChartBox: Component<BoxDataProps> = createBox({
  grow: true,
  style: { "min-height": "320px" },
});

/** FixedHeightBox — a Box whose height is STATED rather than left to a parent
 *  fill/flex context (`height:{DEFAULT_CHART_HEIGHT}px; min-height:0;
 *  overflow:hidden`). `DEFAULT_CHART_HEIGHT` (200px) is `ScrubChart`'s own
 *  fallback height — the closest thing this library has to an "app chart
 *  height" token — reused here as a data import (not a component import) so
 *  a card that sits BESIDE a chart can match it without a caller ever writing
 *  `height` inline on a Box style.
 *
 *  `min-height:0` matters for the same reason it matters on `GrowFillBox`: a
 *  flex item's automatic minimum size is its content, so without it a tall
 *  child (an SVG chart with an intrinsic height) refuses to shrink into the
 *  stated box and blows it out silently. `overflow:hidden` is what actually
 *  enforces the bound once the child stops fighting it.
 *
 *  Use for: a card whose height must match a sibling chart's height exactly
 *  — put a fill child (`GrowFillBox`, or a chart with `chartHeight="fill"`)
 *  INSIDE this box to have it absorb the stated height. Use `GrowFillBox`
 *  instead when the box should fill whatever space its OWN parent has left
 *  rather than a fixed value; use `HalfFillColumn` for a proportional split.
 *  Motivated 2026-09-17 by the thorcasting Payroll Simulator, which needed
 *  two chart cards bounded to the app chart's height inside a
 *  content-sized page. */
export const FixedHeightBox: Component<BoxDataProps> = createBox({
  style: {
    height: `${DEFAULT_CHART_HEIGHT}px`,
    "min-height": "0",
    overflow: "hidden",
  },
});

/** HalfFillColumn — an EQUAL share of a proportional split (`flex:1 1 0;
 *  min-height:0`). Two of them halve their parent, three of them third it.
 *
 *  The `0` basis is the load-bearing part and the reason this is not
 *  `ClipFillColumn`: a basis of `auto` measures each child's CONTENT first, so
 *  a tall chart beside a short one takes the lion's share and "equal halves"
 *  silently becomes "proportional to content". A zero basis divides the space
 *  before content is consulted. For two stacked charts that must get the same
 *  room whatever they contain. */
export const HalfFillColumn: Component<StackDataProps> = createStack({
  gap: "xs",
  style: { flex: "1 1 0", "min-height": "0" },
});

/** MajorPaneBox — a flex child pinned to 60% of its row, beside a companion
 *  that fills the remaining 40% (`width:60%; flex-shrink:0; min-width:0`).
 *
 *  DEFINITE on purpose. The obvious spelling for "as wide as its content needs,
 *  capped" is `width:max-content; max-width:<n>%`, and it is unsafe for any
 *  child that MEASURES ITSELF to decide how much content to render: the
 *  measurement changes the content, the content changes the `max-content` box,
 *  and the box changes the measurement. It does not always spin — it can settle
 *  one item lower and oscillate between two widths depending on which frame the
 *  resize arrived in, which reads as a rendering bug and does not reproduce on
 *  demand. A definite share breaks the cycle.
 *
 *  60/40 rather than the 80/20 this shipped as: an instrument in the minor
 *  share needs enough width to stay legible, and a fifth of a row is not it. */
export const MajorPaneBox: Component<BoxDataProps> = createBox({
  shrink: false,
  style: { width: "60%", "min-width": "0" },
});

/** NoShrinkScrollBox — a fixed-size box that refuses to shrink in a flex parent
 *  and scrolls its own vertical overflow (`flex-shrink:0; overflow-y:auto;
 *  min-height:0`). For a fixed-width sidebar/rail beside a growing pane: it keeps
 *  its width (set per-instance) and scrolls its list within the row's height. */
export const NoShrinkScrollBox: Component<BoxDataProps> = createBox({
  shrink: false,
  style: { "overflow-y": "auto", "min-height": "0" },
});

/** PinnedHeaderBox — a bar that keeps its height in a flex COLUMN
 *  (`flex-shrink:0`) and rests on the 1px theme divider
 *  (`border-bottom: 1px solid var(--sui-border)`). The pinned top of a
 *  `PinnedFillColumn`: a search box, a "current step" line, a list title that
 *  stays put while the region below it scrolls. */
export const PinnedHeaderBox: Component<BoxDataProps> = createBox({
  shrink: false,
  style: { "border-bottom": "1px solid var(--sui-border)" },
});

/** PinnedFooterBox — the bottom sibling of `PinnedHeaderBox`: keeps its height
 *  and sits under the 1px theme divider (`border-top`). The pinned foot of a
 *  `PinnedFillColumn`: a composer, a total, a primary action. */
export const PinnedFooterBox: Component<BoxDataProps> = createBox({
  shrink: false,
  style: { "border-top": "1px solid var(--sui-border)" },
});

/** Flex row that fills its parent — `fill; flex:1; min-height:0`. Holds a
 *  Sidebar beside a ScrollColumn pane. */
export const PaneRow: Component<RowDataProps> = createRow({
  gap: "sm",
  fill: true,
  style: { flex: "1", "min-height": "0" },
});

/** GrowColumn — a column that grows to fill its share of a parent ROW and may
 *  shrink past its content (`flex:1; min-width:0`), while stacking its own
 *  children. The column-stacking analogue of `GrowBox` (a plain grow box) and
 *  the row-context sibling of `FillColumn` (which fills column-context HEIGHT
 *  via min-height:0). No baked gap — children space themselves (e.g. a form
 *  field: a label with its own margin above a full-width input). For a
 *  form-field column that takes its share of a horizontal field row. */
export const GrowColumn: Component<StackDataProps> = createStack({
  style: { flex: "1", "min-width": "0" },
});

/** NoShrinkColumn — a column that keeps its intrinsic width in a flex ROW
 *  (`flex-shrink:0`), while stacking its own children. The column sibling of
 *  `NoShrinkClusterRow`, and the counterpart to `GrowColumn`: pair them when a
 *  fixed data column (timestamps, IDs — content that must not be squeezed into
 *  wrapping or overflow) sits beside a prose column that absorbs the slack. */
export const NoShrinkColumn: Component<StackDataProps> = createStack({
  style: { "flex-shrink": 0 },
});

/** GrowStack — a column that grows to fill its share of its parent
 *  (`flex:1; min-width:0`) and spaces its children with an `sm` gap.
 *
 *  The `sm`-gap sibling of `ContentStack` (identical but for its `xs` gap) and
 *  the gapped sibling of `GrowColumn` (which bakes no gap). Use for ANY
 *  grow-and-space column — a main content column taking its share of a
 *  two-column row, or a full-width page content column. The "share of a row"
 *  phrasing this carried previously described its first call site rather than
 *  the variant, and read as excluding the full-width case, which it has always
 *  supported: with no competing flex sibling, `flex:1` simply fills the
 *  parent. */
export const GrowStack: Component<StackDataProps> = createStack({
  gap: "sm",
  style: { flex: "1", "min-width": "0" },
});

/** GrowTightStack — the `xs`-gap sibling of `GrowStack`: grows to fill its share
 *  of a parent ROW, may shrink past its content (`flex:1; min-width:0`), and
 *  stacks its children TIGHTLY. For the text column of a media-object row — a
 *  leading glyph/avatar beside a title/detail/action stack whose lines belong to
 *  one another (NotificationCenter's inbox rows). `GrowStack`'s `sm` gap reads
 *  as separate sections there; `TightStack` alone can't take its share of the
 *  row or shrink to let long titles wrap instead of overflowing. */
export const GrowTightStack: Component<StackDataProps> = createStack({
  gap: "xs",
  style: { flex: "1", "min-width": "0" },
});

/** WrapItemStack — ONE item inside a `WrapRow`, held at its content's NATURAL
 *  width (`min-width:0; max-width:100%`, gap:xs).
 *
 *  Deliberately NOT `flex:1`, which is what separates it from `GrowTightStack`
 *  and every other `min-width:0` column here: in a WRAP row `flex:1` equalises
 *  the items, so wide content gets crammed and narrow content stretched — it
 *  destroys the natural-width packing the wrap row exists to do. Here the item
 *  sizes to its content and simply wraps when the row fills.
 *
 *  The two guards do different jobs. `min-width:0` lets the item shrink past
 *  its content so an inner element that owns its own scroll (a `fit` table)
 *  scrolls internally instead of overflowing the page. `max-width:100%` caps it
 *  at the row, so content wider than the entire row can't blow out the page
 *  width. For a grid of naturally-sized table tiles. */
export const WrapItemStack: Component<StackDataProps> = createStack({
  gap: "xs",
  style: { "min-width": "0", "max-width": "100%" },
});

/** Flex column that scrolls its own overflow — `flex:1; min-width:0;
 *  overflow:auto`. The main/detail pane beside a Sidebar. */
export const ScrollColumn: Component<StackDataProps> = createStack({
  gap: "sm",
  style: { flex: "1", "min-width": "0", overflow: "auto" },
});

// --- Column-context growth / clip / scroll (vertical siblings of the
// row-context GrowBox/ScrollColumn) ---

/** ScrollFillColumn — a column that grows to fill its flex parent's leftover
 *  height AND scrolls its own vertical overflow: `flex:1 1 auto; min-height:0;
 *  overflow:auto`. The `min-height:0` is load-bearing — without it the column
 *  refuses to shrink below its content and never produces a scrollbar. This is
 *  the column-context scroll region (vertical analogue of ScrollColumn, which
 *  is row-context min-width:0). No baked gap — children keep their own spacing.
 *  For a bounded panel's inner content region that scrolls inside the frame. */
export const ScrollFillColumn: Component<StackDataProps> = createStack({
  style: { flex: "1 1 auto", "min-height": "0", overflow: "auto" },
});

/** ClipFillColumn — a column that grows to fill its flex parent's leftover
 *  height AND clips its overflow: `flex:1 1 auto; min-height:0; overflow:hidden`,
 *  `gap:sm`. The clip sibling of `ScrollFillColumn` (which scrolls) and the
 *  column-context sibling of `ClipBox`. For a card's detail region that fills
 *  the space between a header and a bottom-pinned meta row and clips overflowing
 *  content behind a "more" affordance. */
export const ClipFillColumn: Component<StackDataProps> = createStack({
  gap: "sm",
  style: { flex: "1 1 auto", "min-height": "0", overflow: "hidden" },
});

/** ClipFillColumnFlush — the no-gap sibling of `ClipFillColumn` that ALSO
 *  shrinks horizontally: `flex:1; min-width:0; min-height:0; overflow:hidden`,
 *  no baked gap. A growing, clipping content column whose children (a page's
 *  own headings/tables with their own margins) manage their own spacing and
 *  whose inner content owns its scroll. For a selection/detail pane beside a
 *  fixed sidebar that fills the row and clips (content scrolls internally). */
export const ClipFillColumnFlush: Component<StackDataProps> = createStack({
  style: {
    flex: "1",
    "min-width": "0",
    "min-height": "0",
    overflow: "hidden",
  },
});

/** InsetScrollFillColumn — a `ScrollFillColumn` with 8px of room inside its
 *  edges, for a list or form that would otherwise touch the panel's border. */
export const InsetScrollFillColumn: Component<StackDataProps> = createStack({
  style: {
    flex: "1 1 auto",
    "min-height": "0",
    overflow: "auto",
    padding: "8px",
  },
});

/** ClipFillBox — a (non-flex) block that grows to fill its flex parent's
 *  leftover column height and clips its overflow: `flex:1 1 auto (grow);
 *  min-height:0; overflow:hidden`. Unlike ClipFillColumn it lays its children
 *  out in normal block flow (it is a Box, not a Stack), so a single clamped
 *  text block + an absolutely-positioned affordance resolve exactly as before.
 *  For a description wrap that grows, clips, and anchors a "more" button. */
export const ClipFillBox: Component<BoxDataProps> = createBox({
  grow: true,
  style: { "min-height": "0", overflow: "hidden" },
});

/** GrowWrapRow — a growing, wrapping, center-aligned cluster: `flex:1;
 *  min-width:0; flex-wrap:wrap; align:center; gap:xs`. A row-3 meta cell that
 *  takes its share of the strip width and wraps its chips/glyphs. */
export const GrowWrapRow: Component<RowDataProps> = createRow({
  align: "center",
  wrap: true,
  gap: "xs",
  style: { flex: "1", "min-width": "0" },
});

/** FillWrapRow — a wrapping row that FILLS its parent column's height and
 *  stretches its cells to match (`flex:1; min-height:0; wrap; gap:sm`).
 *
 *  The gap the other wrapping rows leave: a flex ROW inside a flex COLUMN
 *  takes its height from its CONTENT, because the column's `align-items:
 *  stretch` governs the cross axis, which for a column is the WIDTH. So a row
 *  of cards in a sized column sits at content height and leaves the rest of
 *  the column empty — 227px of it, on the board this was written for.
 *  `flex:1` claims the height and `min-height:0` lets it shrink again.
 *
 *  Not `GrowWrapRow`, which grows along a ROW (`flex:1; min-width:0`) and
 *  centres its items, so cards would float in the middle at their own heights
 *  rather than filling. Not `PaneRow`, which fills but does not wrap. */
export const FillWrapRow: Component<RowDataProps> = createRow({
  gap: "sm",
  wrap: true,
  style: { flex: "1", "min-height": "0" },
});

/** FillStretchRow — a `StretchRow` that CLAIMS THE HEIGHT ITS PARENT GIVES IT
 *  (`height:100%; min-height:0; gap:sm`), stretching its children to fill it.
 *
 *  The TOP of a fill chain, and the piece `FillWrapRow` and `FillColumn`
 *  cannot supply: those bake `flex:1`, which distributes height WITHIN a flex
 *  parent and does nothing at all inside a BLOCK one. `height: 100%` against a
 *  parent of INDEFINITE height computes to `auto` by the CSS sizing rules, so
 *  ONE declaration serves both callers — a card with a height gives it, a
 *  content-sized column does not — with no `fill` prop and no branch (the
 *  trick `RateGauge.css` uses). `min-height: 0` lets it SHRINK inside a flex
 *  cell instead of pushing the card open.
 *
 *  For a row of instruments that must absorb its container in BOTH directions:
 *  `MutationSliders`, whose dials lengthen with the height the row claims.
 *  Measured on the scenario board at 1400×1300 — the cell offered 759px and
 *  the row was taking 363px of content before this existed. */
export const FillStretchRow: Component<RowDataProps> = createRow({
  gap: "sm",
  style: { height: "100%", "min-height": "0" },
});

/** FloorStretchRow — a `FillStretchRow` that never goes below the height of its
 *  content (`min-height: min-content`). Its content then keeps clear of what
 *  comes after it, and a scroll region around it scrolls. For a pair of filling
 *  dials with a line under it (PairedMutationSliders). */
export const FloorStretchRow: Component<RowDataProps> = createRow({
  gap: "sm",
  style: { height: "100%", "min-height": "min-content" },
});

/** GrowStretchRow — a `FillStretchRow` that GROWS into what its column leaves
 *  (`flex:1 1 0; min-height:0`) instead of taking the column's whole height.
 *  For a row under a header in a fill chain: `height:100%` beside a header
 *  overflows the column by the header's height. Approved by the owner,
 *  2026-12-09, with GroupedMutationSliders `fill`. */
export const GrowStretchRow: Component<RowDataProps> = createRow({
  gap: "sm",
  style: { flex: "1 1 0", "min-height": "0" },
});

/** ShrinkCardRow — a row of `ShrinkFixedCard`s that takes its parent's whole
 *  height and stretches every card to it (`align:stretch; height:100%;
 *  min-height:0`, sm gap). The cards shrink to share its width; past their
 *  200px floor the row scrolls sideways and never wraps (CapEx asset cards,
 *  owner 2026-12-09: "shrink everything where possible, down to a minimum.
 *  at that point, lists may scroll"). */
export const ShrinkCardRow: Component<RowDataProps> = createRow({
  align: "stretch",
  gap: "sm",
  style: {
    height: "100%",
    "min-height": "0",
    "overflow-x": "auto",
    "overflow-y": "hidden",
  },
});

/** The least height of a `FillMinHeightBox`, in px. */
export const FILL_MIN_HEIGHT_BOX_PX = 160;

/** FillScrollYBox — a box as tall as its parent (`height:100%; min-height:0`)
 *  that scrolls its own content vertically. For a page region under a fixed
 *  chart, where the parent has a height and is not a flex column; in a flex
 *  column use `ScrollFillBox`. */
export const FillScrollYBox: Component<BoxDataProps> = createBox({
  style: { height: "100%", "min-height": "0", "overflow-y": "auto" },
});

/** FillMinHeightBox — a box that fills its parent (`height:100%;
 *  min-width:0`) and never goes below 160px. It gives a self-measuring chart
 *  a definite height to measure (the Projections chart, owner 2026-12-09:
 *  "everything should fit in the window available"). */
export const FillMinHeightBox: Component<BoxDataProps> = createBox({
  style: {
    height: "100%",
    "min-height": `${FILL_MIN_HEIGHT_BOX_PX}px`,
    "min-width": "0",
  },
});

/** GutteredFillStretchRow — a `FillStretchRow` with an XL (24px) gap instead
 *  of `sm` (8px): the same fill chain, with a GUTTER between instruments that
 *  their own labels may run into.
 *
 *  For `MutationSliders` in its `"beside"` readout (Peter, 2026-09-24): the
 *  change figure sits right of each bar on two lines ("−$100K" over "(100%)",
 *  ~40px) and runs past the dial's 88px canvas, while the next dial's prior
 *  label runs left into the same gap. 8px lets the two meet; 24px keeps them
 *  apart. The row's paging arithmetic uses the matching slot width. */
export const GutteredFillStretchRow: Component<RowDataProps> = createRow({
  gap: "xl",
  style: { height: "100%", "min-height": "0" },
});

/** GrowCenterColumn — fills the height its parent column has left and CENTRES
 *  its child in it (`flex:1 1 0; min-height:0; justify:center`).
 *
 *  The sibling of `GrowFillBox` for content that should not be stretched. A
 *  chart that fills its box wants `GrowFillBox`; an INSTRUMENT that keeps its
 *  own aspect — a dial, a gauge — grows until it is width-bound and then has
 *  height to spare, and pinning it to the top of a tall card reads as a
 *  mistake. This claims the same space and centres what sits in it. */
export const GrowCenterColumn: Component<StackDataProps> = createStack({
  justify: "center",
  style: { flex: "1 1 0", "min-height": "0" },
});

/** GrowCenterRow — a growing, center-justified cluster: `flex:1; min-width:0;
 *  align:center; justify:center; gap:xs`. A row-3 meta cell that centers its
 *  content in its share of the strip. */
export const GrowCenterRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "center",
  gap: "xs",
  style: { flex: "1", "min-width": "0" },
});

/** TightNoShrinkClusterRow — a center cluster that refuses to shrink, xs gap:
 *  `flex-shrink:0; align:center; gap:xs`. The tight sibling of
 *  NoShrinkClusterRow (which is sm gap). A fixed right-hand meta cell. */
export const TightNoShrinkClusterRow: Component<RowDataProps> = createRow({
  align: "center",
  gap: "xs",
  style: { "flex-shrink": 0 },
});

/** ClipColumn — a flex column that clips its overflow (`overflow: clip`). The
 *  column-context clip frame: children stack while the box clips decorative
 *  bleed (e.g. corner-bracket -1px overhang, a clip-path corner notch). `clip`
 *  (not `hidden`) means the box is not itself a scroll container — scrolling is
 *  delegated to an inner ScrollFillColumn. Vertical sibling of ClipBox.
 *  (Height for a `fill` panel comes from the consumer's own class, not here —
 *  `height:100%;min-height:0` are non-geometry and stay on the frame.) */
export const ClipColumn: Component<StackDataProps> = createStack({
  style: { overflow: "clip" },
});

// --- AppHeader variants (size/inline baked) ---

/** Default page-top header (md padding). */
export const AppHeader: Component<AppHeaderDataProps> = createAppHeader({});

/** Compact page-top header (sm padding). */
export const CompactAppHeader: Component<AppHeaderDataProps> = createAppHeader({
  size: "sm",
});

/** Inline header rendered inside AppMain rather than as the page-top bar. */
export const InlineAppHeader: Component<AppHeaderDataProps> = createAppHeader({
  inline: true,
});

// CardGrid — a responsive dashboard/tile grid: cells wrap into as many equal
// columns as fit (each ≥ 280px), collapsing to a single column on a phone and
// filling a wide monitor with every tile visible at once (CSS `auto-fit` +
// `minmax`, no media queries). For KPI strips and breakdown-widget dashboards.
export const CardGrid: Component<GridDataProps> = createGrid({
  columns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "xs",
});

// LooseCardGrid — CardGrid at the `sm` (8px) step instead of `xs` (4px). Same
// auto-fit track sizing (≥ 280px); only the gutter differs. For a KPI strip
// whose cards need more air between them than the tight default gives.
export const LooseCardGrid: Component<GridDataProps> = createGrid({
  columns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "sm",
});

// LooseFillCardGrid — LooseCardGrid with `auto-fill` tracks instead of
// `auto-fit`. The empty tracks stay, so one or two cards keep a single column's
// width instead of stretching across the row; a full row looks the same as
// LooseCardGrid. For card lists that sit above or below another card grid and
// should line up with its columns (the Manual step's configs and suggestions).
export const LooseFillCardGrid: Component<GridDataProps> = createGrid({
  columns: "repeat(auto-fill, minmax(280px, 1fr))",
  gap: "sm",
});

// WideCardGrid — same responsive auto-fit behavior as CardGrid but with a wider
// minimum tile (≥ 420px), for tiles that host a chart or table and need room
// before they wrap.
export const WideCardGrid: Component<GridDataProps> = createGrid({
  columns: "repeat(auto-fit, minmax(420px, 1fr))",
  gap: "xs",
});

// TwoUpGrid — WideCardGrid for LARGE tiles: cells at least 560px, so a wide
// centre panel holds two charts side by side and a narrower one stacks them
// (`min(100%, …)` keeps a phone from overflowing). The two-column chart page
// of the databrowser sketch (2026-10-20).
export const TwoUpGrid: Component<GridDataProps> = createGrid({
  columns: "repeat(auto-fit, minmax(min(100%, 560px), 1fr))",
  gap: "sm",
});

// ChipGrid — a tight responsive grid of small equal cells (≥ 150px), for rows
// of chips / compact controls (filter bars, header meta) that pack many-across
// on a wide screen and collapse toward one-per-row on a phone.
export const ChipGrid: Component<GridDataProps> = createGrid({
  columns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: "xs",
});

/** CellGrid — small equal cells (≥100px), packed: three across on a 390px
 *  phone, more as the width grows. auto-FILL, so a short last row keeps the
 *  cell width. For a grid of compact readouts (a call's metrics on a phone).
 *  Dense flow: a `FullRowCell` placed after a cell opens a row under that
 *  cell's row, and the cells after it fill the row above first. */
export const CellGrid: Component<GridDataProps> = createGrid({
  columns: "repeat(auto-fill, minmax(100px, 1fr))",
  gap: "xs",
  style: { "grid-auto-flow": "row dense" },
});

/** FullRowCell — a grid child that spans every column (`grid-column: 1 / -1`).
 *  In a `CellGrid`, the detail a tapped cell opens, under the cell's row. */
export const FullRowCell: Component<BoxDataProps> = createBox({
  style: { "grid-column": "1 / -1" },
});

/** EndClusterRow — a trailing cluster packed to the END of its box, centred on
 *  the cross axis, xs gap, and NO wrap. The non-wrapping sibling of
 *  `EndWrapRow`: that one wraps at phone width, which in a fixed-height app
 *  header pushes the status chip above the avatar and breaks the bar's height.
 *  The end slot of `ThreeSlotRow` (Taskmaster canon, header layout A). */
export const EndClusterRow: Component<RowDataProps> = createRow({
  justify: "end",
  align: "center",
  gap: "xs",
});

/** DialogReasonBox — two lines of small text held open above a dialog's buttons,
 *  so a reason that comes, goes or wraps moves nothing (`FormDialog`). One line
 *  stands next to the buttons. */
export const DialogReasonBox: Component<StackDataProps> = createStack({
  justify: "end",
  style: { "min-height": "2.125rem" },
});

/** DialogNoteBox — two lines of small text held open for a note that follows the
 *  answer, so the note moves nothing when it wraps (`FormDialog`). */
export const DialogNoteBox: Component<BoxDataProps> = createBox({
  style: { "min-height": "2.125rem" },
});

/** DialogFixRow — the buttons that end a wait, in a `DialogFootStack` over the
 *  main buttons. It keeps 16px to them and between its own lines, so the 44px
 *  tap areas of two small buttons do not overlap. */
export const DialogFixRow: Component<RowDataProps> = createRow({
  align: "center",
  gap: "lg",
  wrap: true,
  style: { "margin-bottom": "12px" },
});

/** EndSpacedClusterRow — an `EndClusterRow` at the md (12px) gap: the buttons of
 *  a dialog that says something above them. */
export const EndSpacedClusterRow: Component<RowDataProps> = createRow({
  justify: "end",
  align: "center",
  gap: "md",
});

/** HugClusterRow — a `ClusterRow` whose box is exactly its children and the sm
 *  gaps between them, on both axes (`fit-content`, `flex:none`). No parent
 *  stretches or shrinks it, and it adds no margin: placing it is the parent's
 *  job. `ClusterRow` fills a block parent's width and a flex parent's height.
 *  The root of `TopBarActions` (owner, 2026-12-21: "The actions bar should
 *  probably shrink wrap its actions"). */
export const HugClusterRow: Component<RowDataProps> = createRow({
  align: "center",
  gap: "sm",
  style: { width: "fit-content", height: "fit-content", flex: "none" },
});

/** FlagLineRow — ONE line of a stated 20px height, centred, never wider than
 *  its parent: the slot for a small status badge (Off range) that comes and
 *  goes with the data. Empty, it still holds its line, so a column of dials
 *  keeps one height whatever the badge does (MutationDial `flag`). */
export const FlagLineRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "center",
  style: { height: "20px", "max-width": "100%", "min-width": "0" },
});

// BreakdownRowGrid — the header line of an expandable breakdown row: a 180px
// name column, a growing bar column, a 120px value column and a 56px share
// column, centred on one line at the `md` (12px) step. `BreakdownRow` draws it.
export const BreakdownRowGrid: Component<GridDataProps> = createGrid({
  columns: "180px minmax(0, 1fr) 120px 56px",
  gap: "md",
  align: "center",
});

// BreakdownLinesStack — the opened detail under a `BreakdownRow` header: an
// `sm` column inset to line up with the header's 14px side padding, with
// 12px under the last line. `BreakdownRow` draws it.
export const BreakdownLinesStack: Component<StackDataProps> = createStack({
  gap: "sm",
  style: { padding: "0 14px 12px" },
});

// FieldWrapRow — a wrapping row of form fields, 8px apart, on one bottom line,
// so fields with and without labels line up on their inputs (AssetDetails).
export const FieldWrapRow: Component<RowDataProps> = createRow({
  gap: "sm",
  align: "end",
  wrap: true,
});

/** WidthKeeperBox — holds its parent as wide as its content, and takes no
 *  height. Put the widest text that the parent can show in it, so a figure
 *  that gains a digit does not change the parent's width. The content is
 *  unseen: give it `aria-hidden="true"`. Unlike `UnseenSizerBox`, it stays in
 *  the flow, which is what holds the width. */
export const WidthKeeperBox: Component<BoxDataProps> = createBox({
  style: { height: "0", overflow: "hidden", visibility: "hidden" },
});

/** UnseenSizerBox — an unseen copy of a control, laid out at its natural width so
 *  a folding control can read how wide its full form would be. It is out of the
 *  row, so it takes no room. It lies up and left of its corner, where nothing
 *  scrolls: inside a transformed parent `fixed` counts in that parent's scroll
 *  size. Give it `aria-hidden="true"`. Only `MutationToolbar` needs it: a page
 *  has no use for it. */
export const UnseenSizerBox: Component<BoxDataProps> = createBox({
  style: {
    position: "fixed",
    bottom: "100%",
    right: "100%",
    width: "max-content",
    visibility: "hidden",
    "pointer-events": "none",
  },
});

// SettingWrapRow / SettingLabelBox / SettingControlRow — the line of a
// `SettingRow`. The label asks for 200px and the control for 260px. Where both
// fit, the control takes the free width (999 to 1), so the controls of
// successive rows start on one edge, whatever the labels say. Where they do
// not, the row wraps and the control goes under its label. `min-width: 0` keeps
// a wide control from making its own row wrap before the others do.
export const SettingWrapRow: Component<RowDataProps> = createRow({
  gap: "sm",
  align: "center",
  wrap: true,
});
export const SettingLabelBox: Component<BoxDataProps> = createBox({
  style: { flex: "1 1 200px", "min-width": "0" },
});
export const SettingControlRow: Component<RowDataProps> = createRow({
  gap: "sm",
  align: "center",
  wrap: true,
  style: { flex: "999 1 260px", "min-width": "0" },
});

/** SettingFieldBox — a text field with a button directly after it, in the control
 *  column of a `SettingRow`. The field takes 200px to 400px. Where it can't have
 *  200px beside the button, the button goes under it. */
export const SettingFieldBox: Component<BoxDataProps> = createBox({
  style: { flex: "1 1 200px", "min-width": "0", "max-width": "400px" },
});

/** SettingsStack — the lines of a `SettingsSection`, 12px apart. It states the
 *  body size, so a `CheckboxField`, which takes the size around it, reads like
 *  the `SettingRow`s beside it. */
export const SettingsStack: Component<StackDataProps> = createStack({
  gap: "md",
  style: { "font-size": "0.875rem" },
});
/** SettingsPageStack — `SettingsSection`s one under the other, 24px apart: twice
 *  the space between the lines inside one. It fills a narrow window. In a wide
 *  one it stops at 900px, at the start edge, so a row's control stays near its
 *  label and a divider or a card is no longer than the rows. */
export const SettingsPageStack: Component<StackDataProps> = createStack({
  style: { gap: "24px", width: "100%", "max-width": "900px" },
});

// ── PageStatus: a message in the middle of the region it is given ──────────
// The room above and the room below the message are equal, so the message stays
// in the middle. Open details take the room below and scroll there, so nothing
// above them moves.
export const PageStatusStack: Component<StackDataProps> = createStack({
  align: "center",
  gap: "sm",
  style: {
    height: "100%",
    "min-height": "0",
    padding: "16px",
    "box-sizing": "border-box",
    overflow: "auto",
    "text-align": "center",
    "overflow-wrap": "anywhere",
  },
});
export const PageStatusRoom: Component<BoxDataProps> = createBox({
  style: { position: "relative", flex: "1 1 0", "min-height": "0", width: "100%" },
});
/** The open details. They lie in the room below without taking part in its
 *  size. Where that room is too low to read a few lines, the region scrolls. */
export const PageStatusDetailBox: Component<BoxDataProps> = createBox({
  style: {
    position: "absolute",
    inset: "0 0 auto 0",
    "max-height": "max(100%, 120px)",
    "max-width": "900px",
    margin: "0 auto",
    overflow: "auto",
    padding: "12px",
    "box-sizing": "border-box",
    border: "1px solid var(--sui-border)",
    "border-radius": corner(4),
    background: "var(--sui-bg-deep)",
    "text-align": "left",
  },
});

// ── ConnectionBar: pinned to the foot of the window, over everything ───────
// Above a toast's "Dismiss all" button (10000). It takes no room while empty.
// `--sui-window-foot` is the room a `ModeLine` takes there; the layer sits on it.
export const WindowFootBox: Component<BoxDataProps> = createBox({
  style: {
    position: "fixed",
    inset: "auto 0 var(--sui-window-foot, 0px) 0",
    "z-index": "10001",
  },
});
/** The line inside a bar at the window's foot, clear of a phone's home
 *  indicator and of its rounded sides. */
export const WindowFootRow: Component<RowDataProps> = createRow({
  align: "center",
  justify: "center",
  gap: "md",
  wrap: true,
  style: {
    padding:
      "8px max(16px, env(safe-area-inset-right)) max(8px, calc(env(safe-area-inset-bottom, 0px) - var(--sui-window-foot, 0px))) max(16px, env(safe-area-inset-left))",
  },
});

/** The foot of a dialog that says something above its buttons (`FormDialog`), so
 *  the words are in view however long the body is. */
export const DialogFootStack: Component<StackDataProps> = createStack({
  gap: "xs",
  style: { width: "100%" },
});

/** One line of small text held open under a field, so a short message that comes
 *  or goes moves nothing (`NameDialog`). */
export const FieldMessageBox: Component<BoxDataProps> = createBox({
  style: { "min-height": "1.25rem" },
});

/** A wrapping row, centred, whose items stand on one floor: drawings of
 *  different heights with their names under them (`FillVessel` buckets). */
export const BottomWrapRow: Component<RowDataProps> = createRow({
  gap: "sm",
  align: "end",
  justify: "center",
  wrap: true,
});
