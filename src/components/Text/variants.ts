// ============================================
// Text Curried Variants — Depth 1 (zero CSS)
// Pre-configured Text via createText() factory.
// ============================================
import type { Component } from "solid-js";
import { corner } from "../../internal/style/corner";
import { type TextDataProps, createText } from "./Text";
import { withStyle } from "./withStyle";

// Base text variants
export const TextValue = createText({ variant: "value" });
export const TextLabel = createText({ variant: "label" });
export const TextTitle = createText({ variant: "title" });
export const TextBody = createText({ variant: "body" });
export const TextUnits = createText({ variant: "units" });
export const TextSublabel = createText({ variant: "sublabel" });

/** A sublabel that keeps all its words: it wraps, also inside a parent that
 *  cuts its text to one line (an `EntityCard` detail). */
export const WrapSublabel = createText({
  variant: "sublabel",
  style: { "white-space": "normal", "overflow-wrap": "anywhere" },
});

/** The note under a step's header and above its content ("12 of 14 checked"):
 *  a sublabel on a line of its own, with a 12px gap that keeps it off the
 *  header. */
export const StepNote = createText({
  variant: "sublabel",
  as: "div",
  style: { "padding-top": "var(--sui-space-3)" },
});

/** A row name in a dense list (CompactBucketQueue): the label colour at
 *  12px, weight 500, on a 16px line. TextLabel is 16px bold, too big for a
 *  narrow pane. For a muted row, use TextSublabel (12px, muted). */
export const CompactLabel = createText({
  variant: "label",
  style: { "font-size": "12px", "font-weight": "500", "line-height": "16px" },
});

// Right-aligned sublabel — for counts/metadata in card corners
export const EndSublabel = createText({
  variant: "sublabel",
  style: { "text-align": "right" },
});

// Non-wrapping sublabel — trailing meta (icon + duration/name) that must
// stay one line while the leading text wraps
export const NoWrapSublabel = createText({
  variant: "sublabel",
  style: { "white-space": "nowrap" },
});

/** `NoWrapSublabel` for figures: every digit has one width, so a figure that
 *  changes keeps its size (the hover card's range). */
export const NoWrapFigureSublabel = createText({
  variant: "sublabel",
  style: { "white-space": "nowrap", "font-variant-numeric": "tabular-nums" },
});

// Flex-filling label — title text that grows to fill available space
export const FlexLabel = createText({ variant: "label", style: { flex: "1" } });

// Single-line title that ellipsizes when it overflows. Use inside cards/rows
// where the title can be longer than the slot. Requires a flex parent.
export const EllipsizedTitle = createText({
  variant: "label",
  style: {
    flex: "1",
    "min-width": "0",
    "white-space": "nowrap",
    overflow: "hidden",
    "text-overflow": "ellipsis",
  },
});

// Nowrap text — inline formatted values that must not break
export const NowrapBody = createText({
  variant: "body",
  as: "span",
  style: { "white-space": "nowrap" },
});

// Nowrap label — single-line `label` variant for tight indicator rows
// (e.g. service name above a status trace) where wrapping would break layout.
export const NowrapLabel = createText({
  variant: "label",
  as: "span",
  style: { "white-space": "nowrap" },
});

// Faded nowrap sublabel — for inline secondary metadata (e.g. "age" / time-since
// readouts) that should stay on one line and recede visually.
export const FadedNowrapSublabel = createText({
  variant: "sublabel",
  as: "span",
  style: { "white-space": "nowrap", opacity: "0.75" },
});

// Color-shifted body text
export const MutedBody = createText({
  variant: "body",
  color: "var(--sui-text-muted)",
});
export const AccentBody = createText({
  variant: "body",
  color: "var(--sui-accent)",
});

// ── Compact data-display variants ──
// Used for tight chip/pivot/legend/cell typography where 1rem `label` text
// is too large. Pair `ChipLabel` (the key) with `CountText` (the trailing
// count) inside a `TightSpreadRow`.

/** Small bold key text (11px / 600) — pivot cell keys, legend swatch labels, chip titles. */
export const ChipLabel = createText({
  variant: "label",
  as: "span",
  style: { "font-size": "11px", "font-weight": "600", "line-height": "1.2" },
});

