// Task Status Row — one current-block task of the diddit HUD (task 5, #4633),
// on a bench. Placeholder clients and people only. The theme switcher (top
// right) covers light and dark: every kind is told by its word and its line,
// the colour only repeats it. Tab to a duration line to see the exact times.
import { type Component, For } from "solid-js";
import { createSignal, onCleanup } from "../../../src/internal/solid-compat";
import {
  ContentStack,
  MutedBody,
  SectionTitle,
  SimplePanel,
  TaskStatusRow,
  type TaskStatusRowTask,
  TextSublabel,
  TightStack,
  ViewportColumn,
  taskKind,
} from "../../../src";

export const meta = { label: "Task Status Row" };

// A fixed "now" so the bench reads the same on every open: 11:05 on the bench day.
const T = (h: number, m: number) => new Date(2026, 10, 30, h, m);
const BENCH_NOW = T(11, 5);

// A consumer's slot map: the HUD pins its clients so the colours stay put.
const SLOTS = {
  acme: 1,
  globex: 2,
  apollo: 3,
  borealis: 4,
  cirrus: 5,
} as const;

// One block, mixed clients, in the HUD's sort order: done, overdue, blocked, doing, todo.
const BLOCK: TaskStatusRowTask[] = [
  {
    client: "acme",
    title: "Write the port call import step",
    who: "Agent",
    percent: 100,
    started: T(9, 3),
    updated: T(10, 14),
  },
  {
    client: "globex",
    title: "Rotate the staging credentials",
    who: "Adlai",
    percent: 100,
    started: T(10, 34),
    updated: T(11, 0),
  },
  {
    client: "acme",
    title: "Send Adlai the staging table names",
    who: "Peter",
    percent: 60,
    started: T(9, 30),
    updated: T(10, 1),
    flag: { kind: "overdue", due: T(10, 21) },
  },
  {
    client: "apollo",
    title: "Run the backfill against staging",
    who: "Agent",
    percent: 0,
    started: null,
    updated: null,
    flag: { kind: "blocked", reason: "waiting on workspace access" },
  },
  {
    client: "borealis",
    title: "Add the logo to the header",
    who: "Sara",
    percent: 20,
    started: T(10, 28),
    updated: T(10, 48),
    flag: { kind: "blocked", reason: "waiting on logo files from the client" },
  },
  {
    client: "acme",
    title: "Property tests for the merge-window rule",
    who: "Agent",
    percent: 80,
    started: T(9, 53),
    updated: T(11, 3),
  },
  {
    client: "cirrus",
    title: "Rerun forecast QA on new actuals",
    who: "Agent",
    percent: 25,
    started: T(10, 48),
    updated: T(11, 3),
  },
  {
    client: "globex",
    title: "Write cutover notes for Friday",
    who: "Adlai",
    percent: 0,
  },
];

// Long title and long reason: the title ellipsises, the reason wraps.
const EDGES: TaskStatusRowTask[] = [
  {
    client: "borealis",
    title:
      "Render all forty templates and diff every page against last week's run before the client review",
    who: "Agent",
    percent: 65,
    started: T(10, 11),
    updated: T(11, 4),
  },
  {
    client: "cirrus",
    title: "Decide the merge rule for repeated pings",
    who: "Peter",
    percent: 40,
    started: T(9, 47),
    updated: T(10, 53),
    flag: {
      kind: "blocked",
      reason:
        "waiting on your answer in Questions; the 10:30 AM call did not settle it",
    },
  },
];

const ONE_OF_EACH = ["done", "overdue", "blocked", "doing", "todo"].map(
  (k) => BLOCK.find((t) => taskKind(t) === k)!,
);

const TaskStatusRowBench: Component = () => {
  // A live clock for the last panel: "running" lines tick once a minute.
  const [now, setNow] = createSignal(new Date());
  const tick = setInterval(() => setNow(new Date()), 60_000);
  onCleanup(() => clearInterval(tick));
  const LIVE: TaskStatusRowTask[] = [
    {
      client: "acme",
      title: "Backfill October calls into staging",
      who: "Agent",
      percent: 15,
      started: new Date(Date.now() - 31 * 60_000),
      updated: new Date(Date.now() - 3 * 60_000),
    },
    {
      client: "apollo",
      title: "Confirm the tables moved cleanly",
      who: "Adlai",
      percent: 55,
      started: new Date(Date.now() - 58 * 60_000),
      updated: new Date(Date.now() - 36 * 60_000),
      flag: { kind: "overdue", due: new Date(Date.now() - 24 * 60_000) },
    },
  ];

  return (
    <div class="component-section component-section--full">
      <ViewportColumn>
        <ContentStack>
          <SectionTitle>Task Status Row</SectionTitle>
          <MutedBody>
            One current-block task: left status bar, kind icon plus word, client
            tag and title, who, progress bar with percent, and a duration line.
            Hover or Tab to the duration line for the exact start, updated and
            due times. Done is muted; doing, overdue and blocked are bright.
            Monochrome by default (diddit #4675; one hue, shades of the theme's foreground, #4681): the last section passes
            `colored`, or flip the Colour checkbox top right for the whole page.
          </MutedBody>

          <TightStack>
            <TextSublabel>One of each kind, bench clock 11:05 AM</TextSublabel>
            <SimplePanel>
              <TightStack>
                <For each={ONE_OF_EACH}>
                  {(t) => (
                    <TaskStatusRow task={t} slots={SLOTS} now={BENCH_NOW} />
                  )}
                </For>
              </TightStack>
            </SimplePanel>
          </TightStack>

          <TightStack>
            <TextSublabel>
              A block mixes clients and people; rows in the HUD's order
            </TextSublabel>
            <SimplePanel>
              <TightStack>
                <For each={BLOCK}>
                  {(t) => (
                    <TaskStatusRow task={t} slots={SLOTS} now={BENCH_NOW} />
                  )}
                </For>
              </TightStack>
            </SimplePanel>
          </TightStack>

          <TightStack>
            <TextSublabel>
              Edges: a long title ellipsises, a long blocked reason stays text
            </TextSublabel>
            <SimplePanel>
              <TightStack>
                <For each={EDGES}>
                  {(t) => (
                    <TaskStatusRow task={t} slots={SLOTS} now={BENCH_NOW} />
                  )}
                </For>
              </TightStack>
            </SimplePanel>
          </TightStack>

          <TightStack>
            <TextSublabel>Colour opt-in: the same rows with `colored`</TextSublabel>
            <SimplePanel>
              <TightStack>
                <For each={ONE_OF_EACH}>
                  {(t) => (
                    <TaskStatusRow task={t} slots={SLOTS} now={BENCH_NOW} colored />
                  )}
                </For>
              </TightStack>
            </SimplePanel>
          </TightStack>

          <TightStack>
            <TextSublabel>
              Live: `now` from a signal, the running lines tick each minute
            </TextSublabel>
            <SimplePanel>
              <TightStack>
                <For each={LIVE}>
                  {(t) => <TaskStatusRow task={t} slots={SLOTS} now={now()} />}
                </For>
              </TightStack>
            </SimplePanel>
          </TightStack>
        </ContentStack>
      </ViewportColumn>
    </div>
  );
};

export default TaskStatusRowBench;
