// ============================================
// ListHeader — Composite (Depth 2)
// Tags: shows:header, shows:text, shows:button, does:click, data:scalar, role:header
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// The line above a list: its label at the left and its add button at the far
// right. Every list a person can add to starts with this line (Peter,
// 2026-12-23: "there should be a label on the top left on the same line ... You
// should have a button to add new items"). A table has this line already, its
// header row, so TreeTable draws the same `ListAddButton` there.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { type Component, Show } from "solid-js";
import { SpreadRow } from "../Layout";
import { SectionLabel } from "../Section";
import { TooltipIconButton } from "../TooltipIconButton";

/** How a list takes a new item. */
export interface ListAdd {
  /** What the button adds, as its hover text and its name: "New scenario". */
  readonly label: string;
  readonly onAdd: () => void;
}

export interface ListHeaderProps {
  /** What the list holds. */
  label: string;
  /** Adds the button. Omit for a list a person can't add to. */
  add?: ListAdd;
}

/** The plus at the end of a list's label line. */
export const ListAddButton: Component<{ add: ListAdd }> = (props) => (
  <TooltipIconButton
    icon="plus"
    label={props.add.label}
    onClick={() => props.add.onAdd()}
  />
);

export const ListHeader: Component<ListHeaderProps> = (props) => (
  <SpreadRow>
    <SectionLabel>{props.label}</SectionLabel>
    <Show when={props.add}>{(add) => <ListAddButton add={add()} />}</Show>
  </SpreadRow>
);
