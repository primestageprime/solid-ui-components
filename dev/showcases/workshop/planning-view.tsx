// Planning view (diddit #4725): the five planning pieces on one page with the
// mockup's week, so dragging between the list and the board can be tried. The
// page itself is diddit's; this bench only shows the pieces work together.
import { type Component, createMemo, For } from "solid-js";
import { createSignal } from "../../../src/internal/solid-compat";
import {
  applyRankMove,
  type AssigneeState,
  AssigneeToggle,
  type BoardCell,
  boardCellKey,
  ClientTag,
  CountFilter,
  createDragScope,
  GhostButton,
  type IconName,
  LargeSheetModal,
  MutedBody,
  PrimaryButton,
  RankedTable,
  SimplePanel,
  TextTitle,
  TightClusterRow,
  TightStack,
  WeekBoard,
  type WeekBoardCardData,
} from "../../../src";

export const meta = { label: "Planning View" };

const DAYS = [
  { key: "mon", name: "Monday", short: "M", date: "11-30" },
  { key: "tue", name: "Tuesday", short: "T", date: "12-01" },
  { key: "wed", name: "Wednesday", short: "W", date: "12-02" },
  { key: "thu", name: "Thursday", short: "T", date: "12-03" },
  { key: "fri", name: "Friday", short: "F", date: "12-04" },
];
const BLOCKS = [
  { key: "am", name: "Morning", hours: "9–12" },
  { key: "pm", name: "Afternoon", hours: "1–4" },
];
const PEOPLE = ["Peter", "Adlai", "Sara"];
const LANES = PEOPLE.map((name) => ({ key: name, name }));
const NOW = { day: "wed", block: "am" };
const AHEAD = DAYS.flatMap((d) => BLOCKS.map((b) => ({ day: d.key, block: b.key }))).slice(4);
const MARK: Record<string, IconName> = { stax: "anchor", rth: "wrench", diddit: "chat-check", thorcasting: "bolt", sui: "grid" };
const HEADERS = { rank: "Rank", lead: "Project", title: "Obligation", status: "Status", trailing: "People" };

interface Obligation {
  id: string;
  project: string;
  title: string;
  met?: string;
  people: Record<string, AssigneeState>;
}
const ob = (id: string, project: string, title: string, people: Record<string, AssigneeState>, met?: string): Obligation => ({ id, project, title, people, met });
const START: Obligation[] = [
  ob("o1", "diddit", "Live Calendar data", { Peter: "accepted" }),
  ob("o2", "sui", "Rank order DnD", { Peter: "accepted" }),
  ob("o3", "stax", "CEMS Metric Explorer: data", { Peter: "accepted", Adlai: "accepted" }),
  ob("o4", "stax", "CEMS Metric Explorer: charts", { Peter: "accepted", Adlai: "accepted" }),
  ob("o5", "thorcasting", "QBO sync", { Adlai: "accepted" }, boardCellKey({ day: "mon", block: "am", lane: "Adlai" })),
  ob("o6", "stax", "STAX2 Data", { Adlai: "asked" }),
  ob("o7", "rth", "Complete Report", {}),
  ob("o8", "diddit", "Agentic Permissions", { Sara: "accepted" }, boardCellKey({ day: "mon", block: "am", lane: "Sara" })),
];
const SLIPPED: Record<string, string> = Object.fromEntries(
  [["mon", "am", "Peter", "o1"], ["mon", "pm", "Peter", "o2"], ["tue", "am", "Peter", "o3"], ["tue", "am", "Adlai", "o3"], ["tue", "pm", "Peter", "o4"], ["tue", "pm", "Adlai", "o4"]]
    .map(([day, block, lane, id]) => [boardCellKey({ day, block, lane }), id]),
);
const accepted = (o: Obligation) => PEOPLE.filter((p) => o.people[p] === "accepted");

/** In rank order, each takes the first block ahead where everyone on it is free. */
const schedule = (obligations: Obligation[]): Record<string, string> => {
  const taken: Record<string, string> = {};
  for (const o of obligations) {
    const cells = (at: { day: string; block: string }) => accepted(o).map((lane) => boardCellKey({ ...at, lane }));
    const free = AHEAD.find((at) => cells(at).every((k) => !taken[k]));
    if (!o.met && free) for (const k of cells(free)) taken[k] = o.id;
  }
  return taken;
};

