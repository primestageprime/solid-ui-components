// ============================================
// PayRow/columns — Composite (Depth 2)
// The frames and columns of a payroll row: module-level curried Layout
// variants, and the frame's fill for each state. No behaviour here.
// ============================================
import type { JSX } from "solid-js";
import { corner } from "../../internal/style/corner";
import { createBox, createRow, createStack } from "../Layout";
import type { DropState, Point } from "./liftState";

const FRAME = {
  width: "100%",
  "min-height": "30px",
  padding: "2px 6px 2px 10px",
  "box-sizing": "border-box",
  "border-radius": `var(--sui-item-radius, ${corner(12)})`,
  "min-width": "0",
} as const;

/** One tone off the secondary container, for what sits on a changed row. */
const STEPPED =
  "color-mix(in srgb, var(--sui-on-secondary-container, var(--sui-text-primary)) 14%, var(--sui-secondary-container, var(--sui-bg-elevated)))";

/** The row's one frame. Its fill follows the row's state through `frameStyleOf`
 *  rather than three frames swapped in and out: a swap re-parents the slider,
 *  and the browser drops a drag whose element leaves the document (the drag
 *  stuck on the first move off the saved pay). */
export const RowFrame = createRow({
  align: "center",
  gap: "xs",
  // One-line rows stand 34px apart, so a finger's area stops at the next row's
  // (internal/style/touchTarget.css). The stacked row has room for the whole area.
  style: { ...FRAME, "--sui-touch-height": "34px", "--sui-touch-top": "34px", "--sui-touch-bottom": "34px" },
});
/** The stacked layout's frame: the name, amount and heads on one line, the
 *  slider the row's whole width under them (Adlai 2026-12-18: "more room to
 *  pull on that handlebar"). */
export const StackedFrame = createStack({ gap: "xs", style: { ...FRAME, "padding-bottom": "6px" } });
export const TopLine = createRow({
  align: "center",
  gap: "xs",
  // A finger's area stops at the slider, 4px under the line.
  style: { width: "100%", "min-width": "0", "--sui-touch-bottom": "4px" },
});

/** What the frame shows: at rest, changed, or removed. */
export type PayRowFrameState = "rest" | "changed" | "struck";

export const payRowFrameStateOf = (p: { readonly struck?: boolean; readonly changed?: boolean }): PayRowFrameState =>
  p.struck ? "struck" : p.changed ? "changed" : "rest";

const TILE = "var(--sui-tile-bg, var(--sui-bg-secondary))";

const STRUCK_OPACITY = "0.55";

/** A part of a struck two-line row. The parts fade one by one, not the frame:
 *  a frame's opacity would fade the + that brings the role back. */
export const fadeOf = (faded: boolean | undefined): JSX.CSSProperties => (faded ? { opacity: STRUCK_OPACITY } : {});

/** The two-line frame's fill: as `frameStyleOf`, but a struck one fades only
 *  its own background. */
export const stackedFrameStyleOf = (state: PayRowFrameState): JSX.CSSProperties =>
  state === "struck"
    ? { background: `color-mix(in srgb, ${TILE} ${Number(STRUCK_OPACITY) * 100}%, transparent)` }
    : frameStyleOf(state);

/** The frame's fill (and, when changed, the tone the track and steppers take). */
export const frameStyleOf = (state: PayRowFrameState): JSX.CSSProperties =>
  state === "changed"
    ? {
        background: "var(--sui-secondary-container, rgba(var(--sui-accent-rgb), 0.12))",
        // The track's rest and the − + step a tone off the row's own fill.
        "--sui-pay-slider-rest-on": STEPPED,
        "--sui-tonal-step-bg": STEPPED,
      }
    : state === "struck"
      ? { background: TILE, opacity: STRUCK_OPACITY }
      : { background: TILE };

/** A lifted role's row, left in its place. */
export const LIFTED_ROW: JSX.CSSProperties = { opacity: "0.4" };

/** A group's row while a role is lifted. The outline takes no room, so no row
 *  moves: dashed on each group that can take the role, solid and tinted on the
 *  one under the pointer. */