/** Single-line truncating `ChipLabel` — sized to fit any flex parent that
 *  supplies a constrained width. */
export const EllipsizedChipLabel = createText({
  variant: "label",
  as: "span",
  style: {
    "font-size": "11px",
    "font-weight": "600",
    "line-height": "1.2",
    "min-width": "0",
    overflow: "hidden",
    "white-space": "nowrap",
    "text-overflow": "ellipsis",
  },
});

/** Single-line truncating label centred in a fixed-width slot whose width is
 *  set by its parent, not by the text — the diagram-node case, where the box
 *  geometry is the layout and a long label must ellipsize rather than spill
 *  past the box edge. Unlike `EllipsizedTitle` it needs no flex parent, and
 *  unlike `EllipsizedChipLabel` it is a block, so `text-overflow` actually
 *  applies. Pair it with a Tooltip carrying the full string.
 *
 *  Distinct from `EllipsizedHudCaption`, the other ellipsizing SVG-label
 *  variant: that one is uppercase and letter-spaced at 11px and inherits its
 *  colour from the callout it hangs off; this one is plain-case 12px, centred
 *  at full width inside a node box, and paints in the `label` colour. Both
 *  roles are real — see the note above `EllipsizedHudCaption`. */
export const EllipsizedNodeLabel = createText({
  variant: "label",
  as: "div",
  style: {
    display: "block",
    width: "100%",
    "font-size": "12px",
    "font-weight": "600",
    "line-height": "1.2",
    "text-align": "center",
    "min-width": "0",
    overflow: "hidden",
    "white-space": "nowrap",
    "text-overflow": "ellipsis",
  },
});

/** Small muted count/meta text (10px) — the trailing-count companion to
 *  `ChipLabel`. */
export const CountText = createText({
  variant: "sublabel",
  as: "span",
  style: { "font-size": "10px", color: "var(--sui-text-muted)" },
});

// Monospace value — for numeric readouts alongside units
export const MonoValue = createText({
  variant: "value",
  style: { "font-family": '"JetBrains Mono", "Fira Code", monospace' },
});

/** `MonoValue` sized down to sit beside a muted label in a dense row: a
 *  tile's foot of stats, a facts grid. The primary colour at 0.85rem, weight
 *  500, tabular figures, one line. `MonoValue` is a 1.5rem readout. */
export const CompactMonoValue = createText({
  variant: "value",
  style: {
    "font-family": '"JetBrains Mono", "Fira Code", monospace',
    "font-size": "0.85rem",
    "font-weight": "500",
    "font-variant-numeric": "tabular-nums",
    "white-space": "nowrap",
  },
});

// Preformatted mono dump — for JSON/debug output beneath cards
export const MonoDump = createText({
  variant: "value",
  as: "pre",
  style: {
    "font-family": '"JetBrains Mono", "Fira Code", monospace',
    "font-size": "10px",
    "white-space": "pre",
    margin: "0",
  },
});

// Mono meta text (11px monospace, muted) — panel subtitles, tiny section
// labels, footnotes beside data readouts. The library-side home for what the
// dev-only `.text-meta` showcase class provided; library components must not
// depend on that class (it doesn't exist for consumers).
export const MonoMeta = createText({
  variant: "sublabel",
  style: { "font-size": "11px", "font-family": "var(--sui-font-mono)" },
});

// ── Readout rows whose line box does NOT depend on their glyphs ──────────
// Peter, 2026-09-16: "elements that become invisible ... don't hold their
// space. That means the control moves around when you change it, which is
// really bad UX." An EXPLICIT line box is what makes two readouts in
// neighbouring columns agree: measured in the browser, an em-dash gave a line
// box 1px shorter than a five-character figure, which moved that column's
// figure and the control under it against its neighbours. One pixel is not a
// bug anybody would report, but "identical" is a promise that survives a font
// change and "within a pixel" is not.

