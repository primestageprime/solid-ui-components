// place — whether a card is selected, and which side of a pair it is. Pure.
import type { PairPlace } from "./pairPlace";

/** A side of a pair. `held` is false while it is only tried, by a hover. */
export interface PairSide {
  readonly side: PairPlace;
  readonly held: boolean;
}

/** A card that is selected: as one of any number, or as a side of a pair. */
export type OutcomePlace = "selected" | PairSide;

export const isHeld = (place: OutcomePlace | undefined): boolean =>
  place === "selected" || place?.held === true;

/** Its side of a pair, or undefined when it has none. */
export const sideOf = (
  place: OutcomePlace | undefined,
): PairSide | undefined => (place === "selected" ? undefined : place);

/** The place of a card when `selected` is selected, in the order of the
 *  presses. Two are a pair, and the first is the primary. */
export const placeAmong = (
  selected: readonly string[],
  id: string,
): OutcomePlace | undefined => {
  const at = selected.indexOf(id);
  if (at < 0) return undefined;
  if (selected.length !== 2) return "selected";
  return { side: at === 0 ? "primary" : "secondary", held: true };
};