export const dropStyleOf = (drop: DropState): JSX.CSSProperties =>
  drop === "none"
    ? {}
    : drop === "open"
      ? { outline: "2px dashed var(--sui-accent)", "outline-offset": "-2px" }
      : {
          outline: "2px solid var(--sui-accent)",
          "outline-offset": "-2px",
          background: `color-mix(in srgb, var(--sui-accent) 22%, ${TILE})`,
        };

/** Holds the copy of a lifted row, over everything (as the menus, 1100). The
 *  pointer goes through it to the group under it. */
export const LiftCopyBox = createBox({
  style: {
    position: "fixed",
    "z-index": "1100",
    "pointer-events": "none",
    "border-radius": `var(--sui-item-radius, ${corner(12)})`,
    background: "var(--sui-bg-primary)",
    "box-shadow": "0 8px 24px rgba(0, 0, 0, 0.35)",
  },
});
export const liftCopyStyleOf = (box: DOMRect, offset: Point): JSX.CSSProperties => ({
  left: `${box.left}px`,
  top: `${box.top}px`,
  width: `${box.width}px`,
  transform: `translate(${offset.x}px, ${offset.y}px)`,
});

const GRIP: JSX.CSSProperties = { "user-select": "none", "-webkit-user-select": "none", "-webkit-touch-callout": "none" };

/** A two-line row's name column. One that can be held (`grip`) selects no text
 *  and opens no callout on a long press. */
export const nameStyleOf = (struck: boolean | undefined, grip: "none" | "ready" | "lifted"): JSX.CSSProperties => ({
  ...fadeOf(struck),
  ...(grip === "none" ? {} : GRIP),
  ...(grip === "lifted" ? { cursor: "grabbing" } : {}),
});

// Clipped sideways only: the ⋯ keeps its whole tap height.
export const NameColumn = createRow({
  align: "center",
  style: { width: "120px", "min-width": "0", flex: "none", "overflow-x": "clip" },
});
/** A group row's name column takes its name's own width (up to 60% of the
 *  row), so "Field Technicians" reads whole; the read-only bar takes the rest.
 *  A group row has no rename and no stepper to line up with, so it need not
 *  share the role rows' 120px (prototype gap list, 2026-12-18). */
export const GroupNameColumn = createRow({
  align: "center",
  style: { flex: "0 1 auto", "min-width": "0", "max-width": "60%", overflow: "hidden" },
});
/** The two-line row's name column: the part that flexes, so the amount, the
 *  heads and the ⋯ end at the row's padding at every width, and line up
 *  between a group and its roles. A group has its round open button first.
 *  Nothing is clipped here, so the button keeps its tap area and focus ring. */
export const StackedNameColumn = createRow({
  align: "center",
  gap: "xs",
  style: { flex: "1 1 0", "min-width": "0", "--sui-touch-right": "4px" },
});
/** The name's line, and who is in the role under it. */
export const StackedNames = createStack({ style: { flex: "1 1 0", "min-width": "0", gap: "0" } });
export const StackedNameLine = createRow({ align: "center", gap: "xs", style: { "min-width": "0" } });
/** The name inside it: its own width, ellipsised when there is less room. */
export const StackedNameSlot = createBox({ style: { flex: "0 1 auto", "min-width": "0", overflow: "hidden" } });
/** A badge of at most this many letters ("New", "Selected") is always whole. */
const WHOLE_BADGE = 8;
/** The least room of a longer one. A one-line row's name column is 120px, ⋯ included. */
const BADGE_MIN = { line: "42px", stacked: "68px" } as const;
/** THE NAME AND A LONG BADGE SHARE ONE LINE, AND BOTH HAVE A LIMIT (Adlai,
 *  2026-12-25: "there probably should be a limit to both"). The badge gives up
 *  its room first, down to about 7 of its letters (3 on a one-line row). Only then the name is cut.
 *  So "CEO" stays whole beside a long badge, and a very long name still leaves
 *  a part of the badge. */
export const nameBadgeStyleOf = (label: string, layout?: "line" | "stacked"): JSX.CSSProperties =>
  label.length <= WHOLE_BADGE
    ? { flex: "none" }
    : { flex: "0 1000000 auto", "min-width": BADGE_MIN[layout ?? "line"], overflow: "hidden" };
