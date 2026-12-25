// ============================================
// TooltipTable — Composite (Depth 2)
// Tags: shows:tooltip, shows:table, does:hover, data:table, role:overlay
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity).
//
// The CONTENT of a wide Tooltip: a title, one sentence, then a table with one
// row per item. The first column is the item's name (semibold); the other
// columns are values. A value cell can take a colour as data, for example a
// scenario's own colour in the column that names that scenario.
//
//   Baseline updates Lean did not take            ← title
//   The Baseline changed these configs. …         ← sentence (wraps)
//   Config     Baseline was  Baseline now  Lean uses
//   Rent       $4,000        $4,200        $3,900   ← last cell in Lean's colour
//
// Composes ContentStack (Layout), EmphasisBody / TextSublabel (Text) and
// KVTable / CellRow / DataHeader / Cell (the Cell family). Put it in a
// Tooltip's `content`: `<Tooltip content={() => <TooltipTable … />}>`. The
// Tooltip caps its own width at 600px and the text wraps inside it.
//
// Data-only: no factory and no curried variant (the MutableList rule).
//
// Approved by the owner, 2026-12-10.
// ============================================
import { type Component, For } from "solid-js";
import { Cell, CellRow, DataHeader, KVTable } from "../Cell";
import { ContentStack } from "../Layout";
import { EmphasisBody, TextSublabel } from "../Text";

/** One value cell: plain text, or text in a colour (any CSS colour). */
export type TooltipTableCell = string | { text: string; color?: string };

/** One row: the name in the first column, then one cell per value column. */
export interface TooltipTableRow {
  name: string;
  cells: readonly TooltipTableCell[];
}

export interface TooltipTableProps {
  /** The bold first line. */
  title: string;
  /** One sentence under the title, muted. It wraps. */
  sentence: string;
  /** Column headings, the name column first. */
  columns: readonly string[];
  /** The rows, in display order. */
  rows: readonly TooltipTableRow[];
}

const cellText = (cell: TooltipTableCell): string =>
  typeof cell === "string" ? cell : cell.text;

const cellColor = (cell: TooltipTableCell): string | undefined =>
  typeof cell === "string" ? undefined : cell.color;

/** A title, a sentence and a name-first table, as Tooltip content. */
export const TooltipTable: Component<TooltipTableProps> = (props) => (
  <ContentStack>
    <EmphasisBody>{props.title}</EmphasisBody>
    <TextSublabel>{props.sentence}</TextSublabel>
    <KVTable
      header={
        <CellRow>
          <For each={props.columns}>
            {(heading) => <DataHeader>{heading}</DataHeader>}
          </For>
        </CellRow>
      }
    >
      <For each={props.rows}>
        {(row) => (
          <CellRow>
            <Cell weight="semibold">{row.name}</Cell>
            <For each={row.cells}>
              {(cell) => <Cell color={cellColor(cell)}>{cellText(cell)}</Cell>}
            </For>
          </CellRow>
        )}
      </For>
    </KVTable>
  </ContentStack>
);
