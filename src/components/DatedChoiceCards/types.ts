// The data that a page gives DatedChoiceCards.
import type { JSX } from "@solidjs/web";
import type { DragSource } from "../../hooks/createDragTransfer";
import type { ChoicePanelData } from "../ChoiceStacks/types";

/** A list that always has something in it. */
export type NonEmptyList<T> = readonly [T, ...T[]];

type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
type Small =
  | "a"
  | "b"
  | "c"
  | "d"
  | "e"
  | "f"
  | "g"
  | "h"
  | "i"
  | "j"
  | "k"
  | "l"
  | "m"
  | "n"
  | "o"
  | "p"
  | "q"
  | "r"
  | "s"
  | "t"
  | "u"
  | "v"
  | "w"
  | "x"
  | "y"
  | "z";
/** Text that isn't blank. A text in the code just works: "Always". For any
 *  other text, ask `isStartLabel`. */
export type StartLabel = `${Digit | Small | Uppercase<Small>}${string}`;

/** When choices start: a day, or words where there is no day. */
export type ChoiceStart =
  /** "2027-03-04". A day as text, so a time zone can't move it. */
  | { readonly kind: "day"; readonly day: string }
  /** "Always", "No start day", "When cash reaches $50k". */
  | { readonly kind: "words"; readonly label: StartLabel };

/** What a choice changes. Both take the same room, so nothing moves when the
 *  figure arrives. */
export type ChoiceEffect =
  /** Written by the page: "-$5K/mo". */
  | { readonly kind: "known"; readonly text: string }
  | { readonly kind: "working out" };

export interface DatedChoice {
  /** Unique among all the cards. */
  readonly id: string;
  /** What it sets something to: "$150,000 a year". */
  readonly name: string;
  /** The ids of the choices that can't be in together with this one. They can be
   *  under another start or on another card. One side is enough: this one
   *  excludes that one also when only that one says so. */
  readonly excludes: readonly string[];
  /** Whether it can be changed. When it can't, its line has only the delete
   *  button, in the same place. */
  readonly editable: boolean;
  /** Short quiet texts under the name, such as where it comes from. */
  readonly notes?: readonly string[];
  /** Leave it out when the page shows no figure for a choice on its own. */
  readonly effect?: ChoiceEffect;
  /** `drag.source(choice, choice.name)`, with `drag` from
   *  `createDragTransfer`. */
  readonly drag?: DragSource;
  /** More about it, for a reader who rests the pointer on its line or moves the
   *  keyboard there, such as where it comes from. It takes no room. */
  readonly about?: () => JSX.Element;
}

/** A start, and what can start then. */
export interface DatedChoices {
  readonly start: ChoiceStart;
  /** In the order to show them. Choices that exclude each other are drawn
   *  together, at the place of the first one. */
  readonly choices: NonEmptyList<DatedChoice>;
}

/** One thing that has choices, such as a person. */
export interface DatedChoiceCard {
  readonly id: string;
  readonly name: string;
  readonly starts: NonEmptyList<DatedChoices>;
}

/** What the choices go into. */
export type ChoiceTarget =
  /** Nothing is open to put a choice in. `hint` says what to do first. */
  | { readonly kind: "closed"; readonly hint: string }
  /** `chosen` holds the ids of the choices that are in. */
  | { readonly kind: "open"; readonly chosen: ReadonlySet<string> };

/** The bar is the one of ChoiceStacks and takes the same data: `label`, `hint`,
 *  `filter`, `sort`, `cardSize`, `onCardSize`, `empty` and `topKey`. A card with
 *  more choices than `cardSize` shows the first ones and each one that is in,
 *  then "12 more". */
export interface DatedChoiceCardsProps<SortId extends string = string>
  extends ChoicePanelData<SortId> {
  /** All the cards in the order to show them, with the choices that a filter
   *  hides. */
  cards: readonly DatedChoiceCard[];
  target: ChoiceTarget;
  /** Shows only these choices. A start or a card with none left isn't drawn. A
   *  choice keeps its mark, also when the filter hides what it excludes. Leave it
   *  out to show them all. When nothing is left, `empty` shows. */
  only?: ReadonlySet<string>;
  /** A press on a choice, in or out. The page decides what it does. */
  onPress: (choiceId: string) => void;
  /** Only for a choice that is `editable`. */
  onEdit: (choiceId: string) => void;
  onDelete: (choiceId: string) => void;
  /** Deletes all the choices of a card, also the ones that aren't shown. */
  onDeleteAll: (cardId: string) => void;
}
