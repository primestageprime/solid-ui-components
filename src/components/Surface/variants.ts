// ============================================
// Surface Curried Variants — Depth 1 (zero CSS)
// Pre-configured Surface via createSurface() factory.
// ============================================
import { createSurface } from "./Surface";
import type { SurfaceDataProps } from "./Surface";
import type { Component } from "solid-js";
// Data import (not a component import): the strip card's stated padding.
import { STRIP_CARD_PADDING } from "../MutationSliders/stripRows";

// Shape variants
export const CardSurface = createSurface({ padding: "md", radius: "md" });
/** FillCardSurface — a card that FILLS the cell it is given and lays its
 *  children out as a column that fills it too.
 *
 *  A bare `Surface` is a plain block div with no height, so in a sized flex
 *  cell it shrinks to its content and a chart inside it has no height to take.
 *  This variant sets `height:100%` and `direction:"column"`, which gives the
 *  inner Stack `fill` — so a title keeps its intrinsic height and a `GrowBox`
 *  around the chart takes everything left. The chain a full-height chart card
 *  needs, in one variant rather than three wrappers at the call site. */
export const FillCardSurface = createSurface({
  padding: "sm",
  radius: "md",
  direction: "column",
  gap: "xs",
  style: { height: "100%" },
});

/** NeutralFillCardSurface — `FillCardSurface` with the plain border in every
 *  theme, for a card that is the same on every tab of a page. The cards that
 *  belong to one tab carry that tab's colour. */
export const NeutralFillCardSurface = createSurface({
  padding: "sm",
  radius: "md",
  direction: "column",
  gap: "xs",
  borderColor: "var(--sui-card-line, var(--sui-border))",
  style: { height: "100%" },
});

export const CompactSurface = createSurface({ padding: "sm", radius: "sm" });

/** FlushCardSurface — a rounded card with no padding: its first child is a
 *  full-bleed control (a `RowToggleButton`) that owns its own inset.
 *  `BreakdownRow`. */
export const FlushCardSurface = createSurface({ padding: "none", radius: "md" });

/** TabPanelSurface — the panel under an `underline` Tabs strip that holds the
 *  open tab's contents: a faint wash and border with NO top border, so it joins
 *  the strip's baseline and reads as that tab's panel (GroupedChipPicker's
 *  member row in `single` mode). */
export const TabPanelSurface = createSurface({
  padding: "sm",
  radius: "none",
  bg: "rgba(var(--sui-accent-rgb), 0.04)",
  borderColor: "rgba(var(--sui-accent-rgb), 0.25)",
  style: { "border-top": "0" },
});

// Interactive card surfaces (clickable with hover glow)
export const InteractiveCard = createSurface({
  padding: "sm",
  radius: "sm",
  interactive: true,
  bg: "var(--sui-item-bg, rgba(var(--sui-accent-rgb), 0.05))",
  borderColor: "var(--sui-item-line, rgba(var(--sui-accent-rgb), 0.3))",
});

// Status-colored surfaces (card shape + status colors)
export const InfoSurface = createSurface({
  padding: "md",
  radius: "md",
  bg: "rgba(var(--sui-accent-rgb), 0.05)",
  borderColor: "var(--sui-card-line, rgba(var(--sui-accent-rgb), 0.3))",
});
/** TierSurface — a GROUP of items that count as one (a tie tier in
 *  TieableRankList): an accent wash and an accent border, so the joined group
 *  reads as one unit and never as the panel it sits in. */
export const TierSurface = createSurface({
  padding: "sm",
  radius: "md",
  bg: "rgba(var(--sui-accent-rgb), 0.08)",
  borderColor: "rgba(var(--sui-accent-rgb), 0.6)",
});
export const WarningSurface = createSurface({
  padding: "md",
  radius: "md",
  bg: "rgba(255,204,0,0.1)",
  borderColor: "var(--sui-card-line, rgba(255,204,0,0.3))",
});
export const SuccessSurface = createSurface({
  padding: "md",
  radius: "md",
  bg: "rgba(var(--sui-success-rgb), 0.1)",
  borderColor: "var(--sui-card-line, rgba(var(--sui-success-rgb), 0.3))",
});
export const DangerSurface = createSurface({
  padding: "md",
  radius: "md",
  bg: "rgba(var(--sui-danger-rgb), 0.1)",
  borderColor: "var(--sui-card-line, rgba(var(--sui-danger-rgb), 0.3))",
});

/** ItemTintSurface — the subtle wash behind ONE ITEM's several dials (Peter,
 *  2026-09-24: a person holding two positions in a MutationSliders row).
 *  Borderless and padding-free, so a framed run costs exactly the width of its
 *  dials and the row's paging arithmetic is unchanged; a faint accent wash,
 *  distinct from the selection's `active` ring. `MutationSliders`' `itemFrame`. */
export const ItemTintSurface = createSurface({
  padding: "none",
  radius: "sm",
  bg: "rgba(var(--sui-accent-rgb), 0.06)",
  style: { border: "none" },
});

// Card frame variants (responsive sizing via min/max-width)
export const CompactCard = createSurface({
  padding: "sm",
  radius: "sm",
  direction: "row",
  align: "center",
  gap: "sm",
  minWidth: "200px",
  maxWidth: "360px",
});

export const NoteCard = createSurface({
  padding: "md",
  radius: "md",
  direction: "column",
  align: "stretch",
  gap: "md",
  minWidth: "260px",
  maxWidth: "400px",
});

export const WideCard = createSurface({
  padding: "md",
  radius: "md",
  direction: "row",
  align: "start",
  gap: "md",
  minWidth: "320px",
  maxWidth: "1000px",
});

