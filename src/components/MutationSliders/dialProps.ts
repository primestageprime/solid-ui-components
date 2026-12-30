// ============================================
// MutationDial's props — split out of dial.tsx (2026-12-02) to keep that file
// under the 500-line limit. Only the type lives here.
// ============================================
import type { JSX } from "@solidjs/web";
import type { Domain, Entity } from "../MarkedSlider/geometry";
import type { ResolvedLabels } from "./labels";
import type { ReadoutMode } from "./readouts";

export interface MutationDialProps {
  /** The entity this dial draws. */
  entity: Entity;
  /** The shared track every dial in the row is on. */
  domain: Domain;
  /** The height to draw at, in px — already floored by the row. */
  height: number;
  /** The consumer's unit. */
  format: (value: number) => string;
  /** Every word the dial says on the consumer's behalf, already resolved. */
  labels: ResolvedLabels;
  /** Where the figures go. Default `"stacked"` — see readouts.ts. */
  readout?: ReadoutMode;
  /** The grid emitted values land on, or `undefined` for a continuous drag. */
  snap?: number;
  /** What a POINTER drag moves by — Kobalte's own `step`. */
  dragStep: number;
  /** What one ARROW KEY moves by. Ten of these for a page key. */
  keyStep: number;
  /** Whether the name reads as selected. */
  selected: boolean;
  /**
   * The name was clicked. Omitted, the name is plain text, not a toggle — a
   * role group's aggregate dial never joins the selection.
   */
  onSelect?: () => void;
  /**
   * A control right after the name, on the name's line: a group's split
   * icon, a person's link to their page. The name shrinks with "…" to leave
   * it room. Omitted, the name stands alone.
   */
  headerAction?: JSX.Element;
  /**
   * A control on the column's right EDGE, near its top: a role's roll-out
   * chevron (`EdgeRoundButton`, which places itself there). Omitted, nothing.
   */
  edgeAction?: JSX.Element;
  /**
   * `"anonymous"`: the name is a placeholder ("unnamed"), drawn in muted
   * italic so it does not read as a name. Omitted, a plain name.
   */
  nameTone?: "anonymous";
  /**
   * True: a dashed rule on the column's right, for the summary column of a
   * card whose own columns follow it (a role rolled out).
   */
  ruled?: boolean;
  /**
   * A role column inside an OPEN group card (the group open animation, owner
   * 2026-12-03): a darker fill (`--sui-bg-deep`) that reaches the card's
   * border top and bottom, and, for every column but the first (`"next"`), a
   * faint dashed rule on its left. The column keeps its width. Pass
   * `i === 0 ? "first" : "next"` for the role columns of a group card; leave
   * it out anywhere else.
   */
  strip?: "first" | "next";
  /**
   * Words in place of the dial when there is nothing to draw ("No one yet",
   * a role with no members). The column keeps its height.
   */
  empty?: string;
  /**
   * A muted line UNDER the name: a group's spread ("avg · $40K–$60K") or a
   * group-of-one's person. `""` holds the line empty, so every dial in a
   * grouped row is the same height; omitted, there is no line at all.
   */
  note?: string;
  /**
   * The footer is a lone Reset, with no Delete: a collapsed role group's
   * footer. Needs `onReset`.
   */
  resetOnly?: boolean;
  /**
   * Whether Reset has anything to undo, when the dial's own two amounts
   * cannot say — a group whose mean is back on its old mean can still hold
   * members that moved. Omitted, the dial decides from its own amounts.
   */
  changed?: boolean;
  /**
   * A range cap was pressed (MarkedSlider `onRangeEdge`): the top (`"max"`)
   * or bottom (`"min"`) of the range box, to edit that end. Omitted, no caps.
   */
  onRangeEdge?: (edge: "min" | "max") => void;
  /** The dial's box was measured — every dial in a row shares one height. */
  onMeasure: (height: number) => void;
  /** A pointer went down on the dial: a drag starts (MarkedSlider). */
  onDragStart?: () => void;
  /** An intermediate value. Already settled onto range + grid. */
  onMove: (value: number) => void;
  /** A COMMITTED value — a released pointer, or one arrow key. */
  onCommit: (value: number) => void;
  /** The footer's action on a present entity. Omitted, no ⊗ is drawn. */
  onRemove?: () => void;
  /** The footer's action on a removed entity. Omitted, no ↺ is drawn. */
  onRestore?: () => void;
  /**
   * A figure was TYPED into the amount and committed. Supplied, the amount
   * under the dial is an editable field; omitted, it is the static readout it
   * always was. The raw text goes up — parsing belongs to the row.
   */
  onType?: (text: string) => void;
  /**
   * The footer's RESET on a present entity: put it back where it started.
   * Supplied together with `onRemove`, the footer becomes a split pair —
   * Reset | Delete — instead of the single ⊗. Omitted, the footer is exactly
   * the one slot it always was.
   */
  onReset?: () => void;
  /**
   * The name wraps to TWO lines (cut with "…" after the second) on a 36px
   * name line, and shows whole in a Tooltip (the approved payroll prototype,
   * owner 2026-12-02). Omitted, one line cut with "…", whole in `title`.
   */
  nameWrap?: boolean;
  /**
   * How many 16px lines the name row takes in a FILLING column (`fill`):
   * every card in a `DialCardStrip` takes the same one (`DialStripView`'s
   * `nameLines`), so the dials share one top. Default 2 with `nameWrap`,
   * else 1. Ignored without `fill`.
   */
  nameLines?: 1 | 2;
  /**
   * The WHOLE COLUMN is a roll-out toggle (a group column, the approved
   * payroll prototype, owner 2026-12-02): a press anywhere on it that is not
   * one of its own controls calls this; hover lights the column, and a small
   * chevron sits centred at its right edge. Omitted, no toggle.
   */
  onToggle?: () => void;
  /** Whether the toggle is open: the chevron turns and `aria-expanded`. */
  expanded?: boolean;
  /**
   * The column FILLS its card's height (the approved payroll prototype,
   * owner 2026-12-02): the dial takes the height the column leaves and is
   * drawn at its own measured height, so the rows from the readout down sit
   * at the bottom. `height` is then only the first frame's. Omitted, the
   * column is as tall as its parts and the dial is drawn at `height`.
   */
  fill?: boolean;
  /**
   * The big figure, ALREADY FORMATTED, when it is not `format(value)`: a
   * role's yearly total (heads × pay, the approved payroll prototype, owner
   * 2026-12-02). It is also what the field shows to edit, and what `onType`
   * gets back is the typed total — the consumer divides by heads. The thumb's
   * hover text and the delta stay per unit. Omitted, `format(value)`.
   */
  amount?: string;
  /**
   * A control beside the count (`subheader`), shown only while the pointer is
   * over the column or focus is inside it: a role's split button (the
   * approved payroll prototype, owner 2026-12-02). It holds its space while
   * hidden. Omitted, the count line is what it always was.
   */
  countAction?: JSX.Element;
  /**
   * The ✎ details action (owner, 2026-12-02): supplied, the footer is
   * ⟳ Reset | ✎ Details instead of Reset | Remove — a role whose remove lives
   * in its details dialog. Omitted, the footer is what it always was.
   */
  onDetails?: () => void;
  /**
   * A third footer control after ✎ Details, a `RoundIconButton` (owner,
   * 2026-12-04, Adlai: "Yes, match prototype" — the payroll prototype's role
   * change button sits in the footer beside Reset and Details, always shown).
   * Drawn only with `onDetails`, on an entity that is not removed. Omitted,
   * the footer is what it always was.
   */
  footerAction?: JSX.Element;
  /**
   * The link button was pressed. Omitted, the column has no link slot at all
   * and is exactly the shape it always was.
   */
  onLink?: () => void;
  /** Whether this dial is in the row's link group (of two or more). */
  linked?: boolean;
  /**
   * The dial shows a value and cannot be moved: a group whose amount is what
   * its members come to (WeightedGroupCard). Keys and drags move nothing.
   */
  readOnly?: boolean;
  /**
   * The name is a COMMAND rather than a toggle: pressing it does `act`, and
   * `label` is the button's accessible name ("Edit range for Carpenters").
   * Ignored when `onSelect` is given — one name, one job.
   */
  nameAction?: { readonly label: string; readonly act: () => void };
  /**
   * An editor IN PLACE OF the name text, in the name row (Peter, 2026-12-02):
   * a rename, as a `DialNameInput` (a role) or `StrongDialNameInput` (a
   * group). It takes the name's spot and size, so the count under it never
   * moves or hides. What Enter, Escape and blur do is the consumer's. Omitted
   * or `null`, the name.
   */
  nameEditor?: JSX.Element | null;
  /**
   * The count on its own 28px line under the name (and under `note`): a
   * group's `CountInput100` (− N +), or a role's `DashedCountText`. Pass
   * `null` to hold the line empty, so a column with no count starts its dial
   * on the same line as its neighbours; omitted, there is no line.
   */
  subheader?: JSX.Element | null;
  /**
   * The consumer's own muted lines ABOVE the amount, one per `\n`: "3 ×
   * $72K\n$216K". The first is joined after anything the readout already
   * says there ("New · 1 × $60K"). Pass the same number of lines on every
   * column of a card (a blank line holds its space) so the amounts line up.
   */
  footnote?: string;
  /**
   * A small status mark on a line of its own under the amount: an "Off range"
   * badge. `null` holds the line empty, so every dial in a card is the same
   * height whether or not its badge shows; omitted, there is no line at all.
   */
  flag?: JSX.Element | null;
  /**
   * What changed AT the change date in view (the payroll change marks, owner
   * 2026-12-03). Omitted, nothing is marked. A raise or a cut needs no mark
   * here: the dial's band shows it. A removal needs none either: a removed
   * entity (`value: null`) fades, and its name is struck.
   */
  mark?: DialMark;
}

