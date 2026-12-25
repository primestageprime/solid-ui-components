// ============================================
// RateGauge geometry — pure, headless, no SVG node, no Solid.
//
// Lowercase filename ON PURPOSE (same disposition as BandRail/bands.tsx):
// `isEntryPath` in scripts/render-coverage.mjs matches any PascalCase `.tsx`
// under src/components/, so a `Geometry.tsx` here would register as a new
// component owing its own depth header and its own showcase.
//
// EVERY number the gauge paints is decided in this file, so the whole shape is
// readable as a table without a browser (geometry.test.ts prints one). The
// component does nothing but hand these strings and points to the DOM.
//
// Conventions, fixed here once so nothing downstream re-decides them:
//
//   • Angles are MATH convention in degrees — 0 at 3 o'clock, positive
//     counter-clockwise (up the screen), negative clockwise (down). The
//     y-inversion SVG needs happens in exactly ONE place, `pointAt`.
//   • The gauge does NO arithmetic on the consumer's values beyond geometry
//     and the delta it is asked to announce. It never formats (every
//     formatter is the consumer's) and it never snaps a value to anything.
//   • The zone split is the angle of ZERO, derived via `angleFor(domain, 0)`,
//     not a hardcoded horizontal. For a symmetric domain those are the same
//     number; for an asymmetric one a hardcoded horizontal would draw a
//     "zero" line that is not at zero.
// ============================================
import { clamp } from "../../internal/math/clamp";
import { filter, find, flatMap, join, map, sortBy, sum } from "../../fn";

/** A value domain, mapped linearly onto [−90°, +90°]. */
export type Domain = readonly [number, number];

/** Which half of the ring a value falls in. `positive` includes zero itself. */
export type Zone = "positive" | "negative";

/**
 * The tone a band of the ring carries. `warning` appears only when the
 * consumer names a `caution` threshold — the stretch between zero and it.
 */
export type BandTone = "success" | "warning" | "danger";

/** One painted band of the ring: an angular range with a tone. */
export interface Band {
  readonly id: BandTone;
  readonly tone: BandTone;
  /** Angular extent, in math degrees, low end first. */
  readonly from: number;
  readonly to: number;
  /** `d` for the annular band. */
  readonly path: string;
  /** Whether the value's needle stands in this band. */
  readonly lit: boolean;
}

/**
 * What a callout names. `valueAndBaseline` is the collapsed row used when the
 * two needles coincide: one anchor cannot carry two leaders, and two rows
 * pointing at the same dot read as a mistake rather than as a coincidence.
 */
export type LabelId = "value" | "delta" | "baseline" | "valueAndBaseline";

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** The pivot: the arc's centre, on the left edge of a right-facing half ring. */
export interface Center {
  readonly cx: number;
  readonly cy: number;
}

/** A needle's tip plus the cap arc drawn across it. */
export interface NeedleTip extends Point {
  /** `d` for a short arc concentric with the ring, centred on the needle. */
  readonly capArc: string;
}

/**
 * One HUD callout: a terminal on the dial, an elbowed leader out to a shared
 * label column, and the row the label sits on.
 */
export interface Callout {
  readonly id: LabelId;
  /** The point on the dial the callout names. Carries the terminal mark. */
  readonly anchor: Point;
  /** Angle of the anchor, in math degrees — the stub runs out along it. */
  readonly angle: number;
  /** How far past the anchor the radial stub runs. */
  readonly stub: number;
  /** Where the row WANTED to sit: the stub's end, before any spacing. */
  readonly naturalY: number;
  /** Where the row actually sits, after the spacing pass. */
  readonly y: number;
  /** x of the shared label column — where the horizontal run ends. */
  readonly labelX: number;
  /** Where the label text starts, just past the column's tick. */
  readonly textX: number;
  /** The leader's corners, anchor first. Tests read these; the path is built from them. */
  readonly points: readonly Point[];
  /** `d` for the leader, built from `points`. */
  readonly leader: string;
  /** How many lines of text this callout carries. */
  readonly lines: number;
  /**
   * The text baseline of each line, stacked so the block is centred on the
   * row — which is what keeps the leader pointing at the middle of the words
   * rather than at the first of them.
   */
  readonly lineY: readonly number[];
  /**
   * Whether to draw the terminal dot. False when the dot would sit on top of
   * a mark it does not name — see `dotIsClear`.
   */
  readonly showDot: boolean;
}

// ── the canvas ───────────────────────────────────────────────────────────────
// The viewBox is CUT TO THE CONTENT, not the other way round.
//
// It used to be a generous fixed rectangle with the dial parked inside it, and
// with `xMidYMid meet` every unit of that padding was a unit the dial did not
// get: a 540×850 card spent its width on empty margin and drew a small ring in
// the middle of it. Every edge below is now derived from something actually
// drawn, so scaling the gauge to a box scales the DIAL to that box.
//
// The radii are unchanged — they are the instrument's proportions, and the
// callout, brace and dot rules all key off them rather than off the viewBox.

/** Breathing room outside the drawn content, on every edge. */
const CANVAS_MARGIN = 4;
/** How far left of the label column every leader levels out. */
const ELBOW_INSET = 10;

/**
 * The DIAL scales with its box; the ANNOTATION does not.
 *
 * Two families of number live in this file and they behave differently under
 * resizing. The dial's radii are the instrument — the ring, the needles, the
 * sector, the brace circle — and they are proportions, so they scale together
 * and the gauge keeps its shape at any size. Everything laid ON the dial to
 * explain it — label text, stroke widths, terminal dots, the stub a leader
 * runs out along, the row pitch, the cusp's depth — is annotation, measured in
 * something close to CSS pixels, and it must NOT scale: a gauge four times the
 * size wants the same 11px labels, not 44px ones.
 *
 * That split is the whole reason the viewBox is set to the host's box at one
 * unit per pixel when a size is imposed. A single fixed viewBox scaled to fit
 * would magnify the annotation along with the dial, which is exactly the
 * complaint this answers.
 *
 * `RING_OUTER` and its siblings below are the DEFAULT sizes — the dial a gauge
 * draws when nothing imposes a size on it. `metricsFor` scales them.
 */
export const RING_INNER = 48;
export const RING_OUTER = 64;
/** The smallest dial worth drawing; a box tighter than this gets it anyway. */
const MIN_RING_OUTER = 18;
/**
 * The live needle stops well short of the ring's inner edge, and the gap is
 * the point: a clock hand that touches its own dial reads as stuck to it.
 * The cap lives inside that clearance rather than hugging the band — asked
 * for in that order, and clearance wins.
 */
export const VALUE_NEEDLE_RADIUS = RING_INNER - 6;
/** Every dial radius as a fraction of the ring's outer radius. */
const RATIO = {
  inner: RING_INNER / RING_OUTER,
  value: (RING_INNER - 6) / RING_OUTER,
  baseline: (RING_INNER - 10) / RING_OUTER,
  sector: (RING_INNER - 10) / RING_OUTER,
  brace: (RING_OUTER + 10) / RING_OUTER,
} as const;
/**
 * The baseline needle stops SHORTER, and not only because it is the secondary
 * mark. It is what keeps the value's cap arc off it: the cap lives on the
 * circle at `VALUE_NEEDLE_RADIUS`, and it spans more than the angle between
 * two nearly-equal needles — at the near-baseline fixture they are 1.2° apart
 * against a 10° cap. Narrowing the cap until it cleared would make it
 * invisible, so the reference stops before the circle the cap occupies.
 */
export const BASELINE_NEEDLE_RADIUS = RING_INNER - 10;
/**
 * How far the delta sector reaches from the pivot. It stops at the baseline
 * needle's own length, so it reads as the area those two needles enclose
 * rather than as a third mark with an edge of its own.
 */
export const SECTOR_RADIUS = RING_INNER - 10;
/** The delta brace rides outside the ring; its cusp reaches further still. */
export const BRACKET_RADIUS = RING_OUTER + 10;
/**
 * How far the brace's cusp points OUTWARD from the ring at its midpoint.
 *
 * The cusp is the brace's terminal — the delta's leader leaves from its tip —
 * so this also sets where that callout is anchored. Deep enough to read as a
 * point rather than a bulge, shallow enough not to crowd the label column.
 */
export const BRACE_CUSP_DEPTH = 6;

/**
 * How far a stub runs radially past its anchor before the leader turns.
 *
 * Fixed, so every stub reads as the same gesture — it is the needle's own
 * angle continued outward, which is what ties a row to its mark.
 */
export const CALLOUT_STUB = 12;

/**
 * The furthest anything reaches from the pivot, and so what the canvas is cut
 * to.
 *
 * The TURN CIRCLE, not the ring and not even the brace's cusp: the leaders
 * carry further out than any mark they point at, and a canvas cut to the marks
 * alone would slice the tops off the leaders at the poles. That is not
 * hypothetical — cutting to the cusp first put the turn circle six units
 * outside the box and the crossing test failed immediately, because rows
 * clamped inside a box their own leaders had left.
 */
export const OUTER_EXTENT = Math.max(
  RING_OUTER,
  BRACKET_RADIUS + BRACE_CUSP_DEPTH,
  BRACKET_RADIUS + CALLOUT_STUB,
);
/**
 * Radius of the brace's end curls — about twice the stroke's own width, which
 * is what makes them read as the tight serifs of a typographic `{` rather than
 * as loose hooks. Each is a quarter-turn back toward the ring.
 */
export const BRACE_END_CURL = 2.25;
/**
 * Angular half-width of the cusp, and the floor it collapses to.
 *
 * Narrow relative to the arms, so the brace reads as two long sweeps meeting
 * at a POINT rather than as a lobe with two tails.
 */
const BRACE_CUSP_HALF_SPAN = 4.5;
const BRACE_MIN_CUSP_HALF_SPAN = 3;
/**
 * The second control point of each cusp cubic, as a fraction of the cusp's
 * depth and of its angular half-width.
 *
 * These two numbers are the tip. Each control sits well inside the apex and
 * stays on its OWN side of the apex's radial line — never across it. Staying
 * inside is what bows each side toward the arc, giving the concave flanks a
 * typographic brace has; staying on its own side is what leaves the two halves
 * arriving from opposite directions, so they meet at a point instead of
 * rolling through a lobe.
 *
 * Pushed further out, the flanks straighten and the tip blunts; pushed onto
 * the midline, the tip sharpens into a needle and the flanks lose their
 * concavity. These are the values that hold both.
 */
const CUSP_LIFT_DEPTH_FRACTION = 0.55;
const CUSP_LIFT_ANGLE_FRACTION = 0.12;
/** The shoulders stay on the brace circle, so each half leaves the arc flush. */
const CUSP_SHOULDER_ANGLE_FRACTION = 0.45;

/**
 * How far inside the two needles the brace's outermost point must stay.
 *
 * The brace annotates the span between the needles, so nothing of it may poke
 * out past them — the curls used to, which read as the brace belonging to
 * something wider than the delta it measures.
 */
