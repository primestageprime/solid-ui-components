// The data that a page gives ChoiceStacks.
import type { DragSource } from "../../hooks/createDragTransfer";
import type { ItemAction } from "../ChoiceCards/itemAction";
import type { ItemRemove } from "../ChoiceCards/itemRemove";
import type { FilterBoxProps } from "../FilterBox";

/** How many choices a card can show before its group is a stack. */
export const STACK_CARD_SIZES = [1, 2, 3, 4] as const;
export type StackCardSize = (typeof STACK_CARD_SIZES)[number];

export interface StackedChoice {
  /** Unique among all the groups. */
  readonly id: string;
  readonly name: string;
  /** Where it comes from and when it starts: "Payroll · from Jun 1". */
  readonly source: string;
  /** What it changes: "-$5K/mo". Leave it out when there is no figure for the
   *  choice on its own. */
  readonly effect?: string;
  /** It is in the thing the reader builds. */
  readonly selected: boolean;
  /** Puts it in, or takes it out: the plus or the minus in its corner, and a
   *  press on the card. */
  readonly put: ItemAction;
  readonly edit?: ItemAction;
  readonly remove?: ItemRemove;
  /** Opens the page the choice comes from. */
  readonly open?: ItemAction;
  /** `drag.source(choice, choice.name)`, with `drag` from
   *  `createDragTransfer`. */
  readonly drag?: DragSource;
}

export interface ChoiceStackGroup {
  readonly id: string;
  /** Who or what the choices are about: "Truck rental". */
  readonly name: string;
  /** What they set: "Rent a truck". */
  readonly note: string;
  /** How many choices the group holds, with the ones that are filtered out. */
  readonly total: number;
  /** The choices to show, filtered and sorted by the page. */
  readonly choices: readonly StackedChoice[];
}

export interface StackSort<Id extends string> {
  /** Only the names: "Start day". The words "Sort by" stand in front. */
  readonly options: readonly { readonly id: Id; readonly label: string }[];
  readonly picked: Id;
  readonly onPick: (id: Id) => void;
}

/** What the frame around the cards takes (ChoicePanel). */
export interface ChoicePanelData<SortId extends string> {
  /** What the cards are, at the top left: "Options". */
  label: string;
  /** What a reader can do with them, at the right end of the same line. */
  hint: string;
  /** How many choices a card shows. */
  cardSize: StackCardSize;
  /** Lets the reader change it, in the bar, right of the sort. */
  onCardSize?: (size: StackCardSize) => void;
  filter: FilterBoxProps;
  sort: StackSort<SortId>;
  /** Shown when no choice is left. */
  empty: {
    readonly message: string;
    readonly action?: Pick<ItemAction, "label" | "onClick">;
  };
  /** The cards scroll back to the top when this changes. Make it from what the
   *  reader filters and sorts by. */
  topKey: string;
}

export interface ChoiceStacksProps<SortId extends string = string>
  extends ChoicePanelData<SortId> {
  /** All the groups, in the order to show them. Keep a group whose choices are
   *  all filtered out: it isn't drawn, but it stays open if it is the open one.
   *  A group with more choices than `cardSize` is a stack. */
  groups: readonly ChoiceStackGroup[];
}
