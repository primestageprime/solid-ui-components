// SiftedTable showcase — the filter and the sort over a tree and over flat
// tables, on made-up rows.
import { type Component, createSignal } from "solid-js";
import type { AssemblyTree } from "../../src/components/AssemblyTree";
import { TwoUpGrid } from "../../src/components/Layout";
import { SelectableTable, StripedLabelTable, type TableColumn, createSelectionStore } from "../../src/components/Table";
import { SiftedAssemblyTree, SiftedTable, SiftedTreeTable, type Sifting, createSift } from "../../src/components/TableSift";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { map } from "../../src/fn";

const choicesOf = (values: readonly string[]) => map((value) => ({ value, label: value, tag: value }), values);

interface Job { readonly id: string; readonly name: string; readonly crew: string; readonly hours: number; readonly parts?: readonly Job[] }
const JOBS: readonly Job[] = [
  { id: "wall", name: "Retaining wall", crew: "Stone", hours: 220, parts: [{ id: "dig", name: "Dig out", crew: "Earth", hours: 60 }, { id: "lay", name: "Lay stone", crew: "Stone", hours: 160 }] },
  { id: "plant", name: "Spring planting", crew: "Garden", hours: 90, parts: [{ id: "beds", name: "Dig the beds", crew: "Garden", hours: 30 }, { id: "trees", name: "Trees", crew: "Garden", hours: 60 }] },
  { id: "drain", name: "Drainage", crew: "Earth", hours: 110 },
];
const BY: Sifting<Job> = {
  name: (j) => j.name,
  inside: (j) => map((p) => p.name, j.parts ?? []),
  facets: [{ id: "crew", label: "Crew", several: (n) => `${n} crews`, choices: choicesOf(["Earth", "Garden", "Stone"]), of: (j) => [j.crew] }],
  sorts: [],
};
/** For a list whose headers don't sort. */
const BY_SORTED: Sifting<Job, "name" | "hours"> = {
  ...BY,
  sorts: [
    { id: "name", label: "Name", compare: (a, b) => a.name.localeCompare(b.name) },
    { id: "hours", label: "Most hours", compare: (a, b) => b.hours - a.hours },
  ],
};
const COLUMNS: TableColumn<Job>[] = [
  { id: "name", header: "Job", accessor: (j) => j.name, sortable: true },
  { id: "crew", header: "Crew", accessor: (j) => j.crew, sortable: true },
  { id: "hours", header: "Hours", accessor: (j) => j.hours, sortable: true, align: "right" },
];

const createOpen = () => {
  const [open, setOpen] = createSignal<ReadonlySet<string>>(new Set<string>());
  const toggle = (id: string): void => {
    setOpen((was) => {
      const next = new Set(was);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };
  return { open, toggle };
};

const Plans: Component = () => {
  const { open, toggle } = createOpen();
  const sift = createSift({ rows: () => JOBS, by: () => BY_SORTED });
  const row = (job: Job): Parameters<typeof AssemblyTree>[0]["rows"][number] => ({ id: job.id, name: job.name, actions: {}, parts: map(row, job.parts ?? []) });
  return <SiftedAssemblyTree what="plans" label="Plans" tools={sift.tools} rows={map(row, sift.rows())} expanded={open()} onToggle={toggle} />;
};

export const TableSiftShowcase: Component = () => {
  const { open, toggle } = createOpen();
  const picked = createSelectionStore<string>();
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>SiftedTable</SectionTitle>
        <MutedBody>Type "beds", or press the box for every filter. In a tree, a match inside a closed row opens it. A menu sorts only where the headers don't.</MutedBody>
        <TwoUpGrid>
          <SiftedTreeTable what="jobs" data={JOBS} by={BY} columns={COLUMNS} childrenOf={(j) => j.parts} getRowId={(j) => j.id} getRowLabel={(j) => j.name} expanded={open()} onToggle={toggle} />
          <SiftedTable what="open jobs" rows={JOBS} by={BY}>{(rows, empty) => <StripedLabelTable data={rows()} columns={COLUMNS} emptyMessage={empty()} />}</SiftedTable>
          <SiftedTable what="jobs to plan" rows={JOBS} by={BY_SORTED}>{(rows, empty) => <SelectableTable data={rows()} columns={COLUMNS} getRowId={(j) => j.id} selectionStore={picked} emptyMessage={empty()} />}</SiftedTable>
          <Plans />
        </TwoUpGrid>
      </div>
    </div>
  );
};