const BRACE_END_MARGIN = 1;
/** The least visible arc, in degrees, worth calling an arm. */
const BRACE_MIN_ARM = 2;
/** Half the cap arc's stroke, so its radial footprint can be reasoned about. */
export const CAP_STROKE_HALF = 1.25;
/** Radius of the filled terminal dot on a callout's anchor. */
export const TERMINAL_RADIUS = 2.5;
/** The pivot dot. */
export const PIVOT_RADIUS = 4;

/**
 * Half-span of the needle's cap arc, in degrees either side of the needle.
 *
 * Narrow on purpose (Peter, 2026-09-16, reversing a widening): ~7 units of
 * chord at the cap's radius, which at small sizes reads as a straight tip
 * mark. That is fine — the geometry is a real arc, so the gauge blown up to
 * any size shows the curvature rather than having to fake it later. A cap wide
 * enough to look curved at thumbnail size is too wide at full size.
 */
export const CAP_ARC_HALF_SPAN = 5;

/** Gap between the dial's outermost mark and the label column. */
const LABEL_GAP = 9;

/**
 * The pivot. Hard against the left edge, because the ring opens to the left —
 * the D's leftmost point IS the pivot, so nothing but the margin sits left of
 * it. The dial is vertically centred on its own extent.
 */
export const CENTER: Center = {
  cx: CANVAS_MARGIN,
  cy: OUTER_EXTENT + CANVAS_MARGIN,
};

/** The canvas is exactly as tall as the dial plus its margins. */
export const VIEW_HEIGHT = (OUTER_EXTENT + CANVAS_MARGIN) * 2;

/** A host's measured box, in CSS pixels. */
export interface Box {
  readonly width: number;
  readonly height: number;
}

/**
 * Every length one reading needs, resolved against the box it is drawn in.
 *
 * The dial's radii scale; the annotation lengths are module constants and do
 * not appear here at all. Nothing downstream reads a radius from module scope,
 * which is what lets one component draw at 64 units and another at 350 with no
 * second code path.
 */
export interface Metrics {
  readonly center: Center;
  readonly ringInner: number;
  readonly ringOuter: number;
  readonly valueNeedle: number;
  readonly baselineNeedle: number;
  readonly sector: number;
  readonly brace: number;
  /** The circle every leader turns on: the brace plus one fixed stub. */
  readonly turn: number;
  readonly outerExtent: number;
  readonly labelX: number;
  readonly textX: number;
  readonly elbowX: number;
  readonly turnX: number;
  readonly labelWidth: number;
  readonly viewWidth: number;
  readonly viewHeight: number;
}

/** What a dial of this outer radius reaches, including its leaders' turn. */
const extentOf = (ringOuter: number): number =>
  Math.max(
    ringOuter,
    ringOuter * RATIO.brace + BRACE_CUSP_DEPTH,
    ringOuter * RATIO.brace + CALLOUT_STUB,
  );

/**
 * The largest dial the box can hold, or the default when no box is imposed.
 *
 * Two budgets, and the tighter one wins — the same rule `xMidYMid meet` would
 * apply, except applied to the DIAL rather than to the dial-plus-annotation.
 * Vertically the dial is centred and needs half the height; horizontally it
 * has to leave the label column and the gaps around it standing, because those
 * are fixed and cannot shrink to make room.
 */
const ringOuterFor = (box: Box | undefined, labelWidth: number): number => {
  if (box === undefined) return RING_OUTER;
  const annotation = CANVAS_MARGIN * 2 + LABEL_GAP + TEXT_GAP + labelWidth;
  const perExtent = (limit: number) =>
    (limit - CALLOUT_STUB) / RATIO.brace;
  const byWidth = perExtent(box.width - annotation);
  const byHeight = perExtent(box.height / 2 - CANVAS_MARGIN);
  return Math.max(MIN_RING_OUTER, Math.min(byWidth, byHeight));
};

/**
 * Resolve one reading's lengths.
 *
 * With a box, the viewBox IS that box at one unit per CSS pixel, so every
 * fixed length below lands at its own size on screen — an 11px label is 11px
 * whatever the dial is doing. Without one, this reproduces the tight canvas
 * exactly: the same numbers the module constants carry, so an unmeasured gauge
 * draws what it always drew.
 */
export const metricsFor = (
  box: Box | undefined,
  labels: readonly string[],
): Metrics => {
  // The DIAL is sized first, because the instrument is the thing the card is
  // for — but "sized first" must mean sized against what the column will
  // ACTUALLY need, not a pre-capped guess of it. Reserving less than the
  // words demand is not the dial ceding width, it is the dial taking width
  // the column needed and finding out only after the fact — which is exactly
  // how a measured box used to leave a callout truncated even though the box
  // had room for it (Peter, 2026-09-17, the Hourly board's collapsed
  // callout). So the box case reserves the labels' own uncapped demand, and
  // only the unmeasured default canvas — which has no box to bound it —
  // falls back to `labelColumnWidth`'s ceiling. The column still never grows
  // at the dial's expense: the final `labelWidth` below is clamped to
  // whatever the box actually leaves once the dial has taken its share.
  const wanted = wantedColumnWidth(labels);
  const sizing = box === undefined ? labelColumnWidth(labels) : wanted;
  return metricsWithRing(ringOuterFor(box, sizing), box, wanted, sizing);
};

/**
 * Every length, for a dial whose outer radius is already decided. The leader
 * layout decides it in `metricsFor`; the corner layout decides it in
 * `cornerRingFor` and draws the same dial with it.
 */
const metricsWithRing = (
  ringOuter: number,
  box: Box | undefined,
  wanted: number,
  sizing: number,
): Metrics => {
  const brace = ringOuter * RATIO.brace;
  const outerExtent = extentOf(ringOuter);
  const center = {
    cx: CANVAS_MARGIN,
    cy: box === undefined ? outerExtent + CANVAS_MARGIN : box.height / 2,
  };
  const labelX = center.cx + outerExtent + LABEL_GAP;
  const textX = labelX + TEXT_GAP;
  const labelWidth =
    box === undefined
      ? sizing
      : Math.max(
          MIN_LABEL_WIDTH,
          Math.min(wanted, box.width - textX - CANVAS_MARGIN),
        );
  return {
    center,
    ringInner: ringOuter * RATIO.inner,
    ringOuter,
    valueNeedle: ringOuter * RATIO.value,
    baselineNeedle: ringOuter * RATIO.baseline,
    sector: ringOuter * RATIO.sector,
    brace,
    turn: brace + CALLOUT_STUB,
    outerExtent,
    labelX,
    textX,
    elbowX: labelX - ELBOW_INSET,
    turnX: center.cx + brace + CALLOUT_STUB,
    labelWidth,
    viewWidth: box?.width ?? textX + labelWidth + CANVAS_MARGIN,
    viewHeight: box?.height ?? (outerExtent + CANVAS_MARGIN) * 2,
  };
};

/**
 * The label column: every leader's horizontal run ends here, and every label
 * starts just past the tick that marks it. One column is what makes the stack
 * read as a HUD callout set rather than as three unrelated pointers.
 *
 * Derived, not chosen: one gap past the dial's outermost mark.
 */
export const LABEL_X = CENTER.cx + OUTER_EXTENT + LABEL_GAP;
/** Half-height of the vertical tick that terminates a run at the column. */
export const COLUMN_TICK_HALF = 4;
/** Gap between the column tick and the first letter of the label. */
const TEXT_GAP = 6;

/**
 * Advance width of one character of label text, in viewBox units.
 *
 * The labels are 11px uppercase semibold with 0.5px of tracking, all of it
 * fixed by `RateGaugeCanvas.css`, so an estimate is honest here in a way it would
 * not be for arbitrary copy — and it keeps the canvas a pure function of its
 * inputs, which is what lets `gaugeGeometry` stay testable without a DOM.
 */
const LABEL_CHAR_WIDTH = 7.3;
/**
 * The column's floor, and the DEFAULT canvas's ceiling.
 *
 * The floor keeps a gauge whose labels are all short from cutting the column
 * to a stub the eye reads as clipped. The ceiling only matters when there is
 * no box: the value's name is the consumer's and can be any length, and on
 * the unmeasured canvas it ELLIPSIZES into this column with nothing else to
 * bound it — so a name allowed to set that canvas's width without limit
 * would both stretch the dial thin and defeat the truncation it is supposed
 * to trigger. Past the ceiling the name gives way, not the dial.
 *
 * A MEASURED box needs no such guess: the box itself is the ceiling, so
 * `metricsFor` reserves the labels' own uncapped demand for the ring budget
 * and lets the box clamp the column afterward — see the note there
 * (Peter, 2026-09-17). Applying this cap in the box case as well is exactly
 * the bug that shipped: it under-reserved for a long line-two sentence, the
 * ring grew to fill the "spare" width, and the column that was left had less
 * room than the words needed even though the box itself did not.
 */
const MIN_LABEL_WIDTH = 56;
const MAX_LABEL_WIDTH = 124;

/** How wide these strings would like the column to be, unbounded. */
const wantedColumnWidth = (texts: readonly string[]): number =>
  Math.max(
    MIN_LABEL_WIDTH,
    ...map((text: string) => text.length * LABEL_CHAR_WIDTH, texts),
  );

/**
 * How wide a label column has to be to hold these strings, on the DEFAULT
 * (unmeasured) canvas.
 *
 * Capped, because that canvas has no box to bound it and a long label
 * would otherwise squeeze the instrument to make room for words that are
 * going to ellipsize anyway. A measured box does not use this — see
 * `metricsFor`.
 */
export const labelColumnWidth = (texts: readonly string[]): number =>
  Math.min(MAX_LABEL_WIDTH, wantedColumnWidth(texts));

/**
 * Where every leader finishes turning and becomes horizontal.
 *
 * This shared gutter is what makes the crossing argument hold. Diagonals live
 * strictly LEFT of it and horizontal runs strictly right of it, so a leader
 * that is still descending can never cut across a run that has already
 * levelled out — which is exactly the crossing the fixed-pitch stack used to
 * produce. It sits clear of the longest possible stub end.
 */
/** Where a label's first letter sits on the DEFAULT canvas. */
export const TEXT_X = LABEL_X + TEXT_GAP;

/**
 * The longest callout a board's HUD sentence runs to, in characters.
 *
 * MEASURED, not chosen: the sentences these gauges carry are built to fit a HUD
 * column and the longest any board can currently produce is
 * `"$11.0k/mo below breakeven"` — 25 characters, swept over the whole rate
 * domain rather than read off one screenshot. A NAME can be any length and
 * ellipsizes (see `MAX_LABEL_WIDTH`); a SENTENCE is the component's caller
 * building a line to fit, so its length is a property of the wording and can be
 * stated.
 */
const HUD_SENTENCE_CHARS = 25;

