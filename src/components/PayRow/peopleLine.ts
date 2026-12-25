import { filter, find, join, map } from "../../fn";

// The line under a role's name: who is in the role. Pure.

const words = (name: string): readonly string[] => name.trim().split(/\s+/);

/** How each name reads beside others: the first name, and the last one's initial where two people
 *  share a first name. One name alone reads in full. */
export const shortNames = (people: readonly string[]): readonly string[] => {
  if (people.length === 1) return people;
  const firsts = map((name: string) => words(name)[0], people);
  return map((name: string, i: number) => {
    const all = words(name);
    const shared = filter((first) => first === firsts[i], firsts).length > 1;
    return shared && all.length > 1 ? `${all[0]} ${all[all.length - 1][0]}.` : all[0];
  }, people);
};

/** The first `shown` names, then how many heads are not shown. */
const lineOf = (names: readonly string[], heads: number, shown: number): string =>
  `${join(", ", names.slice(0, shown))}${heads > shown ? ` +${heads - shown}` : ""}`;

/** The most names that fit in `width`, and at least one. `measure` is the width of a text. */
export const peopleLine = (people: readonly string[], heads: number, width: number, measure: (text: string) => number): string => {
  const names = shortNames(people);
  const counts = map((_: string, i: number) => names.length - i, names);
  return names.length === 0 ? "" : lineOf(names, heads, find((n: number) => measure(lineOf(names, heads, n)) <= width, counts) ?? 1);
};
