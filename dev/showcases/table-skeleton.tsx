// TableSkeleton — over the table it stands for, and the same for a FieldTable.
import type { Component } from "solid-js";
import {
  DenseLabelTable,
  FieldTable,
  type TableColumn,
  fields,
  statusCol,
  textCol,
  intCol,
} from "../../src";
import { FieldTableSkeleton, TableSkeleton } from "../../src/components/TableSkeleton";
import { MutedBody, SectionTitle } from "../../src/components/Text";

interface Yard {
  name: string;
  state: string;
  orders: number;
}

const ROWS: Yard[] = [
  { name: "North Yard", state: "open", orders: 42 },
  { name: "River Dock", state: "closed", orders: 17 },
  { name: "Hill Store", state: "open", orders: 8 },
];

const SAMPLE: Yard = { name: "Long Yard", state: "open", orders: 20 };

const COLUMNS: TableColumn<Yard>[] = [
  textCol<Yard>("name", "Yard", { data: ROWS }),
  statusCol<Yard>("state", "State", { data: ROWS }),
  intCol<Yard>("orders", "Orders", { data: ROWS }),
];

const REGISTRY = {
  name: fields.nameCol<Yard>("name"),
  orders: fields.intCol<Yard>("orders"),
};

export const TableSkeletonShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>TableSkeleton</SectionTitle>
      <MutedBody>The same table and the same columns, with a bar in each cell.</MutedBody>
      <TableSkeleton table={DenseLabelTable} columns={COLUMNS} rows={ROWS.length} sample={SAMPLE} />
      <DenseLabelTable columns={COLUMNS} data={ROWS} />
      <FieldTableSkeleton
        fields={["name", "orders"]}
        registry={REGISTRY}
        rows={ROWS.length}
        maxRows={5}
        sample={SAMPLE}
      />
      <FieldTable fields={["name", "orders"]} registry={REGISTRY} data={ROWS} maxRows={5} />
    </div>
  </div>
);