/**
 * The width a gauge WANTS, for a layout that has to state one.
 *
 * A gauge in a measured box does not degrade gracefully into a narrow one: by
 * `metricsFor`'s rule the RING is sized against the label column's UNCAPPED
 * demand and the column is clamped to the box afterwards, so a box too narrow
 * for the words starves the dial to its `MIN_RING_OUTER` floor rather than
 * ellipsizing. That is the number a proportional layout hands it at small
 * windows, and it is why this exists.
 *
 * DERIVED, not typed in — the smallest width at which BOTH of the gauge's own
 * criteria hold: the label column is unclamped (the words do not compress) and
 * the ring reaches `RING_OUTER`, the dial it draws when nothing imposes a size
 * on it (the ring is not starved). Below it one of the two gives way; above it
 * the dial simply grows. Every term is a constant this file already decided:
 *
 *     TEXT_X (105) + HUD_SENTENCE_CHARS × LABEL_CHAR_WIDTH (182.5)
 *                  + CANVAS_MARGIN (4)  =  291.5  →  292
 *
 * Exported for a LAYOUT to bake, the way `DEFAULT_CHART_HEIGHT` is — a data
 * import, so a frame can hold an instrument to its own natural width without
 * any call site writing a pixel. It stays out of the public barrel with the
 * rest of `geometry.ts`.
 */
export const NATURAL_GAUGE_WIDTH = Math.ceil(
  TEXT_X + HUD_SENTENCE_CHARS * LABEL_CHAR_WIDTH + CANVAS_MARGIN,
);

/**
 * Where every leader stops being radial and turns: the vertical gutter at the
 * rightmost point of the turn circle.
 *
 * Together with `ELBOW_X` this is what makes "leaders never cross" a property
 * of the routing rather than a hope. Each leader is radial out to a COMMON
 * turn circle, horizontal to this gutter, diagonal to `ELBOW_X`, then
 * horizontal to the column — and each of those four bands is disjoint from the
 * others in x, so a segment of one kind can only ever meet a segment of the
 * same kind:
 *
 *   • radial stubs share a centre, so they cannot cross each other;
 *   • the horizontals are at distinct heights, so they cannot cross each other;
 *   • the diagonals all start on one vertical and end on another, with their
 *     heights in the same order at both ends, so they are nested.
 *
 * The one case that could have defeated this — a stub crossing another
 * leader's horizontal — cannot happen either: a stub at angle θ only reaches
 * as high as the turn circle at θ, and a horizontal at angle φ only reaches as
 * far left as the turn circle at φ, so an overlap in x forces φ ≥ θ while an
 * overlap in y forces φ ≤ θ. Only φ = θ satisfies both, and two callouts never
 * share an angle.
 */

/** One line of label text, and the air between one row and the next. */
export const LABEL_LINE_HEIGHT = 13;
const CALLOUT_ROW_GAP = 7;
/**
 * How many lines a callout carries.
 *
 * Every callout names something AND says where it stands relative to
 * break-even, on a second line — except the brace, whose one line already IS a
 * relative figure. This is structure, not text: geometry needs the count to
 * space the rows, and the words themselves stay the component's business.
 */
export const linesFor = (id: LabelId): number => (id === "delta" ? 1 : 2);
const MAX_CALLOUT_LINES = 2;

/**
 * Minimum distance between two label rows: a full row of lines plus a gap.
 *
 * This is the whole spacing heuristic's unit. Rows want to sit at their
 * anchor's height and are pushed apart only as far as this, so the stack stays
 * as close to the picture as legibility allows. It is DERIVED from the line
 * count rather than chosen, so adding a line to a callout opens the stack by
 * exactly one line rather than by a number somebody has to remember to update.
 */
export const CALLOUT_PITCH =
  MAX_CALLOUT_LINES * LABEL_LINE_HEIGHT + CALLOUT_ROW_GAP;
/**
 * Rows stay this far inside the viewBox, top and bottom — enough to hold half
 * a line of 11px label text clear of the edge, and no more. It was 12 against
 * a canvas with slack to spare; against one cut to its content, every unit of
 * it is a row pushed off the anchor it names.
 */
const CALLOUT_MARGIN = 8;

/** How far a row's centre must stay from the box's edge: half its block of
 *  lines, and never less than the margin a one-line row always had. */
const edgeClearance = (lines: number): number =>
  Math.max(CALLOUT_MARGIN, (lines * LABEL_LINE_HEIGHT) / 2);

const DEGREES_PER_HALF_TURN = 180;
const QUARTER_TURN = 90;

const radians = (degrees: number): number => (degrees * Math.PI) / DEGREES_PER_HALF_TURN;

/**
 * Where a value sits on the dial, in degrees.
 *
 * PIECEWISE about zero, because break-even is always the horizontal: the gain
 * half spreads [0, domainMax] over [0°, +90°] and the loss half spreads
 * [domainMin, 0] over [−90°, 0°]. Each half is linear within itself, so half
 * of the maximum is 45° whatever the minimum happens to be — but the two
 * halves need not share a scale, and on an asymmetric domain they do not.
 *
 * Clamped at both ends: a value past either end parks at its pole rather than
 * sweeping into the other half, which would read as the opposite sign.
 *
 * A half that does not exist — a domain entirely on one side of zero — is
 * treated as zero-length, so every value on that side reads as break-even
 * rather than as NaN or as a pole it never reaches. So does a zero-width
 * domain, which has no scale at all.
 */
export const angleFor = (domain: Domain, value: number): number => {
  const [low, high] = domain;
  if (high - low === 0) return 0;
  if (value >= 0) {
    return high <= 0 ? 0 : clamp(value / high, 0, 1) * QUARTER_TURN;
  }
  return low >= 0 ? 0 : -clamp(value / low, 0, 1) * QUARTER_TURN;
};

/**
 * The value the gauge actually DREW — the consumer's value, clamped.
 *
 * The delta is reported against this rather than against the raw value, so a
 * needle parked at the pole cannot announce a number the picture contradicts.
 */
export const clampedValue = (domain: Domain, value: number): number => {
  const [low, high] = domain;
  return low <= high ? clamp(value, low, high) : clamp(value, high, low);
};

/**
 * Polar to SVG. The ONLY place y is inverted: +90° is up the screen, so every
 * builder that composes this inherits one consistent sign.
 */
export const pointAt = (center: Center, radius: number, degrees: number): Point => ({
  x: center.cx + radius * Math.cos(radians(degrees)),
  y: center.cy - radius * Math.sin(radians(degrees)),
});

/**
 * Which zone a value lights. Split at the ZERO angle, not at the horizontal.
 *
 * Zero itself reads `positive`: the zero line is the floor of the upper zone,
 * so a gauge parked at zero lights steadily instead of flickering between
 * tones as the value crosses.
 */
export const zoneOf = (domain: Domain, value: number): Zone =>
  angleFor(domain, value) >= angleFor(domain, 0) ? "positive" : "negative";

/**
 * The ring's bands, in order from the bottom pole to the top.
 *
 * Without a `caution` threshold there are two, split at zero: negative below,
 * positive above. With one, the positive half splits again — the stretch from
 * zero up to that amount is positive but below what the consumer counts as
 * settled, and it takes the warning tone. This is the dial's only opinion
 * about the numbers, and it is the CONSUMER's opinion: the gauge just paints
 * where it is told to split.
 *
 * `caution` is ignored when it is absent, zero, or negative — a non-positive
 * caution threshold is not a threshold, it is a mistake, and drawing a warning
 * band below zero would contradict the negative half. It is clamped to the
 * domain like any other value, so a threshold past the top of the scale paints
 * the whole positive half as caution rather than drawing a band nobody can
 * reach.
 */
export const bandRanges = (
  domain: Domain,
  caution?: number,
): readonly { readonly tone: BandTone; readonly from: number; readonly to: number }[] => {
  const zero = angleFor(domain, 0);
  const loss = { tone: "danger" as BandTone, from: -QUARTER_TURN, to: zero };
  if (caution === undefined || caution <= 0) {
    return [loss, { tone: "success", from: zero, to: QUARTER_TURN }];
  }
  const split = angleFor(domain, caution);
  if (split <= zero) return [loss, { tone: "success", from: zero, to: QUARTER_TURN }];
  const ranges = [loss, { tone: "warning" as BandTone, from: zero, to: split }];
  // A threshold at or past the top leaves no green to draw. Emitting it anyway
  // would put a zero-length path in the DOM and a band in the announcement
  // that the reader cannot see.
  return split >= QUARTER_TURN
    ? ranges
    : [...ranges, { tone: "success" as BandTone, from: split, to: QUARTER_TURN }];
};

/**
 * How many degrees of ring the caution band covers — the figure to quote
 * when deciding whether a threshold is legible at a given size.
 *
 * A band's visibility is a property of the ANGLE it subtends, not of the value
 * it represents: 250 is a wide band on a ±1,000 dial and a hairline on a
 * ±30,000 one. This is the one number that answers "will anyone see it", so it
 * is worth being able to ask for directly rather than deriving at each call.
 *
 * Zero when there is no caution band at all.
 */
export const cautionDegrees = (domain: Domain, caution?: number): number => {
  const warning = find(
    (range: { tone: BandTone }) => range.tone === "warning",
    bandRanges(domain, caution),
  );
  return warning === undefined ? 0 : warning.to - warning.from;
};

/**
 * Which band a value's needle stands in.
 *
 * The bands are half-open upward — a value exactly ON the caution threshold
 * is out of caution, the same way a value exactly on zero is positive rather
 * than negative. The topmost band catches the top pole.
 */
export const bandAt = (
  domain: Domain,
  value: number,
  caution?: number,
): BandTone => {
  const at = angleFor(domain, value);
  const ranges = bandRanges(domain, caution);
  for (let i = ranges.length - 1; i >= 0; i -= 1) {
    if (at >= ranges[i].from) return ranges[i].tone;
  }
  return ranges[0].tone;
};

/**
 * SVG arc flags for a sweep from `from` to `to` in math degrees.
 *
 * `pointAt` has already flipped y, so the picture runs in standard maths
 * orientation: an increasing angle is counter-clockwise on screen, which is
 * SVG's sweep-flag 0.
 */
const arcFlags = (from: number, to: number): string =>
  `${Math.abs(to - from) > DEGREES_PER_HALF_TURN ? 1 : 0} ${to > from ? 0 : 1}`;