export const SquareCard = createSurface({
  padding: "md",
  radius: "md",
  direction: "column",
  align: "center",
  gap: "sm",
  minWidth: "180px",
  maxWidth: "260px",
});

/** Dark recessed container for formula/code displays */
export const FormulaBlock = createSurface({
  padding: "sm",
  radius: "sm",
  bg: "var(--sui-bg-inset)",
});

// Content-area surfaces — ergonomic defaults for the common "box of content"
// pattern so consumers never need to hand-roll padding/gap/direction.

/** General-purpose content area: md padding, sm gap, column layout.
 *  The everyday alternative to a bare Surface — use this when content
 *  should be vertically stacked with breathing room. */
export const ContentSurface: Component<SurfaceDataProps> = createSurface({
  padding: "md",
  radius: "sm",
  direction: "column",
  gap: "sm",
});

/** Centered surface — content centered both axes. For empty states,
 *  placeholders, loading indicators, or any single-focus content area. */
export const CenteredSurface: Component<SurfaceDataProps> = createSurface({
  padding: "md",
  radius: "sm",
  direction: "column",
  align: "center",
  gap: "sm",
});

/** Elevated floating panel for overlay controls (popover/menu dropdowns):
 *  elevated bg, hairline border, md radius, drop shadow, 280–360px wide. */
export const PopoverSurface = createSurface({
  padding: "sm",
  radius: "md",
  bg: "var(--sui-overlay-bg, var(--sui-bg-elevated))",
  borderColor: "var(--sui-overlay-line, var(--sui-border))",
  shadow: true,
  minWidth: "280px",
  maxWidth: "360px",
});

/** InboxPopoverSurface — PopoverSurface's wider sibling (400–460px) for a
 *  popover whose ROWS carry inline actions rather than being single-action menu
 *  items. `PopoverSurface`'s 360px measure is sized for a menu (one label per
 *  row); once a row pairs a navigating CTA with a couple of triage controls,
 *  three actions no longer fit. Widen the panel rather than growing an overflow
 *  menu — three actions on a notification is a normal shape, not an edge case.
 *
 *  It is the **minWidth** that does the work, not maxWidth: the surface is
 *  shrink-to-fit, so a wrapping action row simply wraps instead of forcing the
 *  box wider, and a raised cap alone is never reached. The floor is what buys
 *  the room. Kept separate so plain menus/dropdowns keep the narrow measure.
 *  In a window under 416px the floor is the window less 8px on each side, so
 *  the popover stays inside a phone's screen. */
export const InboxPopoverSurface = createSurface({
  padding: "sm",
  radius: "md",
  bg: "var(--sui-overlay-bg, var(--sui-bg-elevated))",
  borderColor: "var(--sui-overlay-line, var(--sui-border))",
  shadow: true,
  minWidth: "min(400px, calc(100vw - 16px))",
  maxWidth: "460px",
});

// NoticeBar — full-width, edge-to-edge informational bar (ruled 2026-07-22):
// row-arranged, center-aligned, accent-tinted like InfoSurface but flush
// (radius none) so it sits against app chrome. For top-of-app notices with
// text + action + dismiss. Shipping consumer: the Auth sibling banner.
export const NoticeBar = createSurface({
  direction: "row",
  align: "center",
  gap: "sm",
  padding: "sm",
  radius: "none",
  bg: "rgba(var(--sui-accent-rgb), 0.05)",
  borderColor: "rgba(var(--sui-accent-rgb), 0.3)",
});

// SplitCard — scaffolded by `npm run new:variant -- Surface SplitCard --direction=row --align=center --gap=lg --padding=md --radius=md`.
export const SplitCard: Component<SurfaceDataProps> = createSurface({
  direction: "row",
  align: "center",
  gap: "lg",
  padding: "md",
  radius: "md",
});

/** DialCardSurface — a card of dial columns side by side (`DialStack`s), with
 *  no padding of its own: each column pads itself, and a column's dashed rule
 *  (`RuledDialStack`, `AddDialStack`) runs the card's full height. Positioned
 *  and `flex: none`, so an `EdgeRoundButton` can sit on its right edge and a
 *  row of cards never squeezes one (the payroll role-card mockup,
 *  2026-11-30). */
export const DialCardSurface = createSurface({
  padding: "none",
  radius: "md",
  direction: "row",
  align: "stretch",
  style: { position: "relative", flex: "none" },
});

/** SelectableDialCardSurface — a `StripDialCardSurface` the reader selects with a
 *  press anywhere on it that is not one of its own controls (the approved
 *  payroll prototype's role card, owner 2026-12-02). Pass `active` while it
 *  is selected (the accent border and tint), `data-pass-through`, and put a
 *  `CardSelectButton` first inside it: the button covers the card behind the
 *  columns, so Tab reaches it and Enter or Space toggles it. */
export const SelectableDialCardSurface = createSurface({
  padding: "none",
  radius: "md",
  direction: "row",
  align: "stretch",
  interactive: true,
  style: {
    position: "relative",
    flex: "none",
    height: "100%",
    padding: `${STRIP_CARD_PADDING}px`,
  },
});

/** StripDialCardSurface — a `DialCardSurface` as tall as the strip it stands
 *  in (`DialCardStrip`), so its columns can fill it (MutationDial `fill`).
 *  4px padding inside its 1px border (`STRIP_CARD_PADDING`, the approved
 *  payroll prototype, version 82). */
export const StripDialCardSurface = createSurface({
  padding: "none",
  radius: "md",
  direction: "row",
  align: "stretch",
  style: {
    position: "relative",
    flex: "none",
    height: "100%",
    padding: `${STRIP_CARD_PADDING}px`,
  },
});
