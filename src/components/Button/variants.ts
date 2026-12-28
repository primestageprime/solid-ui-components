// ============================================
// Button Curried Variants — Depth 1 (zero CSS)
// Pre-configured Button via createButton() factory.
//
// Exports carry explicit `Component<ButtonDataProps>` annotations to keep
// `vite-plugin-dts` from inlining solid-js type paths through pnpm's
// github-dep build store (TS2742 "inferred type cannot be named without
// a reference to …"). Without the annotation the generated `.d.ts` can
// end up with references to pnpm's ephemeral temp paths, which then
// strip the declarations entirely and surface as TS2305 downstream.
// ============================================
import { createButton } from "./Button";
import { corner } from "../../internal/style/corner";
import type { ButtonDataProps } from "./Button";
import type { Component } from "solid-js";
import "../../internal/style/barButton.css";
// The strip card's geometry (MutationSliders/stripRows.ts): a group column's
// cover reaches the card's border.
import {
  STRIP_CARD_BORDER,
  STRIP_CARD_PADDING,
  STRIP_CARD_RADIUS,
} from "../MutationSliders/stripRows";

/** The corner of a cover inside a strip card: the card's own. */
const STRIP_INNER_CORNER = `var(--sui-card-radius, ${corner(STRIP_CARD_RADIUS - STRIP_CARD_BORDER)})`;

// Default button — standard, no-emphasis action (the no-variant baseline)
export const DefaultButton: Component<ButtonDataProps> = createButton({
  variant: "default",
});

// Primary button — default size
export const PrimaryButton: Component<ButtonDataProps> = createButton({
  variant: "primary",
});

// Secondary button — neutral/supporting action
export const SecondaryButton: Component<ButtonDataProps> = createButton({
  variant: "secondary",
});

// Danger button — default size
export const DangerButton: Component<ButtonDataProps> = createButton({
  variant: "danger",
});

// Warning button — amber-informational, distinct from danger
export const WarningButton: Component<ButtonDataProps> = createButton({
  variant: "warning",
});

// Ghost button — default size
export const GhostButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
});

// Outlined button — transparent fill, accent border + text
export const OutlinedButton: Component<ButtonDataProps> = createButton({
  variant: "outlined",
});

// Text button — link-like, no border or fill
export const TextButton: Component<ButtonDataProps> = createButton({
  variant: "text",
});

// Icon-only button — square 1.4rem, accent-colored icon
export const IconOnlyButton: Component<ButtonDataProps> = createButton({
  variant: "icon-only",
});

// Bar icon button — the icon-only button of an app's top bar: the same box,
// radius, ink and hover as NotificationCenter's bell, from one shared rule
// (src/internal/style/barButton.css). Pass a `md` Icon as the child and an
// `aria-label`; `BarTooltipIconButton` does both. Consumer: TopBarActions
// (thorcasting's top bar, owner 2026-12-21: "The button should match").
export const BarIconButton: Component<ButtonDataProps> = createButton({
  class: "sui-bar-button sui-bar-button--icon",
});

// Small primary button — compact primary action
export const SmallPrimaryButton: Component<ButtonDataProps> = createButton({
  variant: "primary",
  size: "sm",
});

// Small button — compact, no variant baked. `tone` (accent/outline/muted) is a
// runtime data prop (not stripped), so callers select tone per instance.
export const SmallButton: Component<ButtonDataProps> = createButton({
  size: "sm",
});

// Small danger button — compact destructive action
export const SmallDangerButton: Component<ButtonDataProps> = createButton({
  variant: "danger",
  size: "sm",
});

// Small ghost button — compact subtle action
export const SmallGhostButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
});

// Small outlined button — compact mid-emphasis action (accent border + text)
export const SmallOutlinedButton: Component<ButtonDataProps> = createButton({
  variant: "outlined",
  size: "sm",
});

// Small quiet button — a secondary affordance that stays out of the way until
// hovered or focused (TieableRankList's = tie / ≠ untie).
export const SmallQuietButton: Component<ButtonDataProps> = createButton({
  variant: "quiet",
  size: "sm",
});

// Quiet danger button — Delete that stays muted until hovered or focused, then
// turns red (the config-form guideline). Same box as DangerButton.
export const QuietDangerButton: Component<ButtonDataProps> = createButton({
  variant: "quiet-danger",
});

// Small quiet danger button — compact twin of QuietDangerButton
export const SmallQuietDangerButton: Component<ButtonDataProps> = createButton({
  variant: "quiet-danger",
  size: "sm",
});