/** One annular band of the ring, between two radii and two angles. */
export const ringArcPath = (
  center: Center,
  inner: number,
  outer: number,
  from: number,
  to: number,
): string => {
  if (from === to) return "";
  const outerStart = pointAt(center, outer, from);
  const outerEnd = pointAt(center, outer, to);
  const innerEnd = pointAt(center, inner, to);
  const innerStart = pointAt(center, inner, from);
  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outer} ${outer} 0 ${arcFlags(from, to)} ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${inner} ${inner} 0 ${arcFlags(to, from)} ${innerStart.x} ${innerStart.y}`,
    "Z",
  ].join(" ");
};

/**
 * One band of the THIN ring: the annular band between two radii. Zones meet
 * at straight seams; only an end at the ring's own pole is round, a half
 * circle the ring's width across (Material 3's soft ends, Adlai 2026-12-18:
 * "a single pill" with straight lines between the zones). A round end is
 * pulled in by its own radius, so the ring keeps its footprint. A band too
 * short for its round end is a dot at its middle.
 */
export const ringPillPath = (
  center: Center,
  inner: number,
  outer: number,
  from: number,
  to: number,
): string => {
  if (from === to) return "";
  const half = (outer - inner) / 2;
  const mid = (outer + inner) / 2;
  const capAngle = (radius: number): number => ((radius / mid) * 180) / Math.PI;
  const lo0 = Math.min(from, to);
  const hi0 = Math.max(from, to);
  const roundLo = lo0 <= -QUARTER_TURN;
  const roundHi = hi0 >= QUARTER_TURN;
  const inset = capAngle(half);
  const lo = roundLo ? lo0 + inset : lo0;
  const hi = roundHi ? hi0 - inset : hi0;
  if (hi <= lo) {
    const at = pointAt(center, mid, (from + to) / 2);
    return `M ${at.x - half} ${at.y} a ${half} ${half} 0 1 0 ${half * 2} 0 a ${half} ${half} 0 1 0 ${-half * 2} 0 Z`;
  }
  const outerLo = pointAt(center, outer, lo);
  const outerHi = pointAt(center, outer, hi);
  const innerHi = pointAt(center, inner, hi);
  const innerLo = pointAt(center, inner, lo);
  const end = (round: boolean, to: Point): string =>
    round ? `A ${half} ${half} 0 0 0 ${to.x} ${to.y}` : `L ${to.x} ${to.y}`;
  return [
    `M ${outerLo.x} ${outerLo.y}`,
    `A ${outer} ${outer} 0 ${arcFlags(lo, hi)} ${outerHi.x} ${outerHi.y}`,
    end(roundHi, innerHi),
    `A ${inner} ${inner} 0 ${arcFlags(hi, lo)} ${innerLo.x} ${innerLo.y}`,
    end(roundLo, outerLo),
    "Z",
  ].join(" ");
};

/**
 * The cap across a needle's tip: a short arc CONCENTRIC with the ring, not a
 * straight chord.
 *
 * A straight cap is a tangent, and a tangent visibly leaves the circle at both
 * ends — at this radius the error is small but the eye reads it as a mark that
 * does not belong to the dial. An arc at the needle's own radius is a segment
 * of the ring's own edge, so the cap reads as part of the instrument.
 */
export const capArc = (
  center: Center,
  radius: number,
  degrees: number,
  halfSpan: number,
): string => {
  if (halfSpan === 0) return "";
  const from = degrees + halfSpan;
  const to = degrees - halfSpan;
  const start = pointAt(center, radius, from);
  const end = pointAt(center, radius, to);
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${arcFlags(from, to)} ${end.x} ${end.y}`;
};

/**
 * A needle's tip at a value's angle, with the cap arc across it.
 */
export const needleEndpoint = (
  center: Center,
  radius: number,
  domain: Domain,
  value: number,
): NeedleTip => {
  const degrees = angleFor(domain, value);
  const tip = pointAt(center, radius, degrees);
  return {
    x: tip.x,
    y: tip.y,
    capArc: capArc(center, radius, degrees, CAP_ARC_HALF_SPAN),
  };
};

/**
 * The faint sector from the pivot between the two needles — the visual BODY of
 * the delta, shading the same angular range the bracket spans outside the ring.
 *
 * It used to run from the zero line to the baseline, showing the baseline's own
 * sweep. That answered a question nobody asked: the reader wants the CHANGE,
 * and the change is the angle between where the rate was and where it is.
 * Nothing to fill when the two coincide, which is the same "no delta" the
 * collapsed single callout and the absent bracket already say.
 */
