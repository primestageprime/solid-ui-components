// Pure companions of WeekBoard: where a cell sits against now, what buttons a
// card there carries, and how the cell and card are said. No DOM and no dates:
// days and blocks are keys in the caller's order.
import { findIndex } from "../../fn";

/** One cell of the board, by the keys of its day, block and lane. */
export interface BoardCell {
  readonly day: string;
  readonly block: string;
  readonly lane: string;
}

export interface BoardMoment {
  readonly day: string;
  readonly block: string;
}

/** The block under way or, with `started: false`, the next one to come. */
export interface BoardNow extends BoardMoment {
  /**
   * False outside working hours: every block before this one has passed, and
   * nothing is in progress. Default true.
   */
  readonly started?: boolean;
}

export type BoardTime = "past" | "now" | "future";
export type BoardCardState = "planned" | "met" | "slipped";
export type BoardTick = "meet" | "unmeet" | undefined;

interface Keyed {
  readonly key: string;
}
const place = (list: readonly Keyed[], key: string): number =>
  findIndex((x: Keyed) => x.key === key, list);

/** Where a day's block sits against `now`: all ahead without one, all behind
 *  once the week has "passed". */
export function boardTime(
  days: readonly Keyed[],
  blocks: readonly Keyed[],
  now: BoardNow | "passed" | null,
  at: BoardMoment,
): BoardTime {
  if (!now) return "future";
  if (now === "passed") return "past";
  const order = (m: BoardMoment) =>
    place(days, m.day) * blocks.length + place(blocks, m.block);
  const gap = order(at) - order(now);
  if (gap < 0) return "past";
  return gap === 0 && now.started !== false ? "now" : "future";
}

/** A day wholly behind `now`. Today is never past, even after its last block. */
export const isPastDay = (
  days: readonly Keyed[],
  now: BoardNow | "passed" | null,
  day: string,
  today?: string,
): boolean => {
  if (!now || day === today) return false;
  return now === "passed" || place(days, day) < place(days, now.day);
};

/** What the card's round button does: only now or a slip can be met. */
export function boardTick(state: BoardCardState, time: BoardTime): BoardTick {
  if (state === "met") return "unmeet";
  return state === "slipped" || time === "now" ? "meet" : undefined;
}

/** The one word and icon a card shows first. */
export type BoardStatus = "slipped" | "done" | "planned" | "progress";

/** Planned work in the current block is in progress. */
export function boardStatus(
  state: BoardCardState,
  time: BoardTime,
): BoardStatus {
  if (state === "met") return "done";
  if (state === "slipped") return "slipped";
  return time === "now" ? "progress" : "planned";
}

export const boardCellKey = (cell: BoardCell): string =>
  JSON.stringify([cell.day, cell.block, cell.lane]);

export const boardCellFromKey = (key: string): BoardCell => {
  const [day, block, lane] = JSON.parse(key);
  return { day, block, lane };
};

/** `DragItem.source` of a board card; its `from` is the cell's key. */
export const BOARD_CARD = "board-card";

/** A drop on the board. `from` is absent for an item that was not on it. */
export interface BoardPlacement {
  readonly id: string;
  readonly from?: BoardCell;
  readonly to: BoardCell;
}

/** A card dropped off the board. */
export interface BoardCardDrop {
  readonly id: string;
  readonly from: BoardCell;
}
