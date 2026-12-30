// ============================================
// PLOT LOCK — two or more time charts drawn as ONE time axis.
//
// Peter, 2026-11-06, on a payroll board with the Cash Flow chart above the Pay
// levels timeline: "the markers in the middle chart don't line up with the
// date/times in the cashflow chart. Can we figure out how to make the
// alignment and scale of those two locked together so they appear to agree?"
//
// Each chart sized its own plot. The left inset came from its own y labels,
// the right inset from its own legend gutter (or a fixed edge), and the two
// charts even mapped a date to x by different rules. So the same date sat at
// different x on each chart. Three things have to agree for a date to sit at
// one x on every chart in a stack, and this file owns all three:
//
//   1. THE PLOT BOX. Each member REPORTS the insets it needs on its own (its
//      natural insets, computed WITHOUT the lock, so a member can never read
//      its own answer back and feed a loop), plus where its box starts on the
//      page. The lock answers with the one plot span every member's natural
//      box fits inside (`lockedInsets`), and each member draws its plot there.
//   2. THE DATE → X RULE. One rule, day cells: a domain of `n` whole days is
//      `n` cells across the plot and a day sits at its cell's CENTRE
//      (`dayCellX`). That is the rule ScrubChart has always drawn by
//      (`plotLeft + (i + 0.5) · pitch`); a member drawn by any other rule maps
//      its domain onto `dayCellEnds` instead of onto the plot's edges.
//   3. THE TICKS. One member (the first to publish) publishes its x ticks as
//      dates and labels; the others draw those, so the two axes say the same
//      thing at the same places.
//
// PURE FIRST. Everything numeric here is a plain function with a printed-table
// test (`plotLock.test.ts`); `createPlotLock` is a few signals around them.
// A chart with no lock draws exactly as it did — every member prop is optional.
// ============================================
import { createSignal, type Accessor } from "solid-js";
import { filter, map } from "../../fn";
import { MAX_RIGHT_GUTTER_SHARE } from "./labelPlacement";
import type { TimeDirection } from "../../internal/layout/timeDirection";

const DAY_MS = 86_400_000;

/** A plot's insets along TIME inside its own box, in CSS px. "left" is the end
 *  time starts at and "right" the end it runs to: on a chart running down, the
 *  top and the bottom. */
export interface PlotInsets {
  /** From the box's left edge to the plot's left edge (the y-label gutter).
   *  A member's `origin` and `width` are along time too. */
  readonly left: number;
  /** From the plot's right edge to the box's right edge (the legend gutter). */
  readonly right: number;
}

/** True when a member's element sits in a box opened full screen (a
 *  `FullscreenBox` marks itself `data-fullscreen="true"`), so it stands apart
 *  from the lock. Read from the DOM, so it holds across render roots. */
export const standsApart = (el: Element | undefined): boolean =>
  el?.closest('[data-fullscreen="true"]') != null;

/**
 * What one member tells the lock: its natural insets and its box.
 *
 * `origin` is the box's left edge in viewport px (`getBoundingClientRect().left`)
 * and `width` its width. Two charts in one column share both and the lock
 * reduces to "the widest inset wins" at each end. Where they differ — a frame
 * with chrome on one side only — the lock still lines the PLOTS up on the page.
 * A member that cannot measure (no layout, a test) reports `origin: 0`.
 */
export interface PlotLockReport {
  readonly natural: PlotInsets;
  readonly origin: number;
  readonly width: number;
  /**
   * The right gutter this member's line labels want, in px, kept OUT of
   * `natural.right`. Read only by a lock made with `{ labels: "shared" }`,
   * which decides one `labelMode` for every member and adds the gutter to the
   * insets only when it is "right".
   */
  readonly gutter?: number;
  /**
   * True while this member stands apart, such as a chart opened full screen
   * (owner, 2026-12-18: a full-screen chart drew at its locked column width).
   * An apart member neither widens the others' insets nor takes the lock's
   * answer: its `insets()` are its own natural ones (plus its label gutter
   * in the lock's label mode), so it keeps its labels and the lock's ticks.
   */
  readonly apart?: boolean;
}

/**
 * How the members of a shared-labels lock name their lines: in the right
 * gutter, or (the gutter would not fit) in a legend the page draws in each
 * chart's head (owner, 2026-12-18).
 */
