// ============================================
// WORKSHOP BENCH — Count Group (diddit HUD Phase A, task 6, 2026-11-30).
//
// The HUD's "Done (N)" group at the top of a lane's task list: a header
// button over a kept-mounted Collapsible. Closed by default; the OPEN STATE
// IS THE BENCH'S, so it survives a lane switch and every data change below.
// Stub data only: acme / globex projects, apollo / borealis / cirrus agents.
// Built from the package barrel, as a consumer would.
// ============================================
import { type Component, For } from "solid-js";
import { createSignal, onCleanup } from "../../../src/internal/solid-compat";
import {
  CountGroup,
  ListItem,
  MutedBody,
  PendingCountGroup,
  PersistentCountGroup,
  ScrollList,
  SegmentedTabs,
  SmallButton,
  SpacedStack,
  SpreadRow,
  TightStack,
} from "../../../src";
import { SectionTitle } from "../../../src/components/Text";

export const meta = { label: "Count Group" };

type Task = { id: number; project: string; title: string; who: string; took: string };

const LANES = [
  { id: "apollo", label: "apollo" },
  { id: "borealis", label: "borealis" },
  { id: "cirrus", label: "cirrus" },
];

const SEED: Record<string, Task[]> = {
  apollo: [
    { id: 1, project: "acme", title: "Import the Q3 ledger", who: "apollo", took: "27m" },
    { id: 2, project: "globex", title: "Close the audit log gap", who: "apollo", took: "41m" },
  ],
  borealis: [
    { id: 3, project: "acme", title: "Rebuild the nightly census", who: "borealis", took: "1h 05m" },
  ],
  cirrus: [],
};

const MORE: Task[] = [
  { id: 10, project: "globex", title: "Publish release notes", who: "cirrus", took: "12m" },
  { id: 11, project: "acme", title: "Rotate the staging token", who: "borealis", took: "8m" },
  { id: 12, project: "globex", title: "Trim the import fixtures", who: "apollo", took: "19m" },
  { id: 13, project: "acme", title: "Fix the lane picker focus", who: "cirrus", took: "33m" },
];

const CountGroupBench: Component = () => {
  // The caller owns the open state: one signal for the whole bench, so it
  // persists across lane switches and item changes, as the HUD requires.
  const [open, setOpen] = createSignal(false);
  const [lane, setLane] = createSignal("apollo");
  const [done, setDone] = createSignal<Record<string, Task[]>>(SEED);
  const [pendingOpen, setPendingOpen] = createSignal(false);
  const [emptyOpen, setEmptyOpen] = createSignal(false);
  const [events, setEvents] = createSignal(0);

  const items = () => done()[lane()] ?? [];

  const finishOne = () => {
    const next = MORE[events() % MORE.length];
    setEvents((n) => n + 1);
    setDone((d) => ({ ...d, [lane()]: [...(d[lane()] ?? []), { ...next, id: Date.now() }] }));
  };
  const reopenOne = () => setDone((d) => ({ ...d, [lane()]: (d[lane()] ?? []).slice(0, -1) }));

  // A task finishes somewhere every few seconds, as it would live.
  const timer = setInterval(finishOne, 6000);
  onCleanup(() => clearInterval(timer));

  return (
    <div class="component-section component-section--full">
      <SectionTitle>Count Group</SectionTitle>
      <SpacedStack>
        <SpreadRow>
          <strong>This block</strong>
          <SegmentedTabs tabs={LANES} value={lane()} onChange={setLane} label="Whose block" />
        </SpreadRow>
        <SpreadRow>
          <MutedBody>
            Done group is {open() ? "open" : "closed"} · {items().length} done in {lane()}'s lane ·
            another task finishes every 6 s
          </MutedBody>
          <TightStack>
            <SmallButton onClick={finishOne}>Finish one</SmallButton>
            <SmallButton onClick={reopenOne}>Reopen one</SmallButton>
          </TightStack>
        </SpreadRow>

        <CountGroup label="Done" count={items().length} open={open()} onToggle={setOpen}>
          <ScrollList>
            <For each={items()}>
              {(t) => (
                <ListItem secondary={`${t.who} · took ${t.took}`}>
                  <strong>{t.project}</strong> · {t.title}
                </ListItem>
              )}
            </For>
          </ScrollList>
        </CountGroup>
        <MutedBody>
          Switch lanes or add and remove items: the group stays as you left it. At zero items it is
          not rendered at all (cirrus starts empty).
        </MutedBody>

        <PendingCountGroup
          label="Waiting on Peter"
          count={2}
          open={pendingOpen()}
          onToggle={setPendingOpen}
        >
          <ScrollList>
            <ListItem>acme · Accept the import fixtures?</ListItem>
            <ListItem>globex · Which lane picker variant?</ListItem>
          </ScrollList>
        </PendingCountGroup>

        <PersistentCountGroup label="Blocked" count={0} open={emptyOpen()} onToggle={setEmptyOpen}>
          <MutedBody>Nothing blocked.</MutedBody>
        </PersistentCountGroup>
        <MutedBody>
          Keys: Tab to the header, Enter or Space toggles; a shut body is inert so Tab skips its
          rows. Open reads as aria-expanded, the turned chevron and the revealed list, in both
          themes. Under prefers-reduced-motion the reveal is instant.
        </MutedBody>
      </SpacedStack>
    </div>
  );
};

export default CountGroupBench;
