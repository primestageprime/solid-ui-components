// ============================================
// PreviewGrid — Composite (Depth 2)
// Tags: shows:table, shows:text, does:view, data:table, role:container
// Composes Layout and Text. Zero CSS.
//
// What a form's fields come to, in a few rows of plain text under them: 140px
// columns, no lines, no sorting. For data to read or to sort use DenseTable.
// ============================================
import { type Component, For } from "solid-js";
import { LooseWrapRow, TightStack } from "../Layout";
import { createText } from "../Text";

const CELL = { width: "140px" } as const;
const CellText = createText({ variant: "sublabel", style: CELL });

export interface PreviewGridProps {
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}

const Line: Component<{ cells: readonly string[] }> = (props) => (
  <LooseWrapRow>
    <For each={props.cells}>{(cell) => <CellText>{cell}</CellText>}</For>
  </LooseWrapRow>
);

export const PreviewGrid: Component<PreviewGridProps> = (props) => (
  <TightStack>
    <Line cells={props.columns} />
    <For each={props.rows}>{(cells) => <Line cells={cells} />}</For>
  </TightStack>
);
