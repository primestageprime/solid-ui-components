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

/** The names that the line shows, in the order of the people, and how many heads it does not. */
export interface ShownPeople {
  readonly names: readonly string[];
  readonly more: number;
}

/** What stands between two names. */
export const BETWEEN = ", ";
/** The heads that are not shown, in words. Empty for none. */
export const moreText = (more: number): string => (more > 0 ? ` +${more}` : "");
export const textOf = ({ names, more }: ShownPeople): string => `${join(BETWEEN, names)}${moreText(more)}`;

/** The most names that fit in `width`, and at least one. `measure` is the width of a text. */
export const peopleShown = (people: readonly string[], heads: number, width: number, measure: (text: string) => number): ShownPeople => {
  const names = shortNames(people);
  const first = (shown: number): ShownPeople => ({ names: names.slice(0, shown), more: Math.max(0, heads - shown) });
  const counts = map((_: string, i: number) => names.length - i, names);
  return first(find((n: number) => measure(textOf(first(n))) <= width, counts) ?? 1);
};