export type PlotLabelMode = "right" | "legend";

/**
 * ONE label mode for every member, so their plots keep one width: "right"
 * while the widest gutter any member wants takes at most
 * `MAX_RIGHT_GUTTER_SHARE` of the narrowest plot it leaves, else "legend".
 * No gutter asked, or nothing measured yet, is "right".
 */
export const lockLabelMode = (reports: readonly PlotLockReport[]): PlotLabelMode => {
  let gutter = 0;
  let width = Number.POSITIVE_INFINITY;
  for (const report of reports) {
    gutter = Math.max(gutter, report.gutter ?? 0);
    if (report.width > 0) width = Math.min(width, report.width);
  }
  if (gutter === 0 || width === Number.POSITIVE_INFINITY) return "right";
  return gutter <= MAX_RIGHT_GUTTER_SHARE * (width - gutter) ? "right" : "legend";
};

/** A report's natural insets with its gutter counted, under `mode`. */
export const withGutter = (report: PlotLockReport, mode: PlotLabelMode): PlotLockReport =>
  mode === "right" && (report.gutter ?? 0) > 0
    ? { ...report, natural: { ...report.natural, right: report.natural.right + (report.gutter ?? 0) } }
    : report;

/** One x tick, as a date and the words under it. */
export interface PlotTick {
  /** The tick's day, ms at UTC midnight. */
  readonly at: number;
  readonly label: string;
}

/**
 * The insets each member draws with, so every member's plot spans the same
 * page x range: the RIGHTMOST natural plot-left and the LEFTMOST natural
 * plot-right across members. Each member's answer is never narrower than its
 * own natural inset, so a member never draws a label into its plot.
 *
 * With every member at one origin and width this is the max of each inset.
 */
export const lockedInsets = (
  reports: readonly PlotLockReport[],
): readonly PlotInsets[] => {
  if (reports.length === 0) return [];
  // Boxes that share no stretch along time (charts on a downward stack stand one
  // under another) cannot line up on the page: they share the widest insets.
  if (!overlapAlongTime(reports)) {
    const widest = {
      left: Math.max(...map((r: PlotLockReport) => r.natural.left, reports)),
      right: Math.max(...map((r: PlotLockReport) => r.natural.right, reports)),
    };
    return map(() => widest, reports);
  }
  let left = Number.NEGATIVE_INFINITY;
  let right = Number.POSITIVE_INFINITY;
  for (const report of reports) {
    left = Math.max(left, report.origin + report.natural.left);
    right = Math.min(
      right,
      report.origin + report.width - report.natural.right,
    );
  }
  const out: PlotInsets[] = [];
  for (const report of reports)
    out.push({
      left: left - report.origin,
      right: report.origin + report.width - right,
    });
  return out;
};

/** Whether every member's box has a stretch along time in common. A box that
 *  is not measured (width 0) says nothing. */
const overlapAlongTime = (reports: readonly PlotLockReport[]): boolean => {
  const sized = filter((r: PlotLockReport) => r.width > 0, reports);
  return (
    sized.length === 0 ||
    Math.max(...map((r: PlotLockReport) => r.origin, sized)) <
      Math.min(...map((r: PlotLockReport) => r.origin + r.width, sized))
  );
};

/** The whole days a domain of UTC-midnight ends spans, both ends included. */
export const dayCount = (first: number, last: number): number =>
  Math.max(1, Math.round((last - first) / DAY_MS) + 1);

/**
 * Day `at` → x under the day-cell rule: `n` cells from `plotLeft` to
 * `plotRight`, the day at its cell's centre. `first` is the domain's first day
 * (UTC midnight) and `days` the cell count. Not clamped: a caller clamps if it
 * wants to, as ScrubChart never needed to.
 */
export const dayCellX = (
  at: number,
  first: number,
  days: number,
  plotLeft: number,
  plotRight: number,
): number =>
  plotLeft +
  ((at - first) / DAY_MS + 0.5) * ((plotRight - plotLeft) / Math.max(1, days));

/**
 * Where a domain's two END DAYS sit under the day-cell rule: the centres of
 * the first and last cells, half a pitch in from the plot's edges. A chart
 * that maps `domain[0] → x0` and `domain[1] → x1` linearly (LevelsTimeline)
 * maps every day in between exactly as `dayCellX` does once x0 and x1 are
 * these.
 */