export const sectorPath = (
  center: Center,
  radius: number,
  from: number,
  to: number,
): string => {
  if (from === to) return "";
  const start = pointAt(center, radius, from);
  const end = pointAt(center, radius, to);
  return [
    `M ${center.cx} ${center.cy}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${arcFlags(from, to)} ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
};

/**
 * The delta brace: a curly `}` bent around the outside of the ring, spanning
 * the two needle angles with its cusp pointing away from the dial.
 *
 * It replaced a plain arc with end caps. A bracket says "these two marks", a
 * brace says "these two marks, and THIS is what they amount to" — and the cusp
 * gives the delta's label a terminal of its own, which is why that callout no
 * longer carries a dot. The leader leaves from the cusp's tip.
 *
 * Built as: an inward end curl, an arc to the cusp's base, two cubics meeting
 * at a point, an arc to the other end, and its curl. The cubics' first control
 * points sit ON the brace circle, so each half leaves the arc tangentially and
 * arrives at the apex steeply — that difference in tangent is what makes the
 * meeting point a cusp rather than a bump.
 *
 * At a tiny delta the two ends close on the middle and there is no arc left to
 * sweep: the brace collapses to its cusp alone, which is the honest picture of
 * a difference too small to span.
 */
/**
 * One end curl: the tight quarter-turn a typographic brace finishes with.
 *
 * The control sits ON the brace circle just past the arm's end, so the stroke
 * carries straight on before it turns; the tip then drops inside the circle.
 * A straight radial tick — what this replaced — reads as a tick mark on a
 * scale, which is the wrong family of shape entirely.
 *
 * `away` is the direction the curl continues in, i.e. away from the cusp.
 */
const endCurl = (
  center: Center,
  radius: number,
  at: number,
  away: number,
): { readonly control: Point; readonly tip: Point } => {
  const step = ((BRACE_END_CURL / radius) * 180) / Math.PI;
  return {
    control: pointAt(center, radius, at + away * step),
    tip: pointAt(center, radius - BRACE_END_CURL * 1.7, at + away * step * 0.85),
  };
};

/**
 * The points that shape the cusp, separated out so the sharpness can be
 * measured rather than eyeballed: `braceCusp.test` asserts that each half
 * arrives at the apex within a few degrees of radial.
 */
export interface BraceCusp {
  readonly mid: number;
  readonly halfSpan: number;
  readonly apex: Point;
  readonly baseA: Point;
  readonly baseB: Point;
  readonly shoulderA: Point;
  readonly shoulderB: Point;
  readonly liftA: Point;
  readonly liftB: Point;
}

export const braceCusp = (
  center: Center,
  radius: number,
  from: number,
  to: number,
  cuspDepth: number,
): BraceCusp => {
  const mid = (from + to) / 2;
  const direction = to > from ? 1 : -1;
  const half = Math.abs(to - from) / 2;
  const halfSpan = Math.max(
    BRACE_MIN_CUSP_HALF_SPAN,
    Math.min(BRACE_CUSP_HALF_SPAN, half * 0.6),
  );
  const liftRadius = radius + cuspDepth * CUSP_LIFT_DEPTH_FRACTION;
  const liftAngle = halfSpan * CUSP_LIFT_ANGLE_FRACTION;
  const shoulderAngle = halfSpan * CUSP_SHOULDER_ANGLE_FRACTION;
  return {
    mid,
    halfSpan,
    apex: pointAt(center, radius + cuspDepth, mid),
    baseA: pointAt(center, radius, mid - direction * halfSpan),
    baseB: pointAt(center, radius, mid + direction * halfSpan),
    shoulderA: pointAt(center, radius, mid - direction * shoulderAngle),
    shoulderB: pointAt(center, radius, mid + direction * shoulderAngle),
    liftA: pointAt(center, liftRadius, mid - direction * liftAngle),
    liftB: pointAt(center, liftRadius, mid + direction * liftAngle),
  };
};

export const bracePath = (
  center: Center,
  radius: number,
  from: number,
  to: number,
  cuspDepth: number,
): string => {
  if (from === to) return "";
  const direction = to > from ? 1 : -1;
  const half = Math.abs(to - from) / 2;
  const { mid, halfSpan: cusp, apex, baseA, baseB, shoulderA, shoulderB, liftA, liftB } =
    braceCusp(center, radius, from, to, cuspDepth);
  const peak = [
    `C ${shoulderA.x} ${shoulderA.y} ${liftA.x} ${liftA.y} ${apex.x} ${apex.y}`,
    `C ${liftB.x} ${liftB.y} ${shoulderB.x} ${shoulderB.y} ${baseB.x} ${baseB.y}`,
  ].join(" ");
  // ── the three regimes ─────────────────────────────────────────────────────
  // Everything the brace draws has to lie between the two needles, so the
  // angular budget is spent from the outside in: first the curls, then the
  // arms, and the cusp last because without it there is no brace at all.
  const curlStep = ((BRACE_END_CURL / radius) * 180) / Math.PI;
  const withCurlsArm = half - curlStep - BRACE_END_MARGIN;
  const bareArm = half - BRACE_END_MARGIN;
  const fits = (arm: number) => arm - cusp >= BRACE_MIN_ARM;

  // NO BRACE — too narrow for arms, so there is nothing left that reads as a
  // brace. A lone cusp at this width is a chevron, not a `}`; it was tried and
  // looked like a mark of its own. The delta's leader simply starts on the
  // brace circle instead, and the label does the rest.
  if (cusp >= half || !fits(bareArm)) return "";

  const curled = fits(withCurlsArm);
  const arm = curled ? withCurlsArm : bareArm;
  const armFrom = mid - direction * arm;
  const armTo = mid + direction * arm;
  const endA = pointAt(center, radius, armFrom);
  const endB = pointAt(center, radius, armTo);
  const sweepIn = `A ${radius} ${radius} 0 ${arcFlags(armFrom, mid - direction * cusp)} ${baseA.x} ${baseA.y}`;
  const sweepOut = `A ${radius} ${radius} 0 ${arcFlags(mid + direction * cusp, armTo)} ${endB.x} ${endB.y}`;

  // ARMS ONLY — the span is too tight to spend on curls, so they go first.
  if (!curled) {
    return [`M ${endA.x} ${endA.y}`, sweepIn, peak, sweepOut].join(" ");
  }

  // FULL BRACE — curls, arms, cusp, all inside the needles by the margin.
  const startCurl = endCurl(center, radius, armFrom, -direction);
  const finishCurl = endCurl(center, radius, armTo, direction);
  return [
    `M ${startCurl.tip.x} ${startCurl.tip.y}`,
    `Q ${startCurl.control.x} ${startCurl.control.y} ${endA.x} ${endA.y}`,
    sweepIn,
    peak,
    sweepOut,
    `Q ${finishCurl.control.x} ${finishCurl.control.y} ${finishCurl.tip.x} ${finishCurl.tip.y}`,
  ].join(" ");
};

/** Which shape `bracePath` will draw for a span — the same budget, named. */
export type BraceRegime = "full" | "arms" | "none";

export const braceRegime = (
  radius: number,
  from: number,
  to: number,
): BraceRegime => {
  const half = Math.abs(to - from) / 2;
  const cusp = Math.max(
    BRACE_MIN_CUSP_HALF_SPAN,
    Math.min(BRACE_CUSP_HALF_SPAN, half * 0.6),
  );
  const curlStep = ((BRACE_END_CURL / radius) * 180) / Math.PI;
  if (cusp >= half || half - BRACE_END_MARGIN - cusp < BRACE_MIN_ARM) return "none";
  return half - curlStep - BRACE_END_MARGIN - cusp >= BRACE_MIN_ARM ? "full" : "arms";
};

/** What `gaugeGeometry` is asked about. */
export interface GaugeInput {
  readonly domain: Domain;
  readonly baseline: number;
  readonly value: number;
  /** The consumer's caution threshold; splits the positive half. */
  readonly caution?: number;
  /**
   * The words the callouts will carry, so the canvas can be cut to them.
   *
   * Geometry does not render them and does not care which is which — it only
   * needs their lengths to decide how wide the label column has to be. Omit
   * them and the column takes its floor width.
   */
  readonly labels?: readonly string[];
  /**
   * The host's measured box, in CSS pixels.
   *
   * With one, the canvas IS that box at one unit per pixel and the dial grows
   * to fill it while the annotation keeps its own size. Without one, the gauge
   * draws its default dial on a canvas cut tight to it — which is what the
   * bench's content-sized cards get, and what they looked like before any of
   * this existed.
   */
  readonly box?: Box;
  /**
   * Which callout layout to draw. `leaders` (the default) is the leader
   * column, exactly as it always was; `corners` sets the words in the box's
   * right-hand corners with no leaders; `dial` draws no words, the dial as
   * tall as the box allows. The gauge never picks — a layout does, with
   * `calloutModeFor`.
   */
  readonly callouts?: CalloutMode;
  /** How the ring is drawn: the wide `band` (default) or a `thin` ring of
   *  round-ended pills (`RingStyle` below). */
  readonly ring?: RingStyle;
  /**
   * The lines each corner block will carry, for sizing the corner layout —
   * the same role `labels` plays for the leader column. Only read under
   * `callouts: "corners"`.
   */
  readonly cornerLabels?: CornerLabels;
  /**
   * Where the leader drawing sits in a measured box that is wider than it
   * needs. `start` (the default) keeps the dial's pivot on the left margin,
   * exactly as it always was; `center` centres the dial plus its label column
   * (thorcasting #4517: in a full-screen panel the dial sat at the left with
   * the rest of the box empty). Only the leader layout reads it — the corner
   * layout's blocks are pinned to the box's right edge — and an unmeasured
   * gauge has no slack to share, so both draw exactly what they drew before.
   */
  readonly align?: CalloutAlign;
  /**
   * The words the centring is measured against, when they differ from
   * `labels`: the WIDEST column the gauge can ever carry, so the dial holds
   * still while the current words change length. Defaults to `labels`.
   */
  readonly alignLabels?: readonly string[];
}

/**
 * How the ring is drawn. `band`: the wide annulus the gauge always drew.
 * `thin` (Material 3 Scenarios prototype, 2026-12-18): a hairline ring a
 * tenth of the radius wide, one pill whose zones meet at straight seams,
 * round only at its two outer ends, so the needles carry the reading and the
 * ring only the zones. No scale ticks (Adlai: they made it read as a
 * speedometer). Its needles keep the band ring's clearance from the ring's
 * inner edge, so they reach further in.
 */
export type RingStyle = "band" | "thin";

/** The thin ring's inner radius as a fraction of the outer one. */
export const THIN_RING_INNER = 0.9;
/** The metrics re-cut for a ring style: the inner edge, and the needles that
 *  keep their clearance from it. `band` returns them unchanged. */
export const metricsForRing = (metrics: Metrics, ring: RingStyle): Metrics => {
  if (ring === "band") return metrics;
  const outer = metrics.ringOuter;
  const inner = outer * THIN_RING_INNER;
  const shift = inner - metrics.ringInner;
  return {
    ...metrics,
    ringInner: inner,
    valueNeedle: metrics.valueNeedle + shift,
    baselineNeedle: metrics.baselineNeedle + shift,
    sector: metrics.sector + shift,
  };
};

/** Where a leader drawing sits in a box wider than it needs. */
export type CalloutAlign = "start" | "center";

/** Everything the component paints. Nothing is decided after this. */
export interface GaugeGeometry {
  /** The consumer's value, clamped — what the needle actually points at. */
  readonly drawnValue: number;
  /** The consumer's baseline, clamped. */
  readonly drawnBaseline: number;
  readonly zeroAngle: number;
  readonly baselineAngle: number;
  readonly valueAngle: number;
  readonly zone: Zone;
  /** The caution threshold the consumer named, clamped, or undefined. */
  readonly caution: number | undefined;
  /** The drawn value less the baseline — the number `format` is handed. */
  readonly delta: number;
  /** The ring's painted bands, bottom pole to top. */
  readonly bands: readonly Band[];
  /** The tone of the band the needle stands in — what the gauge reads as. */
  readonly tone: BandTone;
  readonly deltaSector: string;
  readonly brace: string;
  readonly zeroLine: { readonly x2: number; readonly y2: number };
  readonly baselineTip: NeedleTip;
  readonly valueTip: NeedleTip;
  /** The HUD callouts, in anchor order, already placed and elbowed. */
  readonly callouts: readonly Callout[];
  /** Every length this reading was drawn with. */
  readonly metrics: Metrics;
  /** The canvas, cut to this reading's content. */
  readonly viewWidth: number;
  readonly viewBox: string;
  /**
   * How far right of the box's left edge the drawing was moved to centre it
   * (`align: "center"`); 0 otherwise. Every other coordinate here is in the
   * drawing's own frame — the viewBox origin carries the shift.
   */
  readonly offsetX: number;
  /** How much room a label has before it must truncate. */
  readonly labelWidth: number;
  /** Which callout layout was drawn — the input's `callouts`, echoed. */
  readonly calloutMode: CalloutMode;
  /** The ring style drawn — the input's `ring`, echoed. */
  readonly ring: RingStyle;
  /** The corner blocks, placed — only in `corners` mode, where `callouts`
   *  is empty. */
  readonly corners: readonly CornerBlock[] | undefined;
}

/**
 * A mark the dial already draws, as the radial band it occupies over an
 * angular span. Everything a terminal dot could land on reduces to one of
 * these, which is what lets the overlap test be arithmetic rather than a
 * list of special cases.
 */
interface MarkBand {
  readonly inner: number;
  readonly outer: number;
  readonly from: number;
  readonly to: number;
}

/** Does a dot at this anchor overlap that band, radially AND angularly? */
const hitsBand = (radius: number, angle: number, band: MarkBand): boolean => {
  const radial =
    radius + TERMINAL_RADIUS > band.inner && radius - TERMINAL_RADIUS < band.outer;
  const low = Math.min(band.from, band.to);
  const high = Math.max(band.from, band.to);
  return radial && angle >= low && angle <= high;
};

/** Two dots collide when their discs touch. */
export const dotsCollide = (a: Point, b: Point): boolean =>
  Math.hypot(a.x - b.x, a.y - b.y) < TERMINAL_RADIUS * 2;

/**
 * Whether a callout's terminal dot should be drawn.
 *
 * A dot exists to say "this is the thing I am naming". Sitting on top of some
 * OTHER mark it therefore reads as a blemish on that mark rather than as a
 * terminal — so the dot is dropped and the leader starts bare from the anchor.
 *
 * The bands are the dial's RESERVED extents, not only what a given reading
 * happens to draw — so the delta's anchor reads as covered whether or not its
 * brace was wide enough to be drawn. That is deliberate: a dot appearing only
 * on the narrowest gauges would make those the odd ones out.
 *
 * There is no exception for the mark a callout names. There used to be one,
 * to keep the delta's dot on the bracket it annotated — but the bracket is a
 * brace now, and a brace's CUSP is already a terminal, so a dot on top of it
 * is a second terminal on the same leader. Peter's words: remove the ball.
 *
 * Every anchor on today's dial therefore lands on a mark, so no dot is drawn.
 * That is the rule's answer, not a hardcoded `false`: move an anchor clear of
 * the ring and its dot comes back.
 */
const dotIsClear = (
  center: Center,
  radius: number,
  angle: number,
  /** Every mark EXCEPT the one this callout names — the caller drops that one. */
  marks: readonly MarkBand[],
  otherAnchors: readonly Point[],
): boolean => {
  const anchor = pointAt(center, radius, angle);
  for (const other of otherAnchors) {
    if (dotsCollide(anchor, other)) return false;
  }
  for (const band of marks) {
    if (hitsBand(radius, angle, band)) return false;
  }
  return true;
};

/** The marks a dot can land on, for one reading of the dial. */
const markBands = (
  angles: { baseline: number; value: number },
  metrics: Metrics,
): { readonly ring: MarkBand; readonly cap: MarkBand; readonly brace: MarkBand } => ({
  ring: {
    inner: metrics.ringInner,
    outer: metrics.ringOuter,
    from: -QUARTER_TURN,
    to: QUARTER_TURN,
  },
  cap: {
    inner: metrics.valueNeedle - CAP_STROKE_HALF,
    outer: metrics.valueNeedle + CAP_STROKE_HALF,
    from: angles.value - CAP_ARC_HALF_SPAN,
    to: angles.value + CAP_ARC_HALF_SPAN,
  },
  brace: {
    inner: metrics.brace - BRACE_END_CURL,
    outer: metrics.brace + BRACE_CUSP_DEPTH,
    from: angles.baseline,
    to: angles.value,
  },
});

/** One callout before the spacing pass has decided where its row sits. */
interface Unplaced {
  readonly id: LabelId;
  readonly angle: number;
  readonly radius: number;
}

/**
 * The circle every leader turns on: one stub past the outermost anchor.
 *
 * A COMMON circle, not a common stub length, and that is the whole trick. It
 * means a callout's stub is longer the further inside the dial its anchor
 * sits — the needle tips reach further than the bracket's midpoint — and it is
 * what puts every turn point in the same angular order as its anchor. An
 * earlier draft lengthened individual stubs to relieve crowded anchors
 * instead; that separated the elbows but let a long stub cut clean across a
 * neighbour's leader, which the crossing test caught.
 */

/**
 * The spacing heuristic, and the reason the leaders cannot cross.
 *
 * Each row wants to sit at its own stub's height. Walking top to bottom, a row
 * is pushed down only as far as one PITCH below the row above it — never
 * further — so the stack stays as close to the picture as legibility allows
 * and the rows stay in anchor order. Because the rows keep that order and
 * every leader runs monotonically right to the same column, no two leaders can
 * meet.
 *
 * The pushes are all downwards, which would drag the block off its anchors, so
 * the whole group is then shifted back up by the MEAN displacement. That keeps
 * the stack centred on the marks it names without disturbing the pitch, and it
 * is a rigid shift, so it cannot reintroduce a crossing. A final clamp keeps
 * the block inside the viewBox — again as one rigid shift.
 */
const placeRows = (
  naturals: readonly number[],
  lineCounts: readonly number[],
  metrics: Metrics,
): readonly number[] => {
  if (naturals.length === 0) return [];
  const pushed: number[] = [];
  for (const natural of naturals) {
    const floor =
      pushed.length === 0 ? natural : Math.max(natural, pushed[pushed.length - 1] + CALLOUT_PITCH);
    pushed.push(floor);
  }
  const displacement = sum(map((y: number, index: number) => y - naturals[index], pushed));
  const shift = -displacement / pushed.length;
  // THE CLAMP holds every row's TEXT inside the box, row by row (fixed
  // 2026-09-24). It used to be one rigid shift of the whole block, clamping
  // only row CENTRES by a margin sized for one line: a two-line edge row's
  // first line sat 5px above a height-bound box, and a block spanning pole to
  // pole was shifted down off one edge to rescue the other. Now each row is
  // held half its own block clear of both edges, and the pitch is restored
  // downward then upward — the rows keep their order, so the leaders bend
  // rather than cross. Only when the box is too short for the stack at all
  // does the top row win and the bottom one overflow.
  const lo = (index: number): number => edgeClearance(lineCounts[index]);
  const hi = (index: number): number => metrics.viewHeight - edgeClearance(lineCounts[index]);
  const rows = [
    ...map(
      (y: number, index: number) => Math.min(Math.max(y + shift, lo(index)), hi(index)),
      pushed,
    ),
  ];
  for (let index = 1; index < rows.length; index += 1) {
    rows[index] = Math.max(rows[index], rows[index - 1] + CALLOUT_PITCH);
  }
  for (let index = rows.length - 1; index >= 0; index -= 1) {
    const ceiling = index === rows.length - 1 ? hi(index) : rows[index + 1] - CALLOUT_PITCH;
    rows[index] = Math.min(rows[index], ceiling);
  }
  if (rows[0] < lo(0)) {
    rows[0] = lo(0);
    for (let index = 1; index < rows.length; index += 1) {
      rows[index] = Math.max(rows[index], rows[index - 1] + CALLOUT_PITCH);
    }
  }
  return rows;
};

/** The least distance between two parallel leader segments, and so between
 *  two vertical channels. */
export const CHANNEL_GAP = 4;

/** The shortest radial stub a leader may be cut back to. */
const MIN_STUB = 4;

/**
 * Where each leader leaves its radial stub — its EXIT — and so the height its
 * horizontal starts at.
 *
 * Every stub starts out reaching the common turn circle. Near a pole the turn
 * points bunch within a few px vertically, and three horizontals leaving them
 * would run on top of each other. So consecutive exits (in row order) are
 * held `CHANNEL_GAP` apart by sliding each one ALONG ITS OWN RAY — a shorter
 * or longer stub, never a bend — between `MIN_STUB` past its anchor and the
 * turn circle. A stub whose row sits at the exit's own height is left alone.
 */
const leaderExits = (
  anchors: readonly { readonly radius: number; readonly angle: number }[],
  turns: readonly Point[],
  metrics: Metrics,
): readonly Point[] => {
  const heightAt = (index: number, radius: number): number =>
    pointAt(metrics.center, radius, anchors[index].angle).y;
  const range = map((anchor: { readonly radius: number }, index: number) => {
    const a = heightAt(index, Math.min(metrics.turn, anchor.radius + MIN_STUB));
    const b = turns[index].y;
    return [Math.min(a, b), Math.max(a, b)] as const;
  }, anchors);
  const ys = [...map((turn: Point) => turn.y, turns)];
  for (let index = 1; index < ys.length; index += 1) {
    ys[index] = Math.min(Math.max(ys[index], ys[index - 1] + CHANNEL_GAP), range[index][1]);
  }
  for (let index = ys.length - 2; index >= 0; index -= 1) {
    ys[index] = Math.max(Math.min(ys[index], ys[index + 1] - CHANNEL_GAP), range[index][0]);
  }
  return map((y: number, index: number) => {
    const angle = anchors[index].angle;
    const sin = Math.sin(radians(angle));
    // A horizontal ray cannot change height: its exit stays on the circle.
    if (Math.abs(sin) < 1e-6) return turns[index];
    const radius = (metrics.center.cy - y) / sin;
    return { x: metrics.center.cx + radius * Math.cos(radians(angle)), y };
  }, ys);
};

/**
 * THE VERTICAL CHANNEL each leader climbs or drops in (Peter, 2026-09-24:
 * "leader lines must never overlap or cross"). Leaders are ORTHOGONAL: a
 * radial stub to the turn circle, then (if the row moved) a vertical run to
 * the row's height, then the horizontal run to the label column — stepped,
 * nested elbows.
 *
 * Why they cannot cross, given rows that keep the turn points' top-to-bottom
 * order (`placeRows`):
 *   • a RISING leader's vertical spans [row, turn] above its own turn, a
 *     FALLING one's spans [turn, row] below it, so a riser and a faller never
 *     share a height band — neither's horizontals can meet the other's
 *     vertical;
 *   • among risers, the higher row takes the channel further LEFT, so each
 *     riser's final run passes only channels that start below it; among
 *     fallers, mirrored, the lower row takes the channel further left;
 *   • consecutive channels in one family are at least `CHANNEL_GAP` apart, so
 *     no two verticals run on top of each other.
 *
 * A channel starts at the turn point's own x when moving AWAY from the pivot's
 * height (a vertical from there stays outside the turn circle). A leader
 * moving TOWARD it — a riser from the lower half, a faller from the upper —
 * would cut back through the dial, so its channel starts one gap past the
 * circle's rightmost point instead.
 */
const leaderChannels = (
  turns: readonly Point[],
  rows: readonly number[],
  metrics: Metrics,
): readonly number[] => {
  const natural = (index: number): number => {
    const turn = turns[index];
    const rising = rows[index] < turn.y;
    const towardCentre = rising ? turn.y > metrics.center.cy : turn.y < metrics.center.cy;
    return towardCentre ? metrics.center.cx + metrics.brace + BRACE_CUSP_DEPTH + CHANNEL_GAP : turn.x;
  };
  const channels = map((_: Point, index: number) => natural(index), turns);
  const spread = (order: readonly number[]): readonly [number, number][] => {
    const placed: [number, number][] = [];
    for (const index of order) {
      const previous = placed.length === 0 ? -Infinity : placed[placed.length - 1][1] + CHANNEL_GAP;
      placed.push([index, Math.max(channels[index], previous)]);
    }
    return placed;
  };
  const indices = map((_: Point, index: number) => index, turns);
  const risers = filter((index: number) => rows[index] < turns[index].y, indices);
  const fallers = filter((index: number) => rows[index] > turns[index].y, indices);
  const assigned = new Map<number, number>([
    ...spread(risers),
    ...spread([...fallers].reverse()),
  ]);
  return map((_: Point, index: number) => assigned.get(index) ?? channels[index], turns);
};

/**
 * Build one callout's leader: radial stub to the turn circle; then, only if
 * the spacing pass moved the row off its turn's height, across to its
 * channel and up or down it; then the run to the label column. Every segment
 * past the stub is horizontal or vertical.
 */
const leaderPoints = (
  anchor: Point,
  turn: Point,
  rowY: number,
  channelX: number,
  metrics: Metrics,
): readonly Point[] => {
  const runEnd = { x: metrics.labelX, y: rowY };
  // A row at (or within a pixel of) its exit's height is one straight run:
  // a sub-pixel channel would draw a visible stutter at the joint, so the
  // exit takes the row's height instead.
  if (Math.abs(turn.y - rowY) < 1) return [anchor, { x: turn.x, y: rowY }, runEnd];
  const across = channelX === turn.x ? [] : [{ x: channelX, y: turn.y }];
  return [anchor, turn, ...across, { x: channelX, y: rowY }, runEnd];
};

/**
 * Every callout for one reading, in anchor order, placed and elbowed.
 *
 * The order is not prescribed anywhere: it FALLS OUT of sorting the anchors by
 * height. Above the baseline that reads name / delta / Baseline, below it the
 * reverse — the same orders the fixed table used to hardcode, but now they are
 * a consequence of the picture instead of a second place for it to be wrong.
 */
const placeCallouts = (
  angles: { zero: number; baseline: number; value: number },
  collapsed: boolean,
  hasDelta: boolean,
  cuspDepth: number,
  metrics: Metrics,
): readonly Callout[] => {
  const unplaced: readonly Unplaced[] = collapsed
    ? [{ id: "valueAndBaseline", angle: angles.value, radius: metrics.ringOuter }]
    : [
        { id: "value", angle: angles.value, radius: metrics.ringOuter },
        { id: "baseline", angle: angles.baseline, radius: metrics.ringOuter },
        ...(hasDelta
          ? [
              {
                id: "delta" as LabelId,
                angle: (angles.baseline + angles.value) / 2,
                // The cusp's tip when there IS a cusp: the leader has to leave
                // from the point the brace makes, or the brace reads as a mark
                // the label happens to pass over. With no brace drawn, the
                // leader starts on the brace circle itself and is just a line.
                radius: metrics.brace + cuspDepth,
              },
            ]
          : []),
      ];
  // Sort by where each leader LEAVES the dial — its turn point, not its
  // anchor. Sorting by the anchor is the subtly wrong choice: the delta's
  // anchor sits on the bracket, further out than the needle tips, so a value
  // only just above its baseline puts the delta's anchor HIGHER than the
  // value's while both turn at the same circle in the other order. Ordering
  // rows against their own exit heights is what makes leaders cross.
  const exits = map((callout: Unplaced) => {
    const turn = pointAt(metrics.center, metrics.turn, callout.angle);
    return { callout, turn, stub: metrics.turn - callout.radius, naturalY: turn.y };
  }, unplaced);
  const sorted = sortBy((e: { naturalY: number }) => e.naturalY, exits);
  const ordered = map((e: { callout: Unplaced }) => e.callout, sorted);
  const stubs = map((e: { stub: number }) => e.stub, sorted);
  const naturals = map((e: { naturalY: number }) => e.naturalY, sorted);
  const turns = map((e: { turn: Point }) => e.turn, sorted);
  const rows = placeRows(
    naturals,
    map((callout: Unplaced) => linesFor(callout.id), ordered),
    metrics,
  );
  const exitPoints = leaderExits(ordered, turns, metrics);
  const channels = leaderChannels(exitPoints, rows, metrics);
  const bands = markBands(angles, metrics);
  const anchors = map(
    (callout: Unplaced) => pointAt(metrics.center, callout.radius, callout.angle),
    ordered,
  );
  return map((callout: Unplaced, index: number) => {
    const anchor = anchors[index];
    const points = leaderPoints(anchor, exitPoints[index], rows[index], channels[index], metrics);
    const others = [bands.ring, bands.cap, bands.brace];
    const neighbours = filter((_: Point, i: number) => i !== index, anchors);
    const lines = linesFor(callout.id);
    const top = rows[index] - ((lines - 1) * LABEL_LINE_HEIGHT) / 2;
    return {
      id: callout.id,
      lines,
      lineY: map(
        (_: unknown, line: number) => top + line * LABEL_LINE_HEIGHT,
        Array.from({ length: lines }),
      ),
      showDot: dotIsClear(
        metrics.center,
        callout.radius,
        callout.angle,
        others,
        neighbours,
      ),
      anchor,
      angle: callout.angle,
      stub: stubs[index],
      naturalY: naturals[index],
      y: rows[index],
      labelX: metrics.labelX,
      textX: metrics.textX,
      points,
      leader: join(
        " ",
        map((p: Point, i: number) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`, points),
      ),
    };
  }, ordered);
};