export const NameBadgeSlot = createRow({ align: "center" });
/** The badge in that slot, and its text: cut with an ellipsis. */
export const FITTED_BADGE: JSX.CSSProperties = { "max-width": "100%", "box-sizing": "border-box" };
export const BadgeText = createBox({ style: { "min-width": "0", overflow: "hidden", "text-overflow": "ellipsis" } });
/** The name's editor inside it: all the room there is. */
export const NameEditorSlot = createBox({ style: { flex: "1 1 0", "min-width": "0" } });
/** The same when a badge follows: only the editor's own width, so the badge
 *  stays after the name. */
export const BadgedNameEditorSlot = createBox({ style: { flex: "0 1 auto", "min-width": "0" } });
/** `RowNameField`: the unseen text gives the width, and the field lies on it,
 *  4px longer (the column's gap) so the caret has room after the last letter. */
export const FieldBox = createBox({ style: { position: "relative", "min-width": "0" } });
export const FieldGhost = createBox({ style: { visibility: "hidden" } });
export const FieldOverlay = createBox({ style: { position: "absolute", inset: "0 -4px 0 0" } });
/** The name inside its column: it shrinks first, so the ⋯ always shows. */
export const NameSlot = createBox({ style: { flex: "1 1 auto", "min-width": "0", overflow: "hidden" } });
export const TrackColumn = createBox({ grow: true, style: { "min-width": "48px" } });
/** The change badge and the amount, each in a fixed slot, so a badge stands
 *  at the same x on every row whatever the amount's digits, and never
 *  touches the track (owner, 2026-12-18). Figures are tabular. */
export const AmountColumn = createRow({
  align: "center",
  gap: "xs",
  style: {
    width: "96px",
    flex: "none",
    "white-space": "nowrap",
    "padding-left": "var(--sui-space-1)",
    "box-sizing": "border-box",
    "font-variant-numeric": "tabular-nums",
  },
});
export const BadgeSlot = createRow({ align: "center", justify: "end", style: { width: "40px", flex: "none" } });
/** A two-line row's figures. */
const FIGURES_WIDTH = "94px";
/** A two-line row's heads and figures, side by side. */
export const HeadsAndFigures = createRow({ align: "center", gap: "sm", style: { flex: "none" } });
/** The amount, and under it the pay of each. Both start at one x, and the column always has room for
 *  a change, so one moves nothing (Adlai, 2026-12-31). The widest usual one ("$133k each (+39k)", 101px)
 *  runs 7px on into the empty space before the dots of the ⋮. A longer change ends in an ellipsis. */
export const StackedFigures = createStack({ style: { flex: "none", gap: "0", width: FIGURES_WIDTH, "white-space": "nowrap", "font-variant-numeric": "tabular-nums" } });
export const FigureAndChange = createRow({ align: "center", gap: "xs", style: { "min-width": "0", "margin-right": "-7px" } });
/** A figure's change. A long one ends in an ellipsis. */
export const ChangeSlot = createBox({ style: { "min-width": "0", overflow: "hidden" } });
/** "(–)", where a figure did not change: faint, so the changes stand out (Adlai, 2026-12-31). */
export const UNCHANGED: JSX.CSSProperties = { opacity: "0.35" };
/** A typed figure starts where a plain one does: `SliderField` keeps 6px before its text. */
export const TypedFigureSlot = createRow({ align: "center", style: { flex: "none", "margin-left": "-6px", "margin-right": "-6px" } });
export const FigureSlot = createRow({ align: "center", justify: "end", style: { flex: "1 1 auto", "min-width": "0" } });
export const HeadsColumn = createRow({
  align: "center",
  justify: "end",
  gap: "xs",
  // − and + stand 40px apart: 8px each side of the 24px circle meet halfway
  // (internal/style/touchTarget.css).
  style: { width: "64px", flex: "none", "--sui-touch-left": "8px", "--sui-touch-right": "8px" },
});
/** The stacked row's stepper column. The count has a slot of its own, wide
 *  enough for two 14px digits, so a second digit moves neither − nor +. A
 *  longer count runs over both sides of the slot and stays centred. */