// Small warning button — compact amber caution action (not destructive)
export const SmallWarningButton: Component<ButtonDataProps> = createButton({
  variant: "warning",
  size: "sm",
});

// Large primary button — prominent primary action
export const LargePrimaryButton: Component<ButtonDataProps> = createButton({
  variant: "primary",
  size: "lg",
});

// Pressable label button — a NAME that is also the select control: the button
// stripped back to its own text, taking the accent when `active`. Pass
// `aria-pressed` at the call site (it is a toggle, not a command) and
// `data-struck` for a name that is struck through. For the label above an
// instrument in a row of them, where the name IS the thing you click to pin
// it — see MutationSliders.
export const PressableLabelButton: Component<ButtonDataProps> = createButton({
  variant: "plain-label",
});

// Row name button — the name of a two-line payroll row, pressed to rename it.
// A `PressableLabelButton` with no line box of its own round the text, so a
// name that turns into plain text (a removed role) stays on the same pixel,
// and a long name ends in an ellipsis. The name reads as written in every
// theme.
export const RowNameButton: Component<ButtonDataProps> = createButton({
  variant: "plain-label",
  fill: true,
  casing: "normal",
});

// Name button — a name in a row or a tree that selects what it names. As
// `RowNameButton`, but only as wide as its text, so that the rest of the row
// keeps its own click. A long name wraps: in a narrow column it must not push
// the row's buttons out. First use: AssemblyTree.
export const NameButton: Component<ButtonDataProps> = createButton({
  variant: "plain-label",
  casing: "normal",
  wraps: true,
});

// Round disclosure button — a tinted circle that opens a row: 24px, and 32px on
// a touch screen (Button.css). Give it one `chevron-right` Icon
// (`variant="solid"`, the bold one), an "Open X" / "Close X" `aria-label` and
// `aria-expanded`; the chevron turns down while the row is open. First use: a
// group's two-line payroll row (StackedGroupPayRow).
export const RoundDisclosureButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  hit: true,
  class: "sui-btn--round-disclosure",
});

// Glyph-slot ghost button — a compact ghost action whose BOX IS PINNED (24px,
// line-height 1), so the several glyphs it may hold cannot change its height.
// Measured in the browser: a text glyph and an `Icon` span gave button heights
// 1px apart, and that pixel moved the whole column the moment the state
// changed. A fixed box makes the states interchangeable by construction rather
// than by coincidence of font metrics.
export const GlyphSlotGhostButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  style: { height: "24px", "line-height": "1" },
});

// Count-slot ghost button — the 18×18 glyph button beside a dial card's head
// count (a role's split button, the approved payroll prototype, version 82,
// owner 2026-12-02): as tall as the count row, so it never moves the row.
export const CountSlotGhostButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  style: {
    width: "18px",
    height: "18px",
    "min-width": "18px",
    padding: "0",
    "line-height": "1",
  },
});

// Reserved glyph slot — a `GlyphSlotGhostButton` that HOLDS ITS SPACE AND DOES
// NOTHING (`visibility: hidden`). For the state where the consumer supplied no
// action: removing the button would shorten the column and move every
// neighbour, and `visibility` (unlike `display: none`) keeps the box while
// taking the node out of the accessibility tree and out of the tab order, so a
// reserved button is not a focus trap.
export const ReservedGlyphSlotButton: Component<ButtonDataProps> =
  createButton({
    variant: "ghost",
    size: "sm",
    style: { height: "24px", "line-height": "1", visibility: "hidden" },
  });

// Disclosure button — the chevron of a collapsible row: a ghost button with
// no padding and no border, 24px tall, so it is exactly as wide as its glyph
// and the chevron meets its container's content edge. The box is pinned for
// the same reason as `GlyphSlotGhostButton`: a glyph change must not move the
// row. Pass `aria-expanded`, an "Expand X" / "Collapse X" `aria-label`, and
// the chevron Icon as the child. See TreeTable.
export const DisclosureButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  style: {
    padding: "0",
    "border-width": "0",
    "min-width": "0",
    height: "24px",
    "line-height": "1",
  },
});

// Reserved disclosure slot — a `DisclosureButton` that HOLDS ITS SPACE AND
// DOES NOTHING (`visibility: hidden`), for a row with nothing to disclose, so
// its label lines up with its siblings'. As with `ReservedGlyphSlotButton`,
// `visibility` keeps the box while taking the node out of the accessibility
// tree and the tab order. Give it the same glyph as the real button.
export const ReservedDisclosureButton: Component<ButtonDataProps> =
  createButton({
    variant: "ghost",
    size: "sm",
    style: {
      padding: "0",
      "border-width": "0",
      "min-width": "0",
      height: "24px",
      "line-height": "1",
      visibility: "hidden",
    },
  });

