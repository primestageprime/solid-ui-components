// A PHRASE: words with names in them. A name is what someone called a thing, such
// as an option or a scenario. It can hold any words ("More ordinary jobs: starts"),
// so a sentence must say which words are the name. Here the type says it, and
// `PhraseText` draws it. Pure: no component, no signal.

import { flatMap, map } from "../../fn";

/** The name of a thing. */
export interface Named {
  readonly name: string;
}

/** Plain words, one name, or both in order. A plain string has no name in it. */
export type Phrase = string | Named | readonly (string | Named)[];

export const named = (name: string): Named => ({ name });

/** The parts in order, with no empty words. */
export const partsOf = (phrase: Phrase): readonly (string | Named)[] =>
  phrase === "" ? [] : typeof phrase === "string" || "name" in phrase ? [phrase] : phrase;

/**
 * A sentence around names and other phrases.
 *
 * @example
 *   phrase`${named("Lean year")} has nothing for ${named("Raise Bob 10%")} to change.`
 */
export const phrase = (words: TemplateStringsArray, ...holes: readonly Phrase[]): Phrase =>
  flatMap((i: number) => [...partsOf(words[i]), ...partsOf(holes[i] ?? "")], [...words.keys()]);

const LIST = new Intl.ListFormat("en");

/** "A, B, and C", where each can be a name. */
export const phraseList = (items: readonly Phrase[]): Phrase => {
  // The list's own words come from `Intl`, so each item goes in as its index.
  const parts = LIST.formatToParts(map(String, [...items.keys()]));
  return flatMap(({ type, value }: (typeof parts)[number]) => partsOf(type === "element" ? items[Number(value)] : value), parts);
};

const wordsOf = (part: string | Named): string => (typeof part === "string" ? part : part.name);

/** The words alone, for a label or a message that is only text. */
export const plainWords = (phrase: Phrase): string => {
  const words = map(wordsOf, partsOf(phrase));
  return words.join("");
};
