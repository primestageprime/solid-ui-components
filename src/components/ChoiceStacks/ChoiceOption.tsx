// ============================================
// ChoiceOption — Composite (Depth 3)
// Tags: shows:card, shows:button, does:select, does:drag, data:scalar, role:row
// Owns zero CSS files and zero inline style={}.
//
// One choice in ChoiceStacks: an EntityCard with a plus or a minus in its corner.
// A press on the card does the same as the corner. Edit, delete and open are
// faint until the card is hovered or has the keyboard. No button presses the
// card. Private to ChoiceStacks.
// ============================================
import { type Component, Show } from "solid-js";
import { RemoveButton } from "../ChoiceCards/itemRemove";
import { EntityCard } from "../EntityCard";
import { HugClusterRow } from "../Layout";
import { TooltipIconButton } from "../TooltipIconButton";
import { FaintButtons } from "./ChoiceStacksParts";
import type { StackedChoice } from "./types";

const hasButtons = (choice: StackedChoice): boolean =>
  Boolean(choice.edit || choice.remove || choice.open);

export const ChoiceOption: Component<{ choice: StackedChoice }> = (props) => (
  <EntityCard
    identifier={props.choice.name}
    selected={props.choice.selected}
    drag={props.choice.drag}
    onClick={props.choice.put.disabled ? undefined : props.choice.put.onClick}
    status={
      <HugClusterRow onClick={(e: MouseEvent) => e.stopPropagation()}>
        <TooltipIconButton
          icon={props.choice.selected ? "minus" : "plus"}
          {...props.choice.put}
        />
      </HugClusterRow>
    }
    timing={props.choice.source}
    progress={
      <Show when={hasButtons(props.choice)}>
        <FaintButtons>
          <Show when={props.choice.edit}>
            {(edit) => <TooltipIconButton icon="edit" {...edit()} />}
          </Show>
          <Show when={props.choice.remove}>
            {(remove) => <RemoveButton remove={remove()} />}
          </Show>
          <Show when={props.choice.open}>
            {(open) => <TooltipIconButton icon="arrow-up-right" {...open()} />}
          </Show>
        </FaintButtons>
      </Show>
    }
    counts={props.choice.effect}
  />
);
