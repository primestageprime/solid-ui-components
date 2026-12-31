// ============================================
// createSift — the filter and the sort of one table, as signals.
//
// It holds only what the person asked for. Everything else follows from that and
// the rows. A page that shows the same order somewhere else reads `all`.
// ============================================
import { type Accessor, createMemo, createSignal, on, untrack } from "solid-js";
import { filter, map, sortBy } from "../../fn";
import type { FilterBoxProps } from "../FilterBox";
import { type Ask, type Sifting, type SortWay, hitOf, isNarrowed, keeps, kindsOf, nothingAsked, ordered } from "./sift";

export interface SiftOptions<T, S extends string> {
  readonly rows: Accessor<readonly T[]>;
  readonly by: Accessor<Sifting<T, S>>;
  /** Stays listed whatever the filter says, such as the row being edited. */
  readonly keep?: (row: T) => boolean;
  /** Works the order out again only when the sort or this changes. Until then
   *  each row keeps its place, by `idOf`. Omit: the order is always live. */
  readonly held?: { readonly until: Accessor<unknown>; readonly idOf: (row: T) => string };
}

/** What `SiftBar` draws. */
export interface SiftTools<S extends string = string> {
  readonly filter: Pick<FilterBoxProps, "words" | "kinds" | "onWords" | "onPick">;
  /** `null`: there is no menu, and the table sorts by its headers. */
  readonly sort: { readonly options: readonly Pick<SortWay<never, S>, "id" | "label">[]; readonly picked: S; readonly onPick: (sort: S) => void } | null;
  readonly shown: number;
  readonly total: number;
  readonly narrowed: boolean;
}
export interface Sift<T, S extends string = string> {
  /** Every row, sorted. */
  readonly all: Accessor<readonly T[]>;
  /** The rows that the filter leaves, sorted. */
  readonly rows: Accessor<readonly T[]>;
  /** The text inside a row that the words found, when its name didn't match. */
  readonly foundBy: (row: T) => string | null;
  readonly tools: SiftTools<S>;
}

export const createSift = <T, S extends string = string>(options: SiftOptions<T, S>): Sift<T, S> => {
  const [ask, setAsk] = createSignal<Ask<S>>(nothingAsked(untrack(options.by).sorts[0]?.id ?? null));
  const change = (next: Partial<Ask<S>>): void => { setAsk((was) => ({ ...was, ...next })); };
  const live = createMemo(() => ordered(options.by(), ask().sort)(options.rows()));
  const { held } = options;
  const holding = (h: NonNullable<typeof held>): Accessor<readonly T[]> => {
    const places = createMemo(on([() => ask().sort, h.until], () =>
      new Map(map((row, i) => [h.idOf(row), i] as const, live()))));
    const place = (row: T): number => places().get(h.idOf(row)) ?? Number.POSITIVE_INFINITY;
    return createMemo(() => sortBy(place, options.rows()));
  };
  const all = held ? holding(held) : live;
  const rows = createMemo(() => {
    const fits = keeps(options.by(), ask());
    return filter((row) => options.keep?.(row) === true || fits(row), [...all()]);
  });
  const kinds = createMemo(() => kindsOf(options.by(), ask(), options.rows()));
  return {
    all,
    rows,
    foundBy: (row) => { const hit = hitOf(options.by(), ask().words)(row); return hit?.by === "inside" ? hit.text : null; },
    tools: {
      get filter() {
        return {
          words: ask().words,
          kinds: kinds(),
          onWords: (words: string) => change({ words }),
          onPick: (kind: string, picked: readonly string[]) => change({ picked: { ...ask().picked, [kind]: picked } }),
        };
      },
      get sort() {
        const picked = ask().sort;
        return picked === null ? null : { options: options.by().sorts, picked, onPick: (sort: S) => change({ sort }) };
      },
      get shown() { return rows().length; },
      get total() { return all().length; },
      get narrowed() { return isNarrowed(ask()); },
    },
  };
};
