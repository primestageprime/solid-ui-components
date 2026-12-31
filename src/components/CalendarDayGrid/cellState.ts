// Pure companions of CalendarDayGrid: where a (day, block) sits against the
// clock, and how a cell's data turns that into what is drawn. No DOM, no time
// zone: days are indices in the caller's week and minutes count from midnight,
// so the caller decides what "now" means (and the bench can pin a Wednesday).
// Laws in cellState.test.ts come first; this is the arithmetic that satisfies them.

/** A block of the day in minutes from midnight; `end` is exclusive. */
export interface BlockRange {
  readonly start: number;
  readonly end: number;
}

/** The clock the grid is read against: a day index and a minute of that day. */
export interface Clock {
  readonly day: number;
  readonly minute: number;
}

export type BlockState = "past" | "current" | "future";

export type CellState =
  | { readonly state: "past" }
  | { readonly state: "current"; readonly progress: number }
  | { readonly state: "future" };

/** The kind drawn: the clock's state, or "n/a" when the cell carries a reason. */
export type CellKind = BlockState | "n/a";

/** What one person does in one block, or why they do not. */
export type ScheduleCell =
  | { readonly client: string; readonly what: string; readonly reason?: undefined }
  | { readonly reason: string; readonly client?: undefined; readonly what?: undefined };

/**
 * Where `block` on `day` sits against `now`. Past when the day is earlier or
 * the block has ended; current from `start` (inclusive) to `end` (exclusive)
 * on the same day, with `progress` the share of the block elapsed; otherwise
 * future. A block with `end <= start` has no inside, so it is never current.
 */
export function cellState(day: number, block: BlockRange, now: Clock): CellState {
  if (day < now.day) return { state: "past" };
  if (day > now.day) return { state: "future" };
  if (now.minute >= block.end) return { state: "past" };
  if (now.minute < block.start) return { state: "future" };
  const span = block.end - block.start;
  return { state: "current", progress: (now.minute - block.start) / span };
}

/** A cell with a reason is n/a whatever the clock; otherwise the clock's state. */
export function cellKind(cell: ScheduleCell, state: CellState): CellKind {
  return cell.reason !== undefined ? "n/a" : state.state;
}

/**
 * A progress fraction quantised to `0..steps`, rounding down so the fill never
 * runs ahead of the clock. Out-of-range and NaN clamp to the ends. The grid
 * paints the fill from this integer through a `data-progress` attribute, so no
 * inline style is needed.
 */
export function progressStep(fraction: number, steps: number): number {
  if (!Number.isFinite(fraction) || fraction <= 0) return 0;
  if (fraction >= 1) return steps;
  return Math.floor(fraction * steps);
}