export const StackedHeadsColumn = createRow({
  align: "center",
  justify: "between",
  // 24px each for − and +, 4px each side of the 20px slot.
  style: { width: "76px", flex: "none" },
});
/** − and + reach over the count, which takes no press. On the outer side each
 *  one stops halfway to the next control (internal/style/touchTarget.css). */
export const MinusSlot = createRow({ align: "center", style: { "--sui-touch-right": "10px" } });
export const PlusSlot = createRow({ align: "center", style: { "--sui-touch-left": "10px" } });
export const CountSlot = createRow({ align: "center", justify: "center", style: { width: "20px", flex: "none" } });
/** − the count + on one capsule, so the count belongs to its buttons. */
export const STEPPER_CAPSULE: JSX.CSSProperties = {
  "border-radius": "999px",
  background: "color-mix(in srgb, var(--sui-on-secondary-container, var(--sui-text-primary)) 9%, transparent)",
};
/** A row with no stepper (a group) shows its heads as a bare count, and a
 *  row with no typed amount shows a bare figure: each column is only as wide
 *  as its text, so the bar takes the rest (owner, 2026-12-18: "still space to
 *  the left of the headcount"). */
export const CountColumn = createRow({
  align: "center",
  justify: "end",
  style: { flex: "none" },
});
export const FigureColumn = createRow({
  align: "center",
  justify: "end",
  gap: "xs",
  style: { flex: "none", "white-space": "nowrap" },
});

/** A stepper's footprint with nothing in it: keeps a bare count in the
 *  stepper's column, centred where a role's count stands. */
export const StepperGhost = createBox({ style: { visibility: "hidden" } });

/** The stacked layout's trailing ⋯ column. The menu stands at the same x on every row, and a row with no
 *  menu keeps the space. The column is as wide as the dots need, so the figures stand up against them
 *  (Adlai, 2026-12-31). The sm trigger's 38px run over both sides and end at the row's edge: past it, a
 *  list that scrolls would also scroll sideways. */
export const MenuColumn = createRow({ align: "center", justify: "center", style: { width: "18px", flex: "none", "margin-right": "4px" } });

/** The line over a two-line list: its columns are the rows' own. */
export const HeadingsLine = createRow({ align: "center", gap: "xs", style: { width: "100%", "min-width": "0", "min-height": "24px", "padding-right": "6px", "box-sizing": "border-box" } });
export const HeadingsLead = createRow({ align: "center", style: { flex: "1 1 0", "min-width": "0", "white-space": "nowrap" } });
export const HeadsHeading = createRow({ align: "center", justify: "center", style: { width: "76px", flex: "none" } });
/** The actions stand at its end. With no heading they may run over the empty heading before it. */
export const FiguresHeading = createRow({ align: "center", justify: "end", gap: "xs", style: { width: FIGURES_WIDTH, flex: "none", "white-space": "nowrap" } });
export const HeadingText = createBox({ style: { flex: "none", "margin-right": "auto" } });

/** The list of rows: 4px apart, scrolling inside its own frame when it must. */
export const ListStack = createStack({
  gap: "xs",
  style: { "min-height": "0", "overflow-y": "auto", flex: "1 1 auto" },
});
/** An open group's roles: the same 4px apart, set in 14px under the group row. */
export const IndentStack = createStack({ gap: "xs", style: { "padding-left": "14px" } });
/** Who is in a role: the width that the names have. */
export const PeopleSlot = createBox({ style: { width: "100%", "min-width": "0", overflow: "hidden" } });
/** The same while one is renamed: it cuts nothing off, so the field's focus outline shows. */
export const PeopleEditorSlot = createBox({ style: { width: "100%", "min-width": "0" } });
/** The names as buttons: they stand as the plain line's letters do. */
export const PeopleLine = createRow({ align: "center", style: { gap: "0", "min-width": "0" } });
/** One of them: its own width, cut short when even one name has no room. */
export const PersonSlot = createBox({ style: { flex: "0 1 auto", "min-width": "0" } });
