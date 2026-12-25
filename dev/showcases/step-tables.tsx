// StepTables — see COMPONENTS.md.
import type { Component } from "solid-js";
import {
  PairedTables,
  StepTables,
  WidePairedTables,
} from "../../src/components/StepTables";
import { StripedTable, type TableColumn } from "../../src/components/Table";
import { SectionTitle } from "../../src/components/Text";

interface Row {
  readonly name: string;
  readonly side: "out" | "in";
  readonly total: string;
}
const ROWS: readonly Row[] = [
  { name: "Pine Street Rent", side: "out", total: "$4,200" },
  { name: "Harbor Lumber", side: "out", total: "$2,140" },
  { name: "Orchard Homes", side: "in", total: "$12,600" },
];
const SIDES = [
  { side: "out", title: "Expenses", empty: "No expenses" },
  { side: "in", title: "Revenue", empty: "No revenue" },
] as const;
const columns = (together: boolean): TableColumn<Row>[] => [
  { id: "name", header: "Payee", accessor: (r) => r.name },
  ...(together
    ? [
        {
          id: "side",
          header: "Side",
          accessor: (r: Row) => (r.side === "in" ? "Revenue" : "Expense"),
        },
      ]
    : []),
  { id: "total", header: "Total", align: "right", accessor: (r) => r.total },
];

export const StepTablesShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>StepTables</SectionTitle>
      <div class="step-tables-demo">
        <StepTables
          note="3 of 4 checked"
          hint="Silence counts to the last day in the file."
        >
          <PairedTables
            rows={ROWS}
            sides={SIDES}
            sideOf={(row) => row.side}
            table={(rows, together) => (
              <StripedTable
                data={[...rows()]}
                columns={columns(together)}
                fit={together}
              />
            )}
          />
        </StepTables>
      </div>
      <div class="step-tables-demo">
        <StepTables note="WidePairedTables: two tables from 1600px">
          <WidePairedTables
            rows={ROWS}
            sides={SIDES}
            sideOf={(row) => row.side}
            table={(rows, together) => (
              <StripedTable
                data={[...rows()]}
                columns={columns(together)}
                fit={together}
              />
            )}
          />
        </StepTables>
      </div>
    </div>
  </div>
);
