// ============================================
// ChoiceCards — Composite (Depth 3)
// Tags: shows:card, shows:button, does:select, does:drag, data:grouped, role:section
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// DEPRECATED (Adlai, 2026-12-23): use ChoiceStacks (../ChoiceStacks), which keeps
// a long list short. ChoiceCards stays, unchanged, until its last page moves.
//
// Everything a reader can put into the thing they build, as cards under a
// labelled divider for each group:
//
//   ─────────── Price · pick one ───────────
//   ┌──────────────────────┐ ┌──────────────────────┐
//   │ $24 a seat    ✎ 🗑 ↗ │ │ $29 a seat    ✎ 🗑 ↗ │
//   │ License · from May 1 │ │ License · from May 1 │
//   │              +$4k/mo │ │              +$9k/mo │
//   └──────────────────────┘ └──────────────────────┘
//
// A press puts a card in or takes it out. A drag carries it to a place that
// takes it (`createDragTransfer`). The pencil edits it, the trash can deletes it
// (or a minus takes it out), and the arrow opens the page it comes from. No
// button presses the card.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { type Component, Show } from "solid-js";
import type { DragSource } from "../../hooks/createDragTransfer";
import { EachById } from "../../internal/liveById";
import { EntityCard } from "../EntityCard";
import { LabeledDivider } from "../LabeledDivider";
import { HugClusterRow, LooseFillCardGrid, NarrowStack } from "../Layout";
import { TooltipIconButton } from "../TooltipIconButton";
import type { ItemAction } from "./itemAction";
import { type ItemRemove, RemoveButton } from "./itemRemove";

export interface Choice {
  readonly id: string;
  readonly name: string;
  /** Where it comes from and when it starts: "License · from May 1". */
  readonly source: string;
  /** What it changes: "+$4k/mo". Leave it out when there is no figure for the
   *  choice on its own. */
  readonly effect?: string;
  /** It is in the thing the reader builds. */
  readonly selected: boolean;
  readonly edit?: ItemAction;
  readonly remove?: ItemRemove;
  /** Opens the page the choice comes from. */
  readonly open?: ItemAction;
  /** `drag.source(choice, choice.name)`, with `drag` from
   *  `createDragTransfer`. */
  readonly drag?: DragSource;
}

export interface ChoiceGroup {
  readonly id: string;
  /** What the group sets, and its rule: "Price · pick one". */
  readonly label: string;
  readonly choices: readonly Choice[];
}

export interface ChoiceCardsProps {
  groups: readonly ChoiceGroup[];
  /** Puts the choice in, or takes it out. */
  onPress: (id: string) => void;
}

const Buttons: Component<{ choice: Choice }> = (props) => (
  // A click on a button must not press the card.
  <HugClusterRow onClick={(e: MouseEvent) => e.stopPropagation()}>
    <Show when={props.choice.edit}>
      {(edit) => <TooltipIconButton icon="edit" {...edit()} />}
    </Show>
    <Show when={props.choice.remove}>
      {(remove) => <RemoveButton remove={remove()} />}
    </Show>
    <Show when={props.choice.open}>
      {(open) => <TooltipIconButton icon="arrow-up-right" {...open()} />}
    </Show>
  </HugClusterRow>
);

/** @deprecated Use ChoiceStacks. */
export const ChoiceCards: Component<ChoiceCardsProps> = (props) => (
  <NarrowStack>
    {/* By id, so a card keeps the keyboard when the page passes a new list. */}
    <EachById each={props.groups}>
      {(group) => (
        <>
          <LabeledDivider label={group().label} />
          <LooseFillCardGrid>
            <EachById each={group().choices}>
              {(choice) => (
                <EntityCard
                  identifier={choice().name}
                  status={<Buttons choice={choice()} />}
                  timing={choice().source}
                  counts={choice().effect}
                  selected={choice().selected}
                  drag={choice().drag}
                  onClick={() => props.onPress(choice().id)}
                />
              )}
            </EachById>
          </LooseFillCardGrid>
        </>
      )}
    </EachById>
  </NarrowStack>
);