// Steady mono value — `MonoValue` with an explicit line box, for the big
// figure in a column of instruments whose neighbours must stay level.
export const SteadyMonoValue = createText({
  variant: "value",
  style: {
    "font-family": '"JetBrains Mono", "Fira Code", monospace',
    "line-height": "1.25",
  },
});

// Steady mono meta — `MonoMeta` with an explicit line box, for the muted
// second line under a steady value.
export const SteadyMonoMeta = createText({
  variant: "sublabel",
  style: {
    "font-size": "11px",
    "font-family": "var(--sui-font-mono)",
    "line-height": "1.35",
  },
});

// Reserved mono meta — `SteadyMonoMeta` that HOLDS ITS SPACE AND SAYS NOTHING
// (`visibility: hidden`). For the state where the second line has nothing to
// report: removing the node would jump everything below it, and `visibility`
// (unlike `display: none`) keeps the box while taking the node out of the
// accessibility tree and out of the tab order. Give it a non-breaking space,
// not an empty string — an empty inline box collapses to zero height and takes
// the row with it.
export const ReservedMonoMeta = createText({
  variant: "sublabel",
  style: {
    "font-size": "11px",
    "font-family": "var(--sui-font-mono)",
    "line-height": "1.35",
    visibility: "hidden",
  },
});

// Danger-tinted body text — inline error reasons in detail panels.
export const DangerBody = createText({
  variant: "body",
  color: "var(--sui-danger)",
});

// Warning-tinted body text — inline caution notes (non-destructive).
export const WarningBody = createText({
  variant: "body",
  color: "var(--sui-warning)",
});

// Success-tinted body text — inline confirmation / healthy-state notes.
export const SuccessBody = createText({
  variant: "body",
  color: "var(--sui-success)",
});

// Highlight-tinted body text — flag a notable in-cell/inline VALUE (e.g. a
// non-zero remaining-gap count) without implying an error/caution/success
// severity. Uses `tone` (not `color`) so it stays in the shared Tone system.
export const HighlightBody = createText({
  variant: "body",
  tone: "highlight",
});

// Emphasized body — inline bold (600) accentuation inside table cells and
// labels where a word/value must stand out without changing typographic role.
export const EmphasisBody = createText({
  variant: "body",
  as: "span",
  style: { "font-weight": "600" },
});

// Accent-emphasized body — bold (600), accent-colored inline counts/values.
export const AccentEmphasisBody = createText({
  variant: "body",
  as: "span",
  color: "var(--sui-accent)",
  style: { "font-weight": "600" },
});

// Italic note — parenthetical default/fallback annotation beside a value.
export const NoteText = createText({
  variant: "sublabel",
  as: "span",
  style: { "font-style": "italic" },
});

// Vertical axis title — a chart's y-axis name and units ("Salary ($)",
// "Hours"), written bottom-to-top along the plot's left edge, the way a
// printed chart labels its y-axis. `vertical-rl` stacks the glyphs top-down
// and the 180° turn flips them to read upward; nowrap keeps the title one
// line, so its height is its text length. Curried as a Text variant rather
// than a prop on each chart: one rail serves every chart type (ChartFrame).
export const VerticalAxisTitle = createText({
  variant: "sublabel",
  as: "span",
  style: {
    "writing-mode": "vertical-rl",
    transform: "rotate(180deg)",
    "white-space": "nowrap",
  },
});

// Danger-tinted small caption — compact inline error text beside a control.
export const DangerSublabel = createText({
  variant: "sublabel",
  color: "var(--sui-danger)",
  as: "span",
});

// Uppercase section caption (secondary tone) above a table / card group.
export const CaptionLabel = createText({
  variant: "label",
  color: "var(--sui-text-secondary)",
  style: {
    "font-size": "0.9rem",
    "text-transform": "uppercase",
    "letter-spacing": "0.5px",
  },
});

