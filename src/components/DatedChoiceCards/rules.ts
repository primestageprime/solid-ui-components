// The rules of DatedChoiceCards: which choices exclude each other, how the
// choices of a start stand together, and which of them a card shows. Pure.
import { filter, flatMap, map, some } from "../../fn";
import type {
  ChoiceStart,
  DatedChoice,
  DatedChoiceCard,
  StartLabel,
} from "./types";

export const isStartLabel = (text: string): text is StartLabel =>
  text.trim() !== "";

export const startWords = (start: ChoiceStart): string =>
  start.kind === "day" ? start.day : start.label;

export const choicesOf = (card: DatedChoiceCard): readonly DatedChoice[] =>
  flatMap((at) => [...at.choices], card.starts);

/** For each choice, the ids that can't be in together with it. */
export type Exclusions = ReadonlyMap<string, ReadonlySet<string>>;
const NONE: ReadonlySet<string> = new Set();

/** Reads `excludes` both ways, over all the cards. A choice can't exclude
 *  itself. */
export const exclusionsOf = (
  choices: readonly DatedChoice[],
): Exclusions => {
  const pairs = flatMap(
    (choice) =>
      flatMap(
        (id): (readonly [string, string])[] =>
          id === choice.id
            ? []
            : [
                [choice.id, id],
                [id, choice.id],
              ],
        choice.excludes,
      ),
    choices,
  );
  const found = new Map<string, Set<string>>();
  for (const [a, b] of pairs) found.set(a, (found.get(a) ?? new Set()).add(b));
  return found;
};

export const excludedBy = (
  id: string,
  exclusions: Exclusions,
): ReadonlySet<string> => exclusions.get(id) ?? NONE;

/** A circle stands beside something else that it excludes. A square doesn't. */
export type ChoiceMarkShape = "circle" | "square";
export const shapeOf = (id: string, exclusions: Exclusions): ChoiceMarkShape =>
  excludedBy(id, exclusions).size > 0 ? "circle" : "square";

/** The names of what goes out when this choice goes in. An id that the data
 *  doesn't hold has no name, so it is left out. */
export const replacedNames = (
  id: string,
  chosen: ReadonlySet<string>,
  exclusions: Exclusions,
  nameOf: ReadonlyMap<string, string>,
): readonly string[] =>
  chosen.has(id)
    ? []
    : flatMap((other) => {
        const name = nameOf.get(other);
        return chosen.has(other) && name !== undefined ? [name] : [];
      }, [...excludedBy(id, exclusions)]);

/** Choices that stand together, with more room around them. */
export interface ChoiceBlock {
  readonly shape: ChoiceMarkShape;
  readonly choices: readonly DatedChoice[];
}

/** The choices that `from` reaches through what excludes what. */
const reached = (
  from: ReadonlySet<string>,
  choices: readonly DatedChoice[],
  exclusions: Exclusions,
): ReadonlySet<string> => {
  const ids = map((choice: DatedChoice) => choice.id, choices);
  const next = new Set([
    ...from,
    ...filter(
      (id) => some((other) => from.has(other), [...excludedBy(id, exclusions)]),
      ids,
    ),
  ]);
  return next.size === from.size ? from : reached(next, choices, exclusions);
};

/** Two blocks of squares in a row are one. */
const inFront = (
  block: ChoiceBlock,
  [next, ...rest]: readonly ChoiceBlock[],
): readonly ChoiceBlock[] => {
  if (next === undefined) return [block];
  return block.shape === "square" && next.shape === "square"
    ? [
        { shape: "square", choices: [...block.choices, ...next.choices] },
        ...rest,
      ]
    : [block, next, ...rest];
};

/** The choices of one start, in blocks: circles that are connected through what
 *  they exclude, and squares in a row. In the page's order, but a connected
 *  circle moves up to the first one of its block. A circle whose others are all
 *  somewhere else is a block of its own. */
export const blocksOf = (
  choices: readonly DatedChoice[],
  exclusions: Exclusions,
): readonly ChoiceBlock[] => {
  const [first] = choices;
  if (first === undefined) return [];
  if (shapeOf(first.id, exclusions) === "circle") {
    const ids = reached(new Set([first.id]), choices, exclusions);
    return [
      { shape: "circle", choices: filter((c) => ids.has(c.id), choices) },
      ...blocksOf(
        filter((c) => !ids.has(c.id), choices),
        exclusions,
      ),
    ];
  }
  return inFront(
    { shape: "square", choices: [first] },
    blocksOf(choices.slice(1), exclusions),
  );
};

/** The blocks with only the choices that show. */
export const showing = (
  [block, ...rest]: readonly ChoiceBlock[],
  shown: ReadonlySet<string>,
): readonly ChoiceBlock[] => {
  if (block === undefined) return [];
  const choices = filter((choice) => shown.has(choice.id), block.choices);
  const after = showing(rest, shown);
  return choices.length > 0
    ? inFront({ shape: block.shape, choices }, after)
    : after;
};

/** The ids that a card shows while it is folded: the first `limit`, and each one
 *  that has to show. */
export const foldedTo = (
  ids: readonly string[],
  limit: number,
  hasToShow: (id: string) => boolean,
): readonly string[] => {
  const most = Math.max(1, Math.floor(limit));
  return filter((id, i) => i < most || hasToShow(id), ids);
};