// ── the corner layout ────────────────────────────────────────────────────────
// Peter, 2026-09-24: when the leader column does not fit beside a dial that
// fills the height, drop the leaders and put the words in the box's
// right-hand CORNERS instead, right-aligned, so the dial keeps the height.
//
// The gauge NEVER chooses its own layout (Peter, 2026-09-24): a consumer asks
// for `callouts: "corners"`, and the default `leaders` never reaches this
// code, so every existing gauge draws exactly what it drew before. Which one a
// screen shows is the LAYOUT's decision, at one breakpoint — `calloutModeFor`
// below is that breakpoint, pure, for a layout to call.

/** The callout layouts a gauge can be asked to draw. `dial` draws no words at
 *  all: the dial alone, as tall as the box allows, for a layout that sets the
 *  reading beside it in its own type (the Material 3 slope card, 2026-12-18). */
export type CalloutMode = "leaders" | "corners" | "dial";

/** The two layouts a breakpoint chooses between (`calloutModeFor`); `dial` is
 *  a card's choice, never a breakpoint's. */
export type BreakpointCalloutMode = Exclude<CalloutMode, "dial">;

/** What a gauge can be asked for: a layout, or `fit`, where the gauge picks
 *  leaders or corners from its own box (`fittingCalloutMode`). */
