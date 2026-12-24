// Where a category's columns stand. Pure: figures in, px or data units out.
import { map, sum } from "../../fn";

export interface ColumnSlice<P> {
  readonly part: P;
  readonly from: number;
  readonly to: number;
}

/** A category's parts, each standing on the one before it. */
export const stackOf = <P extends { readonly value: number }>(
  parts: readonly P[],
): readonly ColumnSlice<P>[] => {
  const values = map((p: P) => p.value, parts);
  return map((part: P, i) => {
    const from = sum(values.slice(0, i));
    return { part, from, to: from + part.value };
  }, parts);
};

/** A stack's share of its category's width. */
const STACK_SHARE = 0.74;

export const stackedColumn = (band: number) => ({
  offset: (band * (1 - STACK_SHARE)) / 2,
  width: band * STACK_SHARE,
});

const GAP = 2;
const WIDEST = 16;
const NARROWEST = 2;
/** The columns' share of their category's width, gaps included. */
const GROUP_SHARE = 0.8;

/** Columns side by side, centred in their category: each 2 to 16 px wide. */
export const groupedColumns = (band: number, count: number) => {
  const n = Math.max(1, count);
  const gaps = GAP * (n - 1);
  const width = Math.max(
    NARROWEST,
    Math.min(WIDEST, (band * GROUP_SHARE - gaps) / n),
  );
  const start = (band - (width * n + gaps)) / 2;
  return {
    width,
    offsets: Array.from({ length: n }, (_, j) => start + j * (width + GAP)),
  };
};

/** The highest point a category reaches: its stack's top, or its tallest column. */
export const reachOf = (
  parts: readonly { readonly value: number }[],
  stacked: boolean,
): number => {
  const values = map((p: { readonly value: number }) => p.value, parts);
  return stacked ? sum(values) : Math.max(0, ...values);
};
