// RankedTable: rows ranked by dragging the handle or with Up and Down on it.
// The same rows at full width and in a 360px box, where they stack. The first
// list also renames (double click the title) and removes (the x at the row end,
// seen on hover or focus).
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  applyRankMove,
  type AssigneeState,
  AssigneeToggle,
  ClientTag,
  type IconName,
  MutedBody,
  RankedTable,
  type RankMove,
  SectionTitle,
  TightClusterRow,
} from "../../src";

interface Obligation {
  id: string;
  project: string;
  title: string;
  status: string;
  people: Record<string, AssigneeState>;
}
const people = (Peter: AssigneeState, Adlai: AssigneeState, Sara: AssigneeState) => ({ Peter, Adlai, Sara });
const ROWS: Obligation[] = [
  { id: "o1", project: "diddit", title: "Live Calendar data", status: "Planned Wed AM", people: people("accepted", "off", "off") },
  { id: "o2", project: "sui", title: "Rank order DnD", status: "Planned Wed PM", people: people("accepted", "off", "off") },
  { id: "o3", project: "stax", title: "CEMS Metric Explorer: data", status: "Planned Thu AM", people: people("accepted", "accepted", "off") },
  { id: "o4", project: "stax", title: "CEMS Metric Explorer: charts", status: "Planned Thu PM", people: people("accepted", "accepted", "off") },
  { id: "o5", project: "thorcasting", title: "QBO sync", status: "Met", people: people("off", "accepted", "off") },
  { id: "o6", project: "stax", title: "STAX2 Data", status: "Waiting on Adlai to accept", people: people("off", "asked", "off") },
  { id: "o7", project: "rth", title: "Complete Report", status: "Needs an owner", people: people("off", "off", "off") },
  { id: "o8", project: "diddit", title: "Agentic Permissions", status: "Met", people: people("off", "off", "accepted") },
];
const MARK: Record<string, IconName> = { stax: "anchor", rth: "wrench", diddit: "chat-check", thorcasting: "bolt", sui: "grid" };
const HEADERS = { rank: "Rank", lead: "Project", title: "Obligation", status: "Status", trailing: "People" };

export const RankedTableShowcase: Component = () => {
  const [rows, setRows] = createSignal(ROWS);
  const [opened, setOpened] = createSignal("none");
  const byId = (id: string) => rows().find((r) => r.id === id) as Obligation;
  const move = (m: RankMove) => setRows(applyRankMove(rows().map((r) => r.id), m).map(byId));
  const setPerson = (id: string, name: string, state: AssigneeState) =>
    setRows(rows().map((r) => (r.id === id ? { ...r, people: { ...r.people, [name]: state } } : r)));
  const rename = (id: string, title: string) => setRows(rows().map((r) => (r.id === id ? { ...r, title } : r)));
  const remove = (id: string) => setRows(rows().filter((r) => r.id !== id));
  const Demo: Component<{ label: string; items: Obligation[]; edit?: boolean }> = (props) => (
    <RankedTable
      label={props.label}
      items={props.items}
      getId={(r) => r.id}
      rank={(r) => rows().findIndex((x) => x.id === r.id) + 1}
      title={(r) => r.title}
      headers={HEADERS}
      lead={(r) => <ClientTag tag={{ client: r.project, icon: MARK[r.project] }} iconOnly="narrow" />}
      status={(r) => r.status}
      trailing={(r) => (
        <TightClusterRow>
          <For each={Object.keys(r.people)}>
            {(name) => (
              <AssigneeToggle name={name} state={r.people[name]} onChange={(next) => setPerson(r.id, name, next)} />
            )}
          </For>
        </TightClusterRow>
      )}
      done={(r) => r.status === "Met"}
      attention={(r) => r.status === "Needs an owner"}
      onMove={move}
      onOpen={setOpened}
      onRename={props.edit ? rename : undefined}
      onRemove={props.edit ? remove : undefined}
      emptyLabel="No obligations"
    />
  );
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>RankedTable</SectionTitle>
        <MutedBody>Opened: {opened()}</MutedBody>
        <Demo label="Obligations" items={rows()} edit />
      </div>
      <div class="example-group">
        <SectionTitle>Filtered: ranks stay those of the whole list</SectionTitle>
        <Demo label="STAX obligations" items={rows().filter((r) => r.project === "stax")} />
      </div>
      <div class="example-group">
        <SectionTitle>Narrow</SectionTitle>
        <div class="ranked-table-demo--narrow">
          <Demo label="Obligations, narrow" items={rows()} />
        </div>
      </div>
      <div class="example-group">
        <SectionTitle>Empty</SectionTitle>
        <Demo label="No obligations" items={[]} />
      </div>
    </div>
  );
};