export type CalloutChoice = CalloutMode | "fit";

/** The two blocks a corner layout carries: the current value's (name, where
 *  it stands, the difference) and the reference needle's (name, where it
 *  stands). */
export type CornerId = "value" | "baseline";

export type CornerLabels = Readonly<Record<CornerId, readonly string[]>>;

/**
 * Which block goes in which corner. Peter chose the value block on TOP and
 * the reference below (2026-09-24, the reverse of his first sketch) — one
 * constant, so flipping it moves nothing else.
 */
export const CORNER_BLOCKS: Readonly<{ top: CornerId; bottom: CornerId }> = {
  top: "value",
  bottom: "baseline",
};

/** One placed corner block. Text is right-aligned on `x`. */
export interface CornerBlock {
  readonly id: CornerId;
  readonly corner: "top" | "bottom";
  /** The right edge every line ends on. */
  readonly x: number;
  /** The middle of each line, top to bottom. */
  readonly lineY: readonly number[];
  /** The block's estimated width — what an unbounded line may use. */
  readonly width: number;
}

/** Without leaders there is no stub: the dial reaches the brace's cusp. */
const cornerExtentOf = (ringOuter: number): number =>
  ringOuter * RATIO.brace + BRACE_CUSP_DEPTH;

const blockWidth = (lines: readonly string[]): number =>
  Math.max(0, ...map((line: string) => line.length * LABEL_CHAR_WIDTH, lines));

/** How far right the dial's outer edge reaches `dy` above or below the pivot. */
const reachAt = (extent: number, dy: number): number =>
  dy >= extent ? 0 : Math.sqrt(extent * extent - dy * dy);

/** Does a dial of this radius leave the box's corners clear for these blocks? */
const cornersClear = (
  box: Box,
  ringOuter: number,
  labels: CornerLabels,
): boolean => {
  const extent = cornerExtentOf(ringOuter);
  const clearOf = (lines: readonly string[]): boolean =>
    CANVAS_MARGIN +
      reachAt(extent, box.height / 2 - CANVAS_MARGIN - lines.length * LABEL_LINE_HEIGHT) +
      LABEL_GAP <=
    box.width - CANVAS_MARGIN - blockWidth(lines);
  return (
    CANVAS_MARGIN * 2 + extent <= box.width &&
    clearOf(labels.value) &&
    clearOf(labels.baseline)
  );
};

/** Bisect to a tenth of a pixel for the largest radius `fits` accepts. */
const largestFitting = (
  lo: number,
  hi: number,
  fits: (radius: number) => boolean,
): number => {
  if (hi - lo < 0.1) return lo;
  const mid = (lo + hi) / 2;
  return fits(mid) ? largestFitting(mid, hi, fits) : largestFitting(lo, mid, fits);
};

/**
 * The corner layout's dial: as tall as the box allows, unless the corner
 * blocks need some of that — then the largest that leaves them clear, never
 * below the dial's floor.
 */
export const cornerRingFor = (box: Box, labels: CornerLabels): number => {
  const byHeight = (box.height / 2 - CANVAS_MARGIN - BRACE_CUSP_DEPTH) / RATIO.brace;
  const fits = (radius: number) => cornersClear(box, radius, labels);
  if (fits(byHeight)) return Math.max(MIN_RING_OUTER, byHeight);
  return Math.max(MIN_RING_OUTER, largestFitting(0, byHeight, fits));
};

/** A box wide enough that width can never bind. */
const UNBOUNDED_WIDTH = 1_000_000;

/**
 * The narrowest box at which the LEADER layout's dial is height-bound with
 * its label column whole: the unconstrained drawing's own width. Not the
 * breakpoint (see `calloutModeFor`) — the width past which a wider box no
 * longer grows the dial.
 */
export const minLeadersWidth = (height: number, labels: readonly string[]): number => {
  const free = metricsFor({ width: UNBOUNDED_WIDTH, height }, labels);
  return free.textX + free.labelWidth + CANVAS_MARGIN;
};

/**
 * The narrowest box at which the LEADER layout draws its dial at no less than
 * its NATURAL size (`RING_OUTER`) with its label column whole: `ringOuterFor`
 * solved for the width at which the width-bound dial reaches `RING_OUTER`.
 * The words set it — the column, its two gaps, the margins, the callout stub —
 * and the dial's own natural extent.
 */
export const leadersMinWidth = (labels: readonly string[]): number =>
  CANVAS_MARGIN * 2 +
  LABEL_GAP +
  TEXT_GAP +
  wantedColumnWidth(labels) +
  CALLOUT_STUB +
  RATIO.brace * RING_OUTER;

/** The same, in height: the height-bound dial reaching `RING_OUTER`. */
export const LEADERS_MIN_HEIGHT = 2 * (RATIO.brace * RING_OUTER + CALLOUT_STUB + CANVAS_MARGIN);

/**
 * How far past the breakpoint a box must shrink before a layout that is
 * already showing leaders gives them up — so a resize that hovers on the
 * line does not flap between the two layouts.
 */
export const CALLOUT_HYSTERESIS = 8;

/**
 * THE BREAKPOINT a layout picks a gauge by (Peter, 2026-10-08: "the layout
 * should decide which dial to use based on how much space it has"): LEADERS
 * whenever the leader layout can draw its dial at its natural size or larger
 * with every callout whole — `leadersMinWidth` wide and `LEADERS_MIN_HEIGHT`
 * tall — CORNERS below that, where the leader dial would have to shrink under
 * its natural size to make room for the words.
 *
 * It used to demand that the leader dial FILL the box's height, which a tall,
 * narrow rail (BuilderBoard's panel D at its `gauge` width) can never satisfy:
 * a tall rail always got corners and leaders appeared only when the window was
 * short, the reverse of "if there's room".
 *
 * `previous` is the mode the layout is showing now. Given `"leaders"`, the box
 * may be up to `CALLOUT_HYSTERESIS` px short of the breakpoint and still keep
 * them, so a resize across the line switches once, not on every pixel.
 */
export const calloutModeFor = (
  box: Box,
  labels: readonly string[],
  previous?: BreakpointCalloutMode,
  options?: CalloutModeOptions,
): BreakpointCalloutMode => {
  const scale = validScale(options?.textScale);
  const drawn = { width: box.width / scale, height: box.height / scale };
  const slack = (previous === "leaders" ? CALLOUT_HYSTERESIS : 0) / scale;
  const held =
    options?.holdDial !== true || drawn.width + slack >= minLeadersWidth(drawn.height, labels);
  return held &&
    drawn.width + slack >= leadersMinWidth(labels) &&
    drawn.height + slack >= LEADERS_MIN_HEIGHT
    ? "leaders"
    : "corners";
};

/**
 * The layout `callouts: "fit"` draws: leaders where the box has clear room for
 * the leader dial beside the widest words of the scale, else corners. It never
 * reads the words shown now, so the dial is one size whatever the reading says.
 * An unmeasured gauge draws corners.
 *
 * THE LIMIT IS CAREFUL: it asks about the box less half its height. The leader
 * ring is about 6% smaller than the corner ring in the same box, so a gauge
 * near the limit keeps the larger ring. For the exact limit, call
 * `calloutModeFor(box, widestLabels, undefined, { holdDial: true, textScale })`.
 */
export const fittingCalloutMode = (
  box: Box | undefined,
  widestLabels: readonly string[],
  textScale?: number,
): BreakpointCalloutMode =>
  box === undefined
    ? "corners"
    : calloutModeFor({ ...box, width: box.width - box.height / 2 }, widestLabels, undefined, { textScale });

/** The optional fourth argument of `calloutModeFor`. Both default off. */
export interface CalloutModeOptions {
  /**
   * Choose leaders only where the leader dial is HEIGHT-bound with its column
   * whole (`leadersFitWidth`), so the ring is the same whatever words it
   * carries — a layout that sizes against worst-case words then gets one dial
   * size per box. thorcasting approximated this with `width - height / 2`
   * (#4517), about 70px later than it needs to switch.
   */
  readonly holdDial?: boolean;
  /** The gauge's `textScale`: the breakpoint is read in the box it lays out in. */
  readonly textScale?: number;
}

/** A `textScale` the gauge honours, or 1. */
const validScale = (scale: number | undefined): number =>
  scale !== undefined && scale > 0 ? scale : 1;

/**
 * The narrowest box width, in CSS pixels, at which a leader gauge of this
 * height draws its dial height-bound with its label column whole — past it, a
 * wider box no longer grows the dial and the words no longer move the ring.
 * `minLeadersWidth`, scaled for a gauge drawn at `textScale`. Exported so a
 * layout can choose its gauge from the box alone (thorcasting #4517).
 */
export const leadersFitWidth = (
  height: number,
  labels: readonly string[],
  textScale?: number,
): number => {
  const scale = validScale(textScale);
  return scale * minLeadersWidth(height / scale, labels);
};