// Uppercase HUD callout caption — the label at the end of a leader line in an
// SVG instrument (RateGauge). Ellipsizes, because the text is consumer-supplied
// and non-enumerated (a scenario can be called "Bookkeeping retainer ·
// Northern"), so the call site pairs it with a Tooltip carrying the full value.
// The HUD treatment is curried here, not at the call site: a caption in a
// callout column is one visual decision, and it belongs in one place.
//
// NOT the same role as `EllipsizedNodeLabel` (ruled 2026-09-16, when PR #138
// landed and the two could finally be compared side by side). This one is an
// uppercase, letter-spaced 11px `<span>` that takes `color: inherit` so it
// picks up the tone of the callout it hangs off; that one is a plain-case 12px
// `<div>` at `width: 100%` centred inside a node box, painting in the `label`
// variant's own colour. Uppercase + tracking is a visible typographic role,
// and the colour inheritance is load-bearing for SVG tone — unifying them
// would change RateGauge's render. Both stay; neither is an alias.
export const EllipsizedHudCaption = createText({
  variant: "label",
  as: "span",
  // `inherit`, not a token: a callout caption takes the tone of the callout it
  // belongs to, which its SVG parent already carries. Without this the
  // `label` variant's own `color` would paint over that inheritance.
  color: "inherit",
  style: {
    "font-size": "11px",
    "font-weight": "600",
    "line-height": "1.2",
    "text-transform": "uppercase",
    "letter-spacing": "0.5px",
    display: "block",
    "min-width": "0",
    overflow: "hidden",
    "white-space": "nowrap",
    "text-overflow": "ellipsis",
  },
});

// Uppercase accent caption — settings-style column headings.
export const AccentCaptionLabel = createText({
  variant: "label",
  color: "var(--sui-accent)",
  style: {
    "font-size": "0.85rem",
    "text-transform": "uppercase",
    "letter-spacing": "0.08em",
  },
});

// A positive tag beside a label — "Recommended" next to an answer in a
// button: 10px, bold, uppercase, letter-spaced, in the success tone. The
// tone follows the theme, so the colourblind palette paints it blue.
export const SuccessTag = createText({
  variant: "label",
  as: "span",
  color: "var(--sui-success)",
  style: {
    "font-size": "10px",
    "font-weight": "700",
    "line-height": "1.2",
    "text-transform": "uppercase",
    "letter-spacing": "0.06em",
  },
});

// Inline units — inherits font-size from parent, muted color, left margin
export const InlineUnits = createText({
  variant: "sublabel",
  style: { "font-size": "inherit", "margin-left": "4px" },
});

// Semantic headings — h1/h2/h3, all use the `title` variant for typography
// and let the consumer pick the right semantic level for their document tree.
export const PageTitle = createText({ variant: "title", as: "h1" });
/** The name of the one record a detail view is about (a vessel call, a run):
 *  `variant="title"` as an `<h2>` at 1.25rem on a 1.2 line. The title
 *  variant is 0.875rem, a section heading's size, too small to lead a view. */
export const RecordTitle = createText({
  variant: "title",
  as: "h2",
  style: { "font-size": "1.25rem", "line-height": "1.2" },
});
/** A name shown AS the page title inside a control (a title-size picker's
 *  selected name): 26px, weight 800, letter-spacing -0.01em. A `<span>`, so it
 *  can sit in a button. EditableTitle inside it takes the same type. */
export const DisplayTitleText = createText({
  variant: "title",
  style: {
    "font-size": "26px",
    "font-weight": "800",
    "letter-spacing": "-0.01em",
    "line-height": "1.15",
  },
});
export const SectionTitle = createText({ variant: "title", as: "h2" });
export const SubsectionTitle = createText({ variant: "title", as: "h3" });
export const TopicTitle = createText({ variant: "title", as: "h4" });

// Status-colored titles
export const InfoTitle = createText({
  variant: "title",
  color: "var(--sui-accent)",
});
export const WarningTitle = createText({
  variant: "title",
  color: "var(--sui-warning, #ffcc00)",
});
export const SuccessTitle = createText({
  variant: "title",
  color: "var(--sui-success)",
});
export const DangerTitle = createText({
  variant: "title",
  color: "var(--sui-danger)",
});