const PlanningView: Component = () => {
  const drag = createDragScope();
  const [obligations, setObligations] = createSignal(START);
  const [project, setProject] = createSignal("all");
  const [opened, setOpened] = createSignal<string | null>(null);
  const close = () => setOpened(null);
  const plan = createMemo(() => schedule(obligations()));
  const byId = (id: string) => obligations().find((o) => o.id === id) as Obligation;
  const edit = (id: string, change: Partial<Obligation>) =>
    setObligations(obligations().map((o) => (o.id === id ? { ...o, ...change } : o)));
  const setPerson = (id: string, name: string, state: AssigneeState) =>
    edit(id, { people: { ...byId(id).people, [name]: state } });
  const move = (m: Parameters<typeof applyRankMove>[1]) =>
    setObligations(applyRankMove(obligations().map((o) => o.id), m).map(byId));

  const card = (cell: BoardCell): WeekBoardCardData | undefined => {
    const key = boardCellKey(cell);
    const met = obligations().find((o) => o.met === key);
    const id = met?.id ?? plan()[key] ?? SLIPPED[key];
    if (!id) return undefined;
    const { project: tag, title } = byId(id);
    const state = met ? "met" : plan()[key] ? "planned" : "slipped";
    return { id, tag, title, state, icon: MARK[tag], dimmed: project() !== "all" && project() !== tag };
  };
  const status = (o: Obligation) => {
    if (o.met) return "Met";
    const asked = PEOPLE.filter((p) => o.people[p] === "asked");
    if (accepted(o).length === 0) return asked.length ? `Waiting on ${asked.join(", ")} to accept` : "Needs an owner";
    const at = AHEAD.find((a) => plan()[boardCellKey({ ...a, lane: accepted(o)[0] })] === o.id);
    return at ? `Planned ${DAYS.find((d) => d.key === at.day)?.name.slice(0, 3)} ${at.block.toUpperCase()}` : "Misses this week";
  };
  const visible = () => obligations().filter((o) => project() === "all" || o.project === project());
  const filters = () => [
    { key: "all", label: "All", count: obligations().length, icon: "layers" as const },
    ...Object.entries(MARK).map(([key, icon]) => ({ key, label: key, icon, count: obligations().filter((o) => o.project === key).length })),
  ];

  return (
    <div class="planning-demo">
      <SimplePanel>
        <TextTitle>This week</TextTitle>
        <WeekBoard
          label="This week"
          days={DAYS}
          blocks={BLOCKS}
          lanes={LANES}
          now={NOW}
          card={card}
          note={(c) => (c.day === "tue" && c.lane === "Sara" ? "No record" : undefined)}
          onMet={(c) => edit(card(c)?.id as string, { met: boardCellKey(c) })}
          onUnmet={(c) => edit(card(c)?.id as string, { met: undefined })}
          onRemove={(c) => setPerson(card(c)?.id as string, c.lane, "off")}
          details={(c) => (
            <TightStack>
              <TextTitle>{card(c)?.title}</TextTitle>
              <MutedBody>{`${c.lane}, ${card(c)?.state}`}</MutedBody>
            </TightStack>
          )}
          drag={drag}
          onPlace={({ id, from, to }) => {
            const holder = plan()[boardCellKey(to)];
            if (from && from.lane !== to.lane) setPerson(id, from.lane, "off");
            setPerson(id, to.lane, "accepted");
            if (holder) move({ id, targetId: holder, place: "before" });
          }}
        />
      </SimplePanel>
      <div class="planning-demo__lower">
        <SimplePanel>
          <CountFilter label="Project" items={filters()} value={project()} onChange={setProject} />
        </SimplePanel>
        <SimplePanel>
          <TextTitle>Obligations</TextTitle>
          <RankedTable
            label="Obligations"
            items={visible()}
            getId={(o) => o.id}
            rank={(o) => obligations().indexOf(o) + 1}
            title={(o) => o.title}
            headers={HEADERS}
            lead={(o) => <ClientTag tag={{ client: o.project, icon: MARK[o.project] }} iconOnly="narrow" />}
            status={status}
            trailing={(o) => (
              <TightClusterRow>
                <For each={PEOPLE}>
                  {(name) => <AssigneeToggle name={name} state={o.people[name] ?? "off"} onChange={(next) => setPerson(o.id, name, next)} />}
                </For>
              </TightClusterRow>
            )}
            done={(o) => !!o.met}
            attention={(o) => status(o) === "Needs an owner"}
            onMove={move}
            onOpen={setOpened}
            drag={drag}
            onDropCard={({ id, from }) => setPerson(id, from.lane, "off")}
          />
        </SimplePanel>
      </div>
      {/* Centred on a desktop, a bottom sheet at 760px and below. */}
      <LargeSheetModal
        open={opened() !== null}
        onClose={close}
        onSubmit={close}
        title={opened() ? byId(opened() as string).title : ""}
        footer={
          <>
            <GhostButton onClick={close}>Cancel</GhostButton>
            <PrimaryButton type="submit">Save</PrimaryButton>
          </>
        }
      >
        <MutedBody>{opened() ? status(byId(opened() as string)) : ""}</MutedBody>
      </LargeSheetModal>
    </div>
  );
};

export default PlanningView;
