// stackWords — what the corner of a card in ChoiceStacks says about how many
// choices it holds. Pure.
import { filter } from "../../fn";
import type { ChoiceStackGroup, StackedChoice } from "./types";

export const selectedIn = (choices: readonly StackedChoice[]): number =>
  filter((choice) => choice.selected, choices).length;

const optionsOf = (n: number): string =>
  n === 1 ? "1 option" : `${n} options`;

/** "3 of 7 match", while the rest is filtered out. */
export const matchWords = (group: ChoiceStackGroup): string | undefined =>
  group.choices.length < group.total
    ? `${group.choices.length} of ${group.total} match`
    : undefined;

/** The words of a stack: "3 of 7 match", "2 of 7 in", or "7 options". */
export const stackWords = (group: ChoiceStackGroup): string => {
  const selected = selectedIn(group.choices);
  const held =
    selected === 0
      ? optionsOf(group.total)
      : `${selected} of ${group.total} in`;
  return matchWords(group) ?? held;
};

/** What a stack shows on top: what is in, then the first of the rest. */
export const faceOf = (
  choices: readonly StackedChoice[],
  size: number,
): readonly StackedChoice[] =>
  [
    ...filter((choice) => choice.selected, choices),
    ...filter((choice) => !choice.selected, choices),
  ].slice(0, size);