export const dayCellEnds = (
  first: number,
  last: number,
  plotLeft: number,
  plotRight: number,
): { readonly x0: number; readonly x1: number } => {
  const days = dayCount(first, last);
  return {
    x0: dayCellX(first, first, days, plotLeft, plotRight),
    x1: dayCellX(last, first, days, plotLeft, plotRight),
  };
};

/** A lock member's handle: what a chart holds while it is mounted. */
export interface PlotLockMember {
  /** Say what this member needs on its own. Call again whenever it changes. */
  report: (report: PlotLockReport) => void;
  /** The insets to draw with; undefined until any member has reported. */
  insets: Accessor<PlotInsets | undefined>;
  /** Publish this member's x ticks. The FIRST member to publish owns them. */
  publishTicks: (ticks: readonly PlotTick[]) => void;
  /** Leave the lock (on unmount). The others re-lock without it. */
  leave: () => void;
}

/**
 * A chart's handle on the lock's SHARED HOVER: the day under one chart's
 * pointer, which every other chart on the lock marks with a rule, so a hover
 * reads across the whole stack (owner, 2026-12-16).
 */
export interface SharedHoverMember {
  /** Say which day is under this chart's pointer (ms at UTC midnight), or undefined when none. */
  publish: (at: number | undefined) => void;
  /** The day ANOTHER chart hovers. Undefined when none does, or when this chart hovers. */
  echo: Accessor<number | undefined>;
  /** Leave (on unmount). A hover this chart published is cleared. */
  leave: () => void;
}

/** The day a time-axis x falls in: day cells centre on UTC midnight (`dayCellX`). */
export const hoverDayOf = (ms: number): number =>
  Math.round(ms / DAY_MS) * DAY_MS;

/** The lock a page creates once and hands to every chart in the stack. */
export interface PlotLock {
  join: () => PlotLockMember;
  /** Join the shared hover. Separate from `join`: a chart may share its hover and not its insets. */
  joinHover: () => SharedHoverMember;
  /** The hovered day and who hovers it — the headless observation. */
  hovered: Accessor<{ readonly at: number; readonly by: number } | undefined>;
  /** The ticks every member draws: the first publisher's, or undefined. */
  ticks: Accessor<readonly PlotTick[] | undefined>;
  /**
   * True for a lock made with `{ labels: "shared" }`: its members name their
   * lines as `labelMode` says, and report their label gutter as `gutter`.
   */
  sharesLabels: boolean;
  /** How every member names its lines (always "right" unless `sharesLabels`). */
  labelMode: Accessor<PlotLabelMode>;
  /** The direction a member of the stack was asked to run time in; every
   *  member follows it, so the stack turns together. Undefined: the law. */
  asked: Accessor<TimeDirection | undefined>;
  /** Ask the whole stack to run time one way. The first ask stands. */
  askDirection: (direction: TimeDirection) => void;
  /** Every member's current insets, in join order — the headless observation. */
  observe: () => readonly { readonly id: number; readonly report: PlotLockReport | undefined; readonly insets: PlotInsets | undefined }[];
}

/**
 * Create a plot lock. Signals only, no memo, so it can be made at module scope
 * or in a component; hand the same lock to every chart that should agree.
 *
 * ```tsx
 * const lock = createPlotLock();
 * <FramedCashflowScrubChart plotLock={lock} … />
 * <LevelsTimeline plotLock={lock} … />
 * ```
 */
export interface PlotLockOptions {
  /**
   * "shared": the members decide one label mode together (`lockLabelMode`):
   * lines named in one right gutter when it fits every chart, else in a legend
   * in each chart's head, so the plots keep one width either way.
   */
  readonly labels?: "shared";
  /**
   * "together": the members share one full-screen box, such as the two panels of
   * one card, so none stands `apart` when it opens and their plots stay in line.
   */
  readonly fullScreen?: "together";
}