// Status-colored small value readouts — for compact in-cell numeric values
// where color carries compliance state. Sized down from the default value
// variant so they sit comfortably inside table rows / cards.
export const TextValueSuccessSm = createText({
  variant: "value",
  color: "var(--sui-success)",
  style: { "font-size": "0.85rem" },
});
export const TextValueDangerSm = createText({
  variant: "value",
  color: "var(--sui-danger)",
  style: { "font-size": "0.85rem" },
});

// Flag a compact in-cell value as notable (Tone vocabulary — see Text's
// `tone` prop / src/types.ts). Same size class as the Success/Danger Sm
// siblings above; uses `tone` rather than a literal `color` so the value
// stays in the shared Tone system (ruled 2026-07-17) instead of a one-off
// color string. E.g. a table's remaining-gap cell going non-zero:
// `<TextValueHighlightSm>{`${remaining} (${pct}%)`}</TextValueHighlightSm>`.
export const TextValueHighlightSm = createText({
  variant: "value",
  tone: "highlight",
  style: { "font-size": "0.85rem" },
});

// ── Dashboard / game text roles ──

/** Large score readout — 3rem, tight line-height */
export const ScoreValue = createText({
  variant: "value",
  as: "div",
  style: { "font-size": "3rem", "line-height": "1" },
});

/** Multiplier readout — primary-colored, medium size */
export const MultiplierLabel = createText({
  variant: "value",
  color: "var(--sui-accent)",
  style: { "font-size": "1.25rem" },
});

/** Monospace formula variable */
export const FormulaVar = createText({
  variant: "value",
  style: { "font-family": "ui-monospace, monospace", "font-size": "1rem" },
});

/** Centered hint/insight text */
export const HintText = createText({
  variant: "sublabel",
  style: { "text-align": "center" },
});

// Fixed-column readouts — for a column whose width is stated by its parent
// (MutationSliders' dial column). One line, tabular figures, and an ellipsis
// for anything longer than the column: the text never widens its column.
// Put the full text in `title`.
const ELLIPSIS = {
  "min-width": "0",
  "max-width": "100%",
  overflow: "hidden",
  "white-space": "nowrap",
  "text-overflow": "ellipsis",
  "font-variant-numeric": "tabular-nums",
} as const;

export const EllipsisLabel = createText({
  variant: "label",
  as: "span",
  style: { ...ELLIPSIS, display: "inline-block", "vertical-align": "bottom" },
});

/** A row's name in a dense list (PayRow): 13px semibold on one line,
 *  ellipsised inside whatever width its slot leaves it. */
const ROW_NAME = /* @__PURE__ */ withStyle(ELLIPSIS, {
  display: "block",
  "font-size": "13px",
  "font-weight": "600",
  "line-height": "18px",
} as const);
export const RowNameLabel = createText({ variant: "label", as: "span", style: ROW_NAME });

/** The person under or after a `RowNameLabel`: smaller and quieter than the name. */
export const RowPersonLabel = createText({
  variant: "label",
  as: "span",
  color: "var(--sui-text-secondary)",
  style: /* @__PURE__ */ withStyle(ROW_NAME, { "font-size": "12px", "font-weight": "400", "line-height": "16px" } as const),
});

/** What stands between and after `RowPersonLabel`s on one line (", " and " +2"): it keeps its spaces and its room. */
export const RowPersonMark = createText({
  variant: "label",
  as: "span",
  color: "var(--sui-text-secondary)",
  style: /* @__PURE__ */ withStyle(ROW_NAME, { "font-size": "12px", "font-weight": "400", "line-height": "16px", "white-space": "pre", flex: "none" } as const),
});

/** `RowNameLabel` with a line through it: a removed row's name. */
export const StruckRowNameLabel = createText({
  variant: "label",
  as: "span",
  style: /* @__PURE__ */ withStyle(ROW_NAME, { "text-decoration": "line-through" } as const),
});

export const EllipsisMonoValue = createText({
  variant: "value",
  style: {
    ...ELLIPSIS,
    "font-family": '"JetBrains Mono", "Fira Code", monospace',
    "line-height": "1.25",
  },
});

export const EllipsisMonoMeta = createText({
  variant: "sublabel",
  style: {
    ...ELLIPSIS,
    "font-size": "11px",
    "font-family": "var(--sui-font-mono)",
    "line-height": "1.35",
  },
});

