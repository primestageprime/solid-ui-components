// Where each rail's name sits in the right gutter: at its rail's y, pushed
// apart so no two names overlap, and kept inside the plot. Pure.
import { map, sortBy } from "../../fn";

/** A rail to name: its id and its y. */
export interface RailAt {
  readonly id: string;
  readonly y: number;
}

/**
 * Each rail's label y, by id. Sorted top to bottom, each label sits at least
 * `gap` under the one above; a run pushed past `bottom` is pulled back up, so
 * the last label sits at or above `bottom` and the order holds.
 */
export const railLabelYs = (
  rails: readonly RailAt[],
  gap: number,
  top: number,
  bottom: number,
): ReadonlyMap<string, number> => {
  const sorted = sortBy((rail: RailAt) => rail.y, rails);
  const down: number[] = [];
  for (const [i, rail] of sorted.entries())
    down.push(Math.max(rail.y, i === 0 ? top : down[i - 1] + gap));
  const up = [...down];
  for (let i = up.length - 1; i >= 0; i -= 1)
    up[i] = Math.min(up[i], i === up.length - 1 ? bottom : up[i + 1] - gap);
  return new Map(map((rail: RailAt, i): [string, number] => [rail.id, up[i]], sorted));
};