// Field-height ghost button — a small ghost button whose BOX IS PINNED to the
// small number field's 29px (ThemedNumberInput `size="sm"`: 1px border + 5px
// padding + a 17px line + 5px + 1px), so a button and a field stacked in
// neighbouring columns end on the same pixel row whatever a theme's border or
// font metrics. Unpinned, `--sm` is 12px of padding plus the theme's border
// plus a `normal` line box, which is 29px only by coincidence. First use: a
// role's read-only count above its members' count fields (WeightedGroupCard),
// where a pixel here moves every track below it.
export const FieldHeightGhostButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  style: { height: "29px", "line-height": "1" },
});

// Round icon button — a 30px circle with a thin outline holding one Icon: the
// Reset and Remove pair under a dial (the payroll role-card mockup,
// 2026-11-30). Pinned box, so the glyph it holds cannot change its size.
// Pass an `aria-label` and a `title`; it has no text of its own.
export const RoundIconButton: Component<ButtonDataProps> = createButton({
  variant: "outlined",
  size: "sm",
  style: {
    width: "30px",
    height: "30px",
    "min-width": "30px",
    padding: "0",
    "border-radius": "50%",
    "line-height": "1",
  },
});

// Tonal step button — a 24px circle (a 32px hit area for a mouse) in the secondary container holding one
// Icon: the − and + of a head count in a payroll row (Material 3 tonal icon
// button, the Scenarios prototype, 2026-12-18). Pinned box. Pass an
// `aria-label`; it has no text of its own.
export const TonalStepButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  // A 32px hit area round the 24px circle (stacked PayRow, 2026-12-18).
  hit: true,
  style: {
    width: "24px",
    height: "24px",
    "min-width": "24px",
    padding: "0",
    "border-radius": "50%",
    "line-height": "1",
    // A container on the secondary container sets --sui-tonal-step-bg (a
    // changed PayRow), so the button steps a tone and stays visible.
    background: "var(--sui-tonal-step-bg, var(--sui-secondary-container, var(--sui-bg-elevated)))",
    color: "var(--sui-on-secondary-container, var(--sui-text-primary))",
  },
});

// Reserved round icon slot — a `RoundIconButton` that HOLDS ITS SPACE AND DOES
// NOTHING (`visibility: hidden`), for a dial whose consumer supplied no
// action, so every footer in a card is the same height.
export const ReservedRoundIconButton: Component<ButtonDataProps> =
  createButton({
    variant: "outlined",
    size: "sm",
    style: {
      width: "30px",
      height: "30px",
      "min-width": "30px",
      padding: "0",
      "border-radius": "50%",
      "line-height": "1",
      visibility: "hidden",
    },
  });

// Edge round button — a 26px round button that sits ON the right edge of the
// positioned box it is in, half outside it (`right: -14px`, `top: 10px`), with
// a solid surface so the edge line it crosses stops at its rim. The role
// card's roll-out chevron (the payroll role-card mockup, 2026-11-30). The box
// must be positioned (`DialStack` is). Pass `aria-expanded` and an
// "Roll out X" / "Roll up X" `aria-label`, and the chevron Icon as the child.
export const EdgeRoundButton: Component<ButtonDataProps> = createButton({
  variant: "outlined",
  size: "sm",
  style: {
    position: "absolute",
    top: "10px",
    right: "-14px",
    "z-index": "1",
    width: "26px",
    height: "26px",
    "min-width": "26px",
    padding: "0",
    "border-radius": "50%",
    "line-height": "1",
    background: "var(--sui-bg-primary)",
  },
});