/** `EllipsisMonoMeta` that holds its space and says nothing. */
export const ReservedEllipsisMonoMeta = createText({
  variant: "sublabel",
  style: {
    ...ELLIPSIS,
    "font-size": "11px",
    "font-family": "var(--sui-font-mono)",
    "line-height": "1.35",
    visibility: "hidden",
  },
});

/**
 * A read-only count in a dashed 28px box: the figure a reader cannot type
 * because it is the sum of others (a role's head count, the sum of its
 * groups). Muted mono, the same box as the count field's − N + so the two
 * line up, with the dashed border saying "not editable" (the payroll
 * role-card mockup, 2026-11-30).
 */
export const DashedCountText = createText({
  variant: "sublabel",
  as: "span",
  style: {
    display: "inline-flex",
    "align-items": "center",
    height: "28px",
    padding: "0 10px",
    border: "1px dashed var(--sui-border)",
    "border-radius": `var(--sui-field-radius, ${corner(6)})`,
    "box-sizing": "border-box",
    "font-family": "var(--sui-font-mono)",
    "font-size": "14px",
    "font-variant-numeric": "tabular-nums",
  },
});

/**
 * A dial's name: `EllipsisLabel` held to 88px, so a long name ends in "…"
 * and leaves room in its 128px column for an icon after it (the payroll
 * role-card mockup, 2026-11-30).
 */
export const DialNameLabel = createText({
  variant: "label",
  as: "span",
  style: {
    ...ELLIPSIS,
    display: "inline-block",
    "vertical-align": "bottom",
    "max-width": "88px",
  },
});

/**
 * A DERIVED head count, read-only: a group's sum of its roles' heads (the
 * approved payroll prototype, owner 2026-12-02). Plain text in the box and
 * the typography of `HeadCountInput`'s figure (79×20, mono 12px, its last
 * digit where the field's last digit sits), with no frame, no arrows and no
 * tab stop. Pass `data-lone` while the count is 1: the figure then hides
 * until its `data-reveal-host` ancestor (the dial column) is hovered or
 * holds focus, as `HeadCountInput`'s does (Text.css).
 */
export const HeadCountText = createText({
  variant: "sublabel",
  as: "span",
  class: "sui-headcount-text",
  style: {
    display: "inline-block",
    height: "20px",
    // Hugs its digits as `HeadCountInput` does (owner, 2026-12-03): the ones
    // digit 6 + 3.6px in from the right edge.
    padding: "2px 6px",
    "white-space": "nowrap",
    "box-sizing": "border-box",
    "text-align": "right",
    "font-family": "var(--sui-font-mono)",
    "font-size": "12px",
    "line-height": "16px",
    color: "var(--sui-text-secondary)",
  },
});

/**
 * A dial's name on TWO lines: centred, as typed, broken at spaces, cut with
 * "…" after the second line (the approved payroll prototype, owner 2026-12-02). Pair it
 * with a `Tooltip` holding the whole name, and a `TallNameSlotRow`.
 */
export const WrapDialNameLabel = createText({
  variant: "label",
  as: "span",
  style: {
    display: "-webkit-box",
    "-webkit-line-clamp": "2",
    "-webkit-box-orient": "vertical",
    overflow: "hidden",
    "white-space": "normal",
    // Break at spaces; inside a word only when that word alone is wider
    // than the column (`anywhere` broke "Apprentices" mid-word).
    "overflow-wrap": "break-word",
    // As typed: a pressable name sits in a button, whose uppercase,
    // tracking and size it would otherwise inherit (owner, 2026-12-02).
    "text-transform": "none",
    "letter-spacing": "normal",
    "font-size": "13px",
    "text-align": "center",
    "line-height": "16px",
    "max-width": "100%",
    "min-width": "0",
  },
});

/**
 * A muted dial name: an unnamed group's "unnamed", in italic and the
 * secondary colour so it reads as a placeholder, not a name (the payroll
 * role-card mockup, 2026-11-30). Same 88px ellipsis as `DialNameLabel`.
 */
