// ============================================
// DatedChoiceCards — Composite (Depth 4)
// Tags: shows:card, shows:date, shows:button, does:select, does:filter, does:expand, does:drag, data:grouped, role:panel
// The types are settled (types.ts). The drawing comes next.
// ============================================
import { type Component, For } from "solid-js";
import { NarrowStack } from "../Layout";
import { TextLabel } from "../Text";
import type { DatedChoiceCardsProps } from "./types";

export const DatedChoiceCards: Component<DatedChoiceCardsProps> = (props) => (
  <NarrowStack>
    <For each={props.cards}>{(card) => <TextLabel>{card.name}</TextLabel>}</For>
  </NarrowStack>
);
