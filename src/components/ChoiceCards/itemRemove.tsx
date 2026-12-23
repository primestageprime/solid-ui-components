// itemRemove — the remove button of a thing that a reader puts together: a card
// in ChoiceCards, a row in AssemblyTree. One icon rule for both.
import type { Component } from "solid-js";
import { RowDeleteButton } from "../TooltipIconButton";
import type { ItemAction } from "./itemAction";

export interface ItemRemove extends ItemAction {
  /** True deletes the thing itself (a trash can). False takes it out of what
   *  holds it (a minus), and it stays elsewhere. */
  readonly deletes: boolean;
}

export const RemoveButton: Component<{ remove: ItemRemove }> = (props) => (
  <RowDeleteButton
    icon={props.remove.deletes ? "trash" : "minus"}
    label={props.remove.label}
    disabled={props.remove.disabled}
    onClick={props.remove.onClick}
  />
);