export const AnonymousDialNameLabel = createText({
  variant: "sublabel",
  as: "span",
  style: {
    ...ELLIPSIS,
    display: "inline-block",
    "vertical-align": "bottom",
    "max-width": "88px",
    "font-style": "italic",
  },
});

/**
 * A dial's muted line of figures over its amount ("3 × $72k" over "$216k"):
 * 13px mono, tabular, cut with "…" in its column (the payroll role-card
 * mockup, 2026-11-30).
 */
const DIAL_MATH_STYLE = {
  ...ELLIPSIS,
  "max-width": "100%",
  "font-size": "13px",
  "font-family": "var(--sui-font-mono)",
  "font-variant-numeric": "tabular-nums",
  "line-height": "1.35",
} as const;

export const DialMathText = createText({ variant: "sublabel", style: DIAL_MATH_STYLE });

/** `DialMathText` that holds its line and says nothing. */
export const ReservedDialMathText = createText({
  variant: "sublabel",
  style: /* @__PURE__ */ withStyle(DIAL_MATH_STYLE, { visibility: "hidden" } as const),
});

/**
 * The words a dial shows in place of its track when it has nothing to draw
 * ("No one yet"): 13px, muted, centred (the payroll role-card mockup's empty
 * role, 2026-11-30).
 */
export const DialEmptyText = createText({
  variant: "sublabel",
  style: { "font-size": "13px", "text-align": "center" },
});

/**
 * The ONE muted line under a filling dial ("2 × $71k"): 11px mono on a 15px
 * line, cut with "…" in its column (the approved payroll prototype, version
 * 82, owner 2026-12-02). Sits in a `StripReadoutRow`.
 */
export const StripReadoutText = createText({
  variant: "sublabel",
  style: {
    ...ELLIPSIS,
    "font-size": "11px",
    "font-family": "var(--sui-font-mono)",
    "line-height": "15px",
  },
});

/**
 * A dial card's total ("$142k"): 14px bold mono on an 18px line, 6px in from
 * each side, in the primary colour (the approved payroll prototype, version
 * 82, owner 2026-12-02). The SAME figure on a role card and a group card;
 * pass `tone="warning"` when the role is off range. `SliderField
 * size="total"` is its typed twin.
 */
export const DialTotalText = createText({
  variant: "value",
  style: {
    ...ELLIPSIS,
    "font-size": "14px",
    "font-weight": "700",
    "font-family": "var(--sui-font-mono)",
    "line-height": "18px",
    padding: "0 6px",
  },
});

/** A pay scale's figure ("$160k") beside a row of dials: 12px muted mono. */
export const DialScaleText = createText({
  variant: "sublabel",
  as: "span",
  style: {
    "font-size": "12px",
    "font-family": "var(--sui-font-mono)",
    "font-variant-numeric": "tabular-nums",
    "line-height": "16px",
    "white-space": "nowrap",
  },
});

/** A setting's label (`SettingRow`): body text in the primary colour, on a real
 *  `<label>`, so a press on it reaches the control that `for` names. */
export const SettingLabelText: Component<TextDataProps & { for?: string }> =
  createText({
    variant: "body",
    as: "label",
    color: "var(--sui-text-primary)",
  });

/** `EmphasisBody` in the primary colour, for words that must stand out of the
 *  line around them. A word longer than its line breaks. */
export const PrimaryEmphasisBody = createText({
  variant: "body",
  as: "span",
  color: "var(--sui-text-primary)",
  style: { "font-weight": "600", "overflow-wrap": "anywhere" },
});

/** Technical details for a developer (`PageStatus`): small monospace that keeps
 *  its line breaks and wraps, also inside a long word. */
export const TechnicalDetailText = createText({
  variant: "body",
  as: "pre",
  style: {
    margin: "0",
    "font-family": "var(--sui-font-mono)",
    "font-size": "12px",
    "white-space": "pre-wrap",
    "overflow-wrap": "anywhere",
  },
});

/** The words of a `ConnectionBar`: body text in the primary colour. */
export const ConnectionMessageText = createText({
  variant: "body",
  color: "var(--sui-text-primary)",
});
