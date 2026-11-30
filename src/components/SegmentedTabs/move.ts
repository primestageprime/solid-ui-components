// ============================================
// SegmentedTabs — pure keyboard move
// Depth 0: no imports, no DOM. Tested first in move.test.ts.
// ============================================

/** The keys the group listens for. Any other string is identity. */
export type MoveKey =
  | "ArrowLeft"
  | "ArrowRight"
  | "ArrowUp"
  | "ArrowDown"
  | "Home"
  | "End"
  | (string & {});

export interface MoveOptions {
  /**
   * `true` (default): Right from the last tab lands on the first and Left from
   * the first lands on the last, so Left and Right are inverses everywhere.
   * `false`: moves clamp at the bounds, so Left and Right are inverses away from
   * the bounds and a move at a bound is idempotent.
   */
  wrap?: boolean;
}

const clampIndex = (count: number, index: number): number =>
  Math.min(Math.max(index, 0), count - 1);

/**
 * Where the selection goes when `key` is pressed with `index` selected among
 * `count` tabs. Pure. Laws (all under test):
 * - result is always in `[0, count)` when `count > 0`;
 * - wrap: `left ∘ right = right ∘ left = id`;
 * - clamp: the same, away from the bounds; at a bound the blocked move is a
 *   fixed point;
 * - Home and End are constant and idempotent; Up = Left, Down = Right;
 * - an unknown key, or an empty group, is identity.
 */
export function moveTabIndex(
  count: number,
  index: number,
  key: MoveKey,
  options: MoveOptions = {},
): number {
  if (count <= 0) return index;
  const wrap = options.wrap ?? true;
  const from = clampIndex(count, index);
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "ArrowLeft":
    case "ArrowUp":
      return wrap ? (from - 1 + count) % count : clampIndex(count, from - 1);
    case "ArrowRight":
    case "ArrowDown":
      return wrap ? (from + 1) % count : clampIndex(count, from + 1);
    default:
      return from;
  }
}
