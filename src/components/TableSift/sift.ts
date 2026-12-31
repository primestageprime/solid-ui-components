// ============================================
// FILTER AND SORT for rows of any kind. Pure. A page says once what a row is
// found by (`Sifting`); what a person asked for is one value (`Ask`).
// ============================================
import { every, filter, find, flatMap, map, some } from "../../fn";
import { sortWith } from "../../fn/sortWith";
import type { FilterChoice, FilterKind } from "../FilterBox";

/** One way to filter: "Builder", with the values that a row can have. */
export interface Facet<T> {
  readonly id: string;
  /** The heading over its values: "Builder". */
  readonly label: string;
  /** Its tag when more than one is picked: "2 builders". */
  readonly several: (n: number) => string;
  /** Every value it can have. The box offers those that some row has. */
  readonly choices: readonly FilterChoice[];
  /** The values that this row has. */
  readonly of: (row: T) => readonly string[];
}

/** One way to sort. `compare`: as for `Array.sort`. Equal rows keep the order of the data. */
export interface SortWay<T, S extends string = string> {
  readonly id: S;
  readonly label: string;
  readonly compare: (a: T, b: T) => number;
}

/** What the rows are filtered and sorted by. */
export interface Sifting<T, S extends string = string> {
  /** The row's own name. Words find it first. */
  readonly name: (row: T) => string;
  /** Other text that words find it by, such as what is inside it. */
  readonly inside?: (row: T) => readonly string[];
  readonly facets: readonly Facet<T>[];
  /** The ways to sort. Empty: the table sorts by its headers alone, and gets no menu. */
  readonly sorts: readonly SortWay<T, S>[];
}

/** What a person asked for. `sort`: `null` is the order of the data. */
export interface Ask<S extends string = string> {
  readonly words: string;
  readonly picked: Readonly<Record<string, readonly string[]>>;
  readonly sort: S | null;
}
export const nothingAsked = <S extends string>(sort: S | null): Ask<S> => ({ words: "", picked: {}, sort });
const picksOf = (ask: Ask, facet: string): readonly string[] => ask.picked[facet] ?? [];
export const isNarrowed = (ask: Ask): boolean =>
  ask.words.trim() !== "" || some((picks) => picks.length > 0, Object.values(ask.picked));

const wordsOf = (text: string): readonly string[] =>
  filter((word) => word !== "", text.toLowerCase().split(/\s+/));
/** Each word starts a word of the text. A sign in front counts, and it can be left out. */
const hasAll = (words: readonly string[], text: string): boolean => {
  const there = wordsOf(text);
  return every((w) => some((t) => t.startsWith(w) || t.replace(/^\W+/, "").startsWith(w), there), words);
};

/** How the words find a row: by its name, or by something inside it. */
export type Hit = { readonly by: "name" } | { readonly by: "inside"; readonly text: string };
export const hitOf = <T>(by: Sifting<T>, typed: string) => (row: T): Hit | null => {
  const words = wordsOf(typed);
  const name = by.name(row);
  if (hasAll(words, name)) return { by: "name" };
  const text = find((each) => hasAll(words, `${name} ${each}`), by.inside?.(row) ?? []);
  return text === undefined ? null : { by: "inside", text };
};

/** Within one facet any pick will do. All facets have to hold. */
export const keeps = <T>(by: Sifting<T>, ask: Ask) => (row: T): boolean =>
  hitOf(by, ask.words)(row) !== null &&
  every((facet) => {
    const picks = picksOf(ask, facet.id);
    return picks.length === 0 || some((value) => picks.includes(value), facet.of(row));
  }, by.facets);

export const ordered = <T, S extends string>(by: Sifting<T, S>, sort: S | null) => (rows: readonly T[]): readonly T[] => {
  const way = find((each) => each.id === sort, by.sorts);
  return way ? sortWith(way.compare, rows) : rows;
};

/** The filters in the box: only values that some row has, and those picked. */
export const kindsOf = <T>(by: Sifting<T>, ask: Ask, rows: readonly T[]): readonly FilterKind[] =>
  map((facet) => {
    const picked = picksOf(ask, facet.id);
    const there = new Set([...picked, ...flatMap((row: T) => [...facet.of(row)], [...rows])]);
    return {
      id: facet.id,
      label: facet.label,
      several: facet.several,
      choices: filter((choice) => there.has(choice.value), [...facet.choices]),
      picked,
    };
  }, [...by.facets]);
