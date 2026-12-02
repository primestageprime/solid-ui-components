// Pure companions of RankedTable: one move in a ranked list, stated against a
// neighbour instead of an index. A table filtered to one project shows only
// some of the list, so an index (or a whole new order) of the visible rows
// would lose the hidden ones; "before that row" means the same in both lists.
import { filter, findIndex } from "../../fn";

export interface RankMove {
  readonly id: string;
  readonly targetId: string;
  readonly place: "before" | "after";
}

/** `ids` with the move applied. Unchanged when either id is missing. */
export function applyRankMove(
  ids: readonly string[],
  move: RankMove,
): readonly string[] {
  if (move.id === move.targetId || !ids.includes(move.id)) return ids;
  const rest = filter((id: string) => id !== move.id, ids);
  const at = findIndex((id: string) => id === move.targetId, rest);
  if (at < 0) return ids;
  const index = move.place === "before" ? at : at + 1;
  return [...rest.slice(0, index), move.id, ...rest.slice(index)];
}

/** The move one step up or down among the visible rows, or null at the end. */
export function stepRankMove(
  visibleIds: readonly string[],
  id: string,
  step: -1 | 1,
): RankMove | null {
  const at = findIndex((x: string) => x === id, visibleIds);
  const targetId = at < 0 ? undefined : visibleIds[at + step];
  if (targetId === undefined) return null;
  return { id, targetId, place: step < 0 ? "before" : "after" };
}

/** A row's vertical extent, in the order the rows are drawn. */
export interface RowExtent {
  readonly id: string;
  readonly top: number;
  readonly bottom: number;
}

/**
 * The move a drop at `y` makes, or null when it would leave the visible order
 * as it is. Above the first row counts as before it, below the last as after.
 */
export function rankMoveAt(
  rows: readonly RowExtent[],
  id: string,
  y: number,
): RankMove | null {
  if (rows.length === 0) return null;
  const under = findIndex((r: RowExtent) => y < r.bottom, rows);
  const row = rows[under < 0 ? rows.length - 1 : under];
  if (row.id === id) return null;
  const place = y < (row.top + row.bottom) / 2 ? "before" : "after";
  const from = findIndex((r: RowExtent) => r.id === id, rows);
  const at = findIndex((r: RowExtent) => r.id === row.id, rows);
  const unmoved =
    from >= 0 &&
    ((place === "before" && at === from + 1) ||
      (place === "after" && at === from - 1));
  return unmoved ? null : { id, targetId: row.id, place };
}