export const createPlotLock = (options: PlotLockOptions = {}): PlotLock => {
  const sharesLabels = options.labels === "shared";
  const isApart = (report: PlotLockReport): boolean =>
    report.apart === true && options.fullScreen !== "together";
  const [reports, setReports] = createSignal<
    ReadonlyMap<number, PlotLockReport | undefined>
  >(new Map());
  const [tickOwner, setTickOwner] = createSignal<number | undefined>(undefined);
  const [tickTable, setTickTable] = createSignal<
    ReadonlyMap<number, readonly PlotTick[]>
  >(new Map());
  let next = 0;
  const [hovered, setHovered] = createSignal<
    { readonly at: number; readonly by: number } | undefined
  >(undefined);
  let nextHover = 0;

  const [asked, setAsked] = createSignal<TimeDirection | undefined>(undefined);
  const askDirection = (direction: TimeDirection): void => {
    setAsked((now) => now ?? direction);
  };

  const joinHover = (): SharedHoverMember => {
    const id = nextHover;
    nextHover += 1;
    const clearMine = (): void => {
      if (hovered()?.by === id) setHovered(undefined);
    };
    return {
      publish: (at) => {
        if (at === undefined) return clearMine();
        const now = hovered();
        if (now?.by === id && now.at === at) return;
        setHovered({ at, by: id });
      },
      echo: () => {
        const now = hovered();
        return now === undefined || now.by === id ? undefined : now.at;
      },
      leave: clearMine,
    };
  };

  const given = (): readonly PlotLockReport[] => {
    const out: PlotLockReport[] = [];
    for (const report of reports().values()) if (report !== undefined && !isApart(report)) out.push(report);
    return out;
  };
  const labelMode = (): PlotLabelMode => (sharesLabels ? lockLabelMode(given()) : "right");

  const resolved = (): ReadonlyMap<number, PlotInsets> => {
    const ids: number[] = [];
    const counted: PlotLockReport[] = [];
    const mode = labelMode();
    for (const [id, report] of reports()) {
      if (report === undefined || isApart(report)) continue;
      ids.push(id);
      counted.push(sharesLabels ? withGutter(report, mode) : report);
    }
    const answers = lockedInsets(counted);
    const out = new Map<number, PlotInsets>();
    for (let i = 0; i < ids.length; i += 1) out.set(ids[i], answers[i]);
    // An apart member draws with its own insets (and its label gutter in the
    // lock's mode), so it keeps its labels and the lock's ticks.
    for (const [id, report] of reports())
      if (report && isApart(report)) out.set(id, (sharesLabels ? withGutter(report, mode) : report).natural);
    return out;
  };

  const same = (a: PlotLockReport | undefined, b: PlotLockReport): boolean =>
    a !== undefined &&
    a.origin === b.origin &&
    a.width === b.width &&
    a.natural.left === b.natural.left &&
    a.natural.right === b.natural.right &&
    (a.gutter ?? 0) === (b.gutter ?? 0) &&
    (a.apart ?? false) === (b.apart ?? false);

  const join = (): PlotLockMember => {
    const id = next;
    next += 1;
    setReports((prev) => new Map(prev).set(id, undefined));
    return {
      report: (report) => {
        if (same(reports().get(id), report)) return;
        setReports((prev) => new Map(prev).set(id, report));
      },
      insets: () => resolved().get(id),
      publishTicks: (ticks) => {
        if (tickOwner() === undefined) setTickOwner(id);
        setTickTable((prev) => new Map(prev).set(id, ticks));
      },
      leave: () => {
        setReports((prev) => {
          const out = new Map(prev);
          out.delete(id);
          return out;
        });
        setTickTable((prev) => {
          const out = new Map(prev);
          out.delete(id);
          return out;
        });
        if (tickOwner() === id) {
          const heirs = [...tickTable().keys()];
          setTickOwner(heirs[0]);
        }
      },
    };
  };

  const ticks = (): readonly PlotTick[] | undefined => {
    const owner = tickOwner();
    return owner === undefined ? undefined : tickTable().get(owner);
  };

  const observe = () => {
    const answers = resolved();
    const out: { id: number; report: PlotLockReport | undefined; insets: PlotInsets | undefined }[] = [];
    for (const [id, report] of reports())
      out.push({ id, report, insets: answers.get(id) });
    return out;
  };

  return { join, joinHover, hovered, ticks, sharesLabels, labelMode, observe, asked, askDirection };
};