// Column toggle button — a ghost button behind a group column's content, with
// its glyph (a chevron in a folder tab) on the column's right side: a group
// column that rolls its roles out (the approved payroll prototype, owner
// 2026-12-02). The column must carry `data-pass-through` (Button.css): then a
// press on the column's text reaches this button while its own controls keep
// theirs. Pass `aria-expanded`, a "Roll out X" / "Roll up X" `aria-label`, and
// the chevron Icon in its folder tab as the child.
//
// THE PRESS AREA REACHES THE CARD'S BORDER: it runs `STRIP_CARD_PADDING` past
// the column on every side, with the card's inner radius. This one is a CLOSED
// group's: the column is the whole card. `OpenColumnToggleButton` is an open
// group's. HOVER AND FOCUS FILL NOTHING (group look 9, prototype v179, owner
// 2026-12-03): only the folder tab round the chevron lights up (Button.css,
// `sui-btn--column-toggle`).
export const ColumnToggleButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  class: "sui-btn--cover sui-btn--column-toggle",
  style: {
    position: "absolute",
    inset: `${-STRIP_CARD_PADDING}px`,
    "z-index": "-1",
    padding: "0",
    "border-width": "0",
    "border-radius": STRIP_INNER_CORNER,
    "min-width": "0",
  },
});

// OpenColumnToggleButton — an OPEN group's `ColumnToggleButton`: its press
// area reaches the card's border on the top, bottom and left, and stops at the
// dashed line after the group column, with square right corners.
export const OpenColumnToggleButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  class: "sui-btn--cover sui-btn--column-toggle",
  style: {
    position: "absolute",
    top: `${-STRIP_CARD_PADDING}px`,
    bottom: `${-STRIP_CARD_PADDING}px`,
    left: `${-STRIP_CARD_PADDING}px`,
    right: "0",
    "z-index": "-1",
    padding: "0",
    "border-width": "0",
    "border-radius": `${STRIP_INNER_CORNER} 0 0 ${STRIP_INNER_CORNER}`,
    "min-width": "0",
  },
});

// Card select button — a ghost button that COVERS the card it is in, behind
// the card's columns: the select toggle of a `SelectableDialCardSurface` (the
// approved payroll prototype, owner 2026-12-02). The card must carry
// `data-pass-through` (Button.css). Pass `aria-pressed` and a "Select X" /
// "Deselect X" `aria-label`; it has no content of its own.
export const CardSelectButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  class: "sui-btn--cover",
  style: {
    position: "absolute",
    inset: "0",
    "z-index": "-1",
    padding: "0",
    "border-width": "0",
    "border-radius": "inherit",
    "min-width": "0",
  },
});

/**
 * A full-width small outlined button in a narrow column: an add panel's
 * "Person", "Group", "Unnamed" (the payroll role-card mockup, 2026-11-30).
 * 11px, so a word fits a 40px column. The column is too narrow for a pill, so
 * it takes an item's corner.
 */
export const DialAddButton: Component<ButtonDataProps> = createButton({
  variant: "outlined",
  size: "sm",
  style: {
    width: "100%",
    "font-size": "11px",
    "line-height": "1.2",
    padding: "4px 2px",
    "border-radius": `var(--sui-item-radius, ${corner(6)})`,
    "min-width": "0",
  },
});

/**
 * A bare 22px icon in the accent colour, no border: a link that sits after a
 * name ("open Adlai's page", the payroll role-card mockup, 2026-11-30).
 */
export const LinkIconButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  style: {
    width: "22px",
    height: "22px",
    padding: "0",
    "min-width": "0",
    color: "var(--sui-accent)",
    flex: "none",
  },
});

// Row toggle — a whole row that opens and closes the detail under it (an
// expandable breakdown row). Full width, left-aligned, no box, the row's own
// text colour, 44px touch height. Pass `aria-expanded` and the row's content
// as children. See BreakdownRow.
export const RowToggleButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  casing: "normal",
  fill: true,
  style: {
    width: "100%",
    display: "block",
    "text-align": "left",
    padding: "12px 14px",
    "min-height": "44px",
    "white-space": "normal",
    border: "none",
    color: "inherit",
  },
});

// SideCountButton — the thin strip beside an open group in a `DialCardStrip`
// that shows how many cards are hidden on that side, and closes the group
// when pressed (the side count strips, owner 2026-12-03). 28px wide, the
// strip's full height, the count in the mono font, in a card's border and
// corner radius. Pass the count as the child and the words as `aria-label`.
export const SideCountButton: Component<ButtonDataProps> = createButton({
  variant: "ghost",
  size: "sm",
  casing: "normal",
  style: {
    width: "28px",
    "min-width": "28px",
    height: "100%",
    padding: "0",
    "box-sizing": "border-box",
    border: `${STRIP_CARD_BORDER}px solid var(--sui-border)`,
    "border-radius": `var(--sui-item-radius, ${corner(STRIP_CARD_RADIUS)})`,
    "font-family": "var(--sui-font-mono)",
    color: "var(--sui-text-secondary)",
  },
});