/** The change marks of one dial column (`MutationDialProps.mark`). */
export interface DialMark {
  /**
   * The entity is NEW at the change date: a new role, a promotion, a new
   * group. A "+" badge sits centred on the card's top border, and `tip` is
   * its hover text ("New role on Jan 5, 2027"). `frame` says what turns the
   * change colour:
   * - `"card"`: the card's own border. Use it for a column that stands
   *   directly in its card (a role card, a group card).
   * - `"strip"`: a square frame down this column only, from the card's top
   *   border to its bottom border. Use it for a role inside an open group.
   * A new entity has no earlier pay: give its entity `old: null`, so the dial
   * draws no raise or cut band.
   */
  fresh?: { readonly tip: string; readonly frame: "card" | "strip" };
  /**
   * The entity existed before the change date, but its shape changed AT it: a
   * role card that a split turned into a group card. The card's own border
   * turns the change colour, as `fresh` with `frame: "card"` does, but no "+"
   * badge shows. `tip` is the column's accessible description ("Split into a
   * group on Jan 5, 2027"). `fresh` wins when both are given.
   *
   * Rule #2 approval: Adlai, 2026-12-04, asked to approve `reshaped: { tip }`
   * for "border, no +", answered "B, then build the seed command".
   */
  reshaped?: { readonly tip: string };
  /**
   * The net head-count change at the change date, for an entity that existed
   * before it. The count gets a frame in the change colour and a filled badge
   * ("+", "−" for one; "+3", "−3" for more): an increase on the count's
   * top-left corner, a decrease on its bottom-left corner. `0` marks nothing.
   * `tip` is the badge's hover text ("Heads 2 → 3 on Jan 5, 2027").
   */
  heads?: { readonly delta: number; readonly tip: string };
}