/**
 * An UNMEASURED corners gauge's canvas: the default dial, cut tight to it and
 * to the wider corner block beside it — the corner layout's counterpart of
 * the leader layout's default canvas.
 */
const defaultCornerBox = (labels: CornerLabels): Box => ({
  width:
    CANVAS_MARGIN * 2 +
    cornerExtentOf(RING_OUTER) +
    LABEL_GAP +
    Math.max(blockWidth(labels.value), blockWidth(labels.baseline)),
  height: (cornerExtentOf(RING_OUTER) + CANVAS_MARGIN) * 2,
});

/** Both blocks, placed: the top one hangs from the top margin, the bottom one
 *  stands on the bottom margin, both right-aligned on the right margin. */
const placeCorners = (box: Box, labels: CornerLabels): readonly CornerBlock[] => {
  const x = box.width - CANVAS_MARGIN;
  const room = box.width - CANVAS_MARGIN * 2;
  const top = labels[CORNER_BLOCKS.top];
  const bottom = labels[CORNER_BLOCKS.bottom];
  const lineAt = (first: number) => (_: unknown, index: number) =>
    first + index * LABEL_LINE_HEIGHT;
  return [
    {
      id: CORNER_BLOCKS.top,
      corner: "top",
      x,
      lineY: map(lineAt(CANVAS_MARGIN + LABEL_LINE_HEIGHT / 2), [...top]),
      width: Math.min(room, blockWidth(top)),
    },
    {
      id: CORNER_BLOCKS.bottom,
      corner: "bottom",
      x,
      lineY: map(
        lineAt(box.height - CANVAS_MARGIN - LABEL_LINE_HEIGHT * (bottom.length - 0.5)),
        [...bottom],
      ),
      width: Math.min(room, blockWidth(bottom)),
    },
  ];
};

/**
 * One block per corner that is at least as wide, line for line, as every
 * candidate — the longest string at each line index, and as many lines as
 * the longest candidate. Sizing the corner layout to this instead of to the
 * current words is what holds the dial at one radius while the value moves.
 */
export const widestCornerLabels = (candidates: readonly CornerLabels[]): CornerLabels => {
  const widest = (id: CornerId): readonly string[] => {
    const blocks = map((labels: CornerLabels) => labels[id], candidates);
    const count = Math.max(0, ...map((block: readonly string[]) => block.length, blocks));
    const longestAt = (index: number): string =>
      sortBy(
        (line: string) => -line.length,
        map((block: readonly string[]) => block[index] ?? "", blocks),
      )[0] ?? "";
    return map((_: unknown, index: number) => longestAt(index), Array.from({ length: count }));
  };
  return { value: widest("value"), baseline: widest("baseline") };
};

const NO_CORNERS: CornerLabels = { value: [], baseline: [] };

// ── the routing check ────────────────────────────────────────────────────────
// Pure, and the proof of the routing: every leader's polyline against every
// other's. A CROSSING is two segments properly intersecting; a CLOSE PARALLEL
// is two parallel segments nearer than `minGap` whose extents overlap — the
// "running on top of each other" Peter saw. Two radial STUBS are exempt from
// the second: stubs on needles a degree apart are a degree apart by
// geometry, and no routing can separate them. They still may not cross.

export interface LeaderConflict {
  readonly kind: "cross" | "close";
  readonly a: number;
  readonly b: number;
  /** Segment index within each leader; 0 is the radial stub. */
  readonly segmentA: number;
  readonly segmentB: number;
}

const orient = (a: Point, b: Point, c: Point): number =>
  (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

const EPSILON = 1e-9;

const properlyCross = (p1: Point, p2: Point, p3: Point, p4: Point): boolean => {
  const d1 = orient(p3, p4, p1);
  const d2 = orient(p3, p4, p2);
  const d3 = orient(p1, p2, p3);
  const d4 = orient(p1, p2, p4);
  const straddles = (m: number, n: number) =>
    (m > EPSILON && n < -EPSILON) || (m < -EPSILON && n > EPSILON);
  return straddles(d1, d2) && straddles(d3, d4);
};

/** Parallel (within ~3°), nearer than `minGap`, and overlapping by > 0.5px. */
const closeParallel = (a: Point, b: Point, c: Point, d: Point, minGap: number): boolean => {
  const ux = b.x - a.x;
  const uy = b.y - a.y;
  const vx = d.x - c.x;
  const vy = d.y - c.y;
  const lu = Math.hypot(ux, uy);
  const lv = Math.hypot(vx, vy);
  if (lu < EPSILON || lv < EPSILON) return false;
  if (Math.abs(ux * vy - uy * vx) / (lu * lv) > 0.05) return false;
  if (Math.abs(orient(a, b, c)) / lu >= minGap) return false;
  const along = (p: Point) => ((p.x - a.x) * ux + (p.y - a.y) * uy) / lu;
  const from = Math.max(0, Math.min(along(c), along(d)));
  const to = Math.min(lu, Math.max(along(c), along(d)));
  return to - from > 0.5;
};

type Segment = readonly [Point, Point];

const segmentsOf = (points: readonly Point[]): readonly Segment[] =>
  map(
    (point: Point, index: number) => [points[index], point] as const,
    filter((_: Point, index: number) => index > 0, points),
  );

/** Every crossing and every close parallel between two different leaders. */
export const leaderConflicts = (
  leaders: readonly (readonly Point[])[],
  minGap: number = CHANNEL_GAP / 2,
): readonly LeaderConflict[] => {
  const found: LeaderConflict[] = [];
  const segments = map(segmentsOf, leaders);
  for (let a = 0; a < leaders.length; a += 1) {
    for (let b = a + 1; b < leaders.length; b += 1) {
      found.push(
        ...flatMap(
          ([p1, p2]: Segment, segmentA: number) =>
            flatMap(([p3, p4]: Segment, segmentB: number): LeaderConflict[] => {
              if (properlyCross(p1, p2, p3, p4)) {
                return [{ kind: "cross", a, b, segmentA, segmentB }];
              }
              return !(segmentA === 0 && segmentB === 0) &&
                closeParallel(p1, p2, p3, p4, minGap)
                ? [{ kind: "close", a, b, segmentA, segmentB }]
                : [];
            }, segments[b]),
          segments[a],
        ),
      );
    }
  }
  return found;
};

/**
 * How far to move a leader drawing right to centre it in its box: half the
 * width the drawing leaves unused, measured against the widest column it can
 * carry (`alignLabels`) so the dial does not drift as the words change. A
 * `dial` gauge (no words) always centres its dial. Never negative, and 0 for
 * the default alignment, the corner layout, or no box.
 */
const centringOffset = (input: GaugeInput, metrics: Metrics): number => {
  if (input.callouts === "dial" && input.box !== undefined)
    return Math.max(0, (input.box.width - (CANVAS_MARGIN * 2 + cornerExtentOf(metrics.ringOuter))) / 2);
  if (input.align !== "center" || input.box === undefined) return 0;
  if ((input.callouts ?? "leaders") !== "leaders") return 0;
  const room = input.box.width - metrics.textX - CANVAS_MARGIN;
  const column = Math.min(
    room,
    Math.max(metrics.labelWidth, wantedColumnWidth(input.alignLabels ?? input.labels ?? [])),
  );
  return Math.max(0, (input.box.width - (metrics.textX + column + CANVAS_MARGIN)) / 2);
};

/**
 * The whole dial for one reading. Call this once per render; the component
 * reads fields off it and paints, deciding nothing.
 */
export const gaugeGeometry = (input: GaugeInput): GaugeGeometry => {
  const drawn = clampedValue(input.domain, input.value);
  const drawnBaseline = clampedValue(input.domain, input.baseline);
  const zero = angleFor(input.domain, 0);
  const baselineAngle = angleFor(input.domain, input.baseline);
  const valueAngle = angleFor(input.domain, input.value);
  const labels = input.labels ?? [];
  const calloutMode = input.callouts ?? "leaders";
  const cornerLabels = input.cornerLabels ?? NO_CORNERS;
  const cornerBox = input.box ?? defaultCornerBox(cornerLabels);
  const ring = input.ring ?? "band";
  const metrics = metricsForRing(
    calloutMode !== "leaders"
      ? metricsWithRing(
          cornerRingFor(cornerBox, calloutMode === "dial" ? NO_CORNERS : cornerLabels),
          cornerBox,
          wantedColumnWidth(labels),
          wantedColumnWidth(labels),
        )
      : metricsFor(input.box, labels),
    ring,
  );
  const zoneEnd = pointAt(metrics.center, metrics.ringOuter, zero);
  const collapsed = drawn === drawnBaseline;
  const tone = bandAt(input.domain, input.value, input.caution);
  const brace = calloutMode === "dial" ? "" : bracePath(
    metrics.center,
    metrics.brace,
    baselineAngle,
    valueAngle,
    BRACE_CUSP_DEPTH,
  );
  const offsetX = centringOffset(input, metrics);
  return {
    drawnValue: drawn,
    drawnBaseline: drawnBaseline,
    zeroAngle: zero,
    baselineAngle,
    valueAngle,
    zone: zoneOf(input.domain, input.value),
    delta: drawn - drawnBaseline,
    bands: map(
      (range: { tone: BandTone; from: number; to: number }) => ({
        id: range.tone,
        tone: range.tone,
        from: range.from,
        to: range.to,
        path:
          ring === "band"
            ? ringArcPath(metrics.center, metrics.ringInner, metrics.ringOuter, range.from, range.to)
            : ringPillPath(
                metrics.center,
                metrics.ringInner,
                metrics.ringOuter,
                range.from,
                range.to,
              ),
        lit: range.tone === tone,
      }),
      bandRanges(input.domain, input.caution),
    ),
    tone,
    caution:
      input.caution !== undefined && input.caution > 0
        ? clampedValue(input.domain, input.caution)
        : undefined,
    deltaSector: sectorPath(
      metrics.center,
      metrics.sector,
      baselineAngle,
      valueAngle,
    ),
    brace,
    zeroLine: { x2: zoneEnd.x, y2: zoneEnd.y },
    baselineTip: needleEndpoint(
      metrics.center,
      metrics.baselineNeedle,
      input.domain,
      input.baseline,
    ),
    valueTip: needleEndpoint(
      metrics.center,
      metrics.valueNeedle,
      input.domain,
      input.value,
    ),
    metrics,
    viewWidth: metrics.viewWidth,
    viewBox: `${offsetX === 0 ? 0 : -offsetX} 0 ${metrics.viewWidth} ${metrics.viewHeight}`,
    offsetX,
    labelWidth: metrics.labelWidth,
    callouts:
      calloutMode !== "leaders"
        ? []
        : placeCallouts(
            { zero, baseline: baselineAngle, value: valueAngle },
            collapsed,
            !collapsed,
            brace === "" ? 0 : BRACE_CUSP_DEPTH,
            metrics,
          ),
    calloutMode,
    corners: calloutMode === "corners" ? placeCorners(cornerBox, cornerLabels) : undefined,
    ring,
  };
};
