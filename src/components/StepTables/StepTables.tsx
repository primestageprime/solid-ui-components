// ============================================
// StepTables — Composite (Depth 2)
// Tags: shows:table, shows:text, does:layout, data:table, role:section
// Composes Feedback, Layout and Text. Zero CSS.
//
// One step whose answer is a table: a note, a hint and a warning, each on a
// line of its own, then the tables, which fill the height that is left. With
// `empty` the step has nothing to answer and shows only that line.
//
// Give the tables `fill`, so each one scrolls inside its own frame. For two
// kinds of row in two tables use PairedTables.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { MutedEmptyState } from "../Feedback";
import { FillColumn } from "../Layout";
import { MutedBody, StepNote, WarningBody } from "../Text";

export interface StepTablesProps {
  /** Why there is nothing to answer. It stands in for all the rest. */
  empty?: string;
  /** Where the answer stands: "3 of 5 checked". */
  note?: string;
  /** How to read the tables. */
  hint?: string;
  /** What is wrong with the figures. */
  warning?: string;
  children: JSX.Element;
}

export const StepTables: Component<StepTablesProps> = (props) => (
  <FillColumn>
    <Show
      when={!props.empty}
      fallback={<MutedEmptyState message={props.empty ?? ""} />}
    >
      <Show when={props.note}>
        <StepNote>{props.note}</StepNote>
      </Show>
      <Show when={props.hint}>
        <MutedBody>{props.hint}</MutedBody>
      </Show>
      <Show when={props.warning}>
        <WarningBody>{props.warning}</WarningBody>
      </Show>
      {props.children}
    </Show>
  </FillColumn>
);
