// ============================================
// WORKSHOP BENCH — Accordion (diddit HUD Phase A, task 2, 2026-11-30).
//
// The HUD's two accordions, both built from the package barrel with no
// overrides: the queue column (six sections in priority order, one open, the
// headers below the open one pinned to the bottom, empty sections stay as
// headers that cannot open) and the week calendar in the form of the HUD mock
// (diddit 4678: CalendarAccordion, one-letter days with the full name on
// hover, the lane names once in the lead, centered mono counts, a Now pill in
// the now tone, hatched notes for days off, muted past days, a legend). Stub data
// is domain-neutral: acme/globex as clients, apollo/borealis/cirrus as people.
// ============================================
import { type Component, For } from "solid-js";
import { createSignal } from "../../../src/internal/solid-compat";
import {
  type AccordionSection,
  CalendarAccordion,
  CalendarLaneHeads,
  CalendarLegend,
  ClientTag,
  ClusterRow,
  FillColumn,
  GroupAccordion,
  type GroupOpen,
  GrowColumn,
  Icon,
  MutedBody,
  type OpenId,
  PaneRow,
  PinnedAccordion,
  ScrollYBox,
  SpacedStack,
  TextBody,
  TextSublabel,
  TightStack,
} from "../../../src";
import { SectionTitle } from "../../../src/components/Text";

export const meta = { label: "Accordion" };

type QueueItem = { client: string; title: string; who: string; when: string };

const QUEUE_ITEMS: Record<string, QueueItem[]> = {
  questions: [
    {
      client: "acme",
      title: "Which staging store do the imports land in?",
      who: "apollo",
      when: "12 min ago",
    },
    {
      client: "globex",
      title: "Keep the legacy header on the invoice PDF?",
      who: "borealis",
      when: "41 min ago",
    },
    {
      client: "acme",
      title: "Backfill scope for cached tags",
      who: "cirrus",
      when: "2 h ago",
    },
  ],
  acceptance: [
    {
      client: "globex",
      title: "Acceptance: forecast QA on the new scenario",
      who: "apollo",
      when: "1 h ago",
    },
  ],
  consent: [],
  blocked: [
    {
      client: "acme",
      title: "Rotate the staging credentials",
      who: "cirrus",
      when: "3 h ago",
    },
    {
      client: "globex",
      title: "Add the logo to the header",
      who: "borealis",
      when: "yesterday",
    },
  ],
  late: [],
  stuck: [
    {
      client: "acme",
      title: "Estimate PDF polish",
      who: "apollo",
      when: "2 days ago",
    },
  ],
};

const QUEUE: AccordionSection[] = [
  {
    id: "questions",
    name: "Questions",
    count: 3,
    tone: "client-1",
    icon: <Icon name="bell" size="xs" />,
  },
  {
    id: "acceptance",
    name: "Acceptance",
    count: 1,
    tone: "success",
    icon: <Icon name="check" size="xs" />,
  },
  {
    id: "consent",
    name: "Consent",
    count: 0,
    tone: "client-5",
    icon: <Icon name="lock-open" size="xs" />,
  },
  {
    id: "blocked",
    name: "Blocked",
    count: 2,
    tone: "danger",
    icon: <Icon name="error" size="xs" />,
  },
  {
    id: "late",
    name: "Late",
    count: 0,
    tone: "warning",
    icon: <Icon name="clock" size="xs" />,
  },
  {
    id: "stuck",
    name: "Stuck",
    count: 1,
    tone: "client-2",
    icon: <Icon name="hourglass" size="xs" />,
  },
];

const QueueBody: Component<{ section: AccordionSection }> = (props) => (
  <TightStack>
    <For each={QUEUE_ITEMS[props.section.id] ?? []}>
      {(item, i) => (
        <TightStack>
          <ClusterRow>
            <ClientTag tag={{ client: item.client }} />
            <TextBody>{item.title}</TextBody>
          </ClusterRow>
          {i() === 0 ? (
            <MutedBody>
              {item.who} · {item.when}. The first item in the open section is
              the one the HUD's priority pass would show expanded; the rest are
              one line each.
            </MutedBody>
          ) : null}
        </TightStack>
      )}
    </For>
  </TightStack>
);

type Block = {
  label: string;
  lanes: { who: string; client?: string; what: string }[];
};

const WEEK: (AccordionSection & { blocks: Block[] })[] = [
  {
    id: "mon",
    name: "M",
    title: "Monday",
    summary: "4 done",
    summaryKind: "count",
    muted: true,
    aside: "Nov 24",
    blocks: [
      {
        label: "Morning 9–12",
        lanes: [
          { who: "apollo", client: "acme", what: "Import mapping" },
          { who: "borealis", client: "globex", what: "Header logo" },
          { who: "cirrus", client: "acme", what: "Tag backfill" },
        ],
      },
      {
        label: "Afternoon 1–4",
        lanes: [
          { who: "apollo", client: "acme", what: "Import QA" },
          { who: "borealis", client: "globex", what: "Invoice PDF" },
          { who: "cirrus", what: "Out" },
        ],
      },
    ],
  },
  {
    id: "tue",
    name: "T",
    title: "Tuesday",
    summary: "3 done",
    summaryKind: "count",
    muted: true,
    aside: "Nov 25",
    blocks: [
      {
        label: "Morning 9–12",
        lanes: [
          { who: "apollo", client: "globex", what: "Scenario QA" },
          { who: "borealis", client: "acme", what: "Credentials" },
          { who: "cirrus", client: "acme", what: "Estimate polish" },
        ],
      },
      {
        label: "Afternoon 1–4",
        lanes: [
          { who: "apollo", client: "globex", what: "Scenario QA" },
          { who: "borealis", what: "Out" },
          { who: "cirrus", client: "acme", what: "Estimate polish" },
        ],
      },
    ],
  },
  {
    id: "wed",
    name: "W",
    title: "Wednesday",
    summary: "2 done",
    summaryKind: "count",
    pill: "Now 11:04 AM",
    tone: "now",
    aside: "Nov 26",
    blocks: [
      {
        label: "Morning 9–12",
        lanes: [
          { who: "apollo", client: "acme", what: "Staging store" },
          { who: "borealis", client: "globex", what: "Legacy header" },
          { who: "cirrus", client: "acme", what: "Cached tags" },
        ],
      },
      {
        label: "Afternoon 1–4",
        lanes: [
          { who: "apollo", client: "acme", what: "Review" },
          { who: "borealis", client: "globex", what: "Release notes" },
          { who: "cirrus", client: "globex", what: "Forecast QA" },
        ],
      },
    ],
  },
  {
    id: "thu",
    name: "T",
    title: "Thursday",
    summary: "apollo, borealis and cirrus off for Thanksgiving",
    summaryKind: "note",
    aside: "Nov 27",
    blocks: [
      {
        label: "Morning 9–12",
        lanes: [
          { who: "apollo", what: "Thanksgiving" },
          { who: "borealis", what: "Thanksgiving" },
          { who: "cirrus", what: "Thanksgiving" },
        ],
      },
      {
        label: "Afternoon 1–4",
        lanes: [
          { who: "apollo", what: "Thanksgiving" },
          { who: "borealis", what: "Thanksgiving" },
          { who: "cirrus", what: "Thanksgiving" },
        ],
      },
    ],
  },
  {
    id: "fri",
    name: "F",
    title: "Friday",
    summary: "apollo out",
    summaryKind: "note",
    aside: "Nov 28",
    blocks: [
      {
        label: "Morning 9–12",
        lanes: [
          { who: "apollo", what: "Out" },
          { who: "borealis", client: "globex", what: "Invoice PDF" },
          { who: "cirrus", client: "acme", what: "Import QA" },
        ],
      },
      {
        label: "Afternoon 1–4",
        lanes: [
          { who: "apollo", what: "Out" },
          { who: "borealis", client: "globex", what: "Invoice PDF" },
          { who: "cirrus", client: "acme", what: "Import QA" },
        ],
      },
    ],
  },
];

const LANES = [
  { key: "apollo", name: "apollo" },
  { key: "borealis", name: "borealis" },
  { key: "cirrus", name: "cirrus" },
];

const DayBody: Component<{ section: AccordionSection }> = (props) => {
  const day = () => WEEK.find((d) => d.id === props.section.id);
  return (
    <SpacedStack>
      <For each={day()?.blocks ?? []}>
        {(block) => (
          <TightStack>
            <TextSublabel>{block.label}</TextSublabel>
            <For each={block.lanes}>
              {(lane) => (
                <ClusterRow>
                  <TextSublabel>{lane.who}</TextSublabel>
                  {lane.client ? (
                    <ClientTag tag={{ client: lane.client }} />
                  ) : null}
                  <TextBody>{lane.what}</TextBody>
                </ClusterRow>
              )}
            </For>
          </TightStack>
        )}
      </For>
    </SpacedStack>
  );
};

const AccordionBench: Component = () => {
  const [group, setGroup] = createSignal<GroupOpen>({ selected: WEEK[0].id, collapsed: false });
  const [queueOpen, setQueueOpen] = createSignal<OpenId>("questions");
  const [dayOpen, setDayOpen] = createSignal<OpenId>("wed");

  return (
    <div class="component-section component-section--app">
      <SectionTitle>Accordion</SectionTitle>
      <MutedBody>
        Left: the queue column, six sections in priority order, one open,
        pinned. The headers below the open one sit at the bottom and the body
        scrolls. Consent and Late are empty (count 0): collapsed headers that
        cannot open. The open section's icon is the full tone; closed icons are
        12% of it over the muted ink. Right: the week calendar as the HUD mock
        (diddit 4678): CalendarAccordion, M T W T F with the full name on hover,
        the lane names once in the lead, a centered mono count, the date in
        mono, Wednesday in the now tone with its Now pill, Thursday and Friday
        as hatched notes, Monday and Tuesday muted, a legend at the foot. No
        count pill, so every day can open. Today (Wed) is open by default. Keys: Tab reaches every header (empty ones read as disabled),
        Up/Down move, Home/End jump, Enter or Space opens. Open reads as
        aria-expanded, the heavier name, the inset bar and the filled icon tile.
      </MutedBody>
      <PaneRow>
        <GrowColumn>
          <FillColumn>
            <TextSublabel>
              Queue · open: {queueOpen() ?? "nothing"}
            </TextSublabel>
            <PinnedAccordion
              sections={QUEUE}
              open={queueOpen()}
              onOpen={setQueueOpen}
              label="Queue"
            >
              {(section) => <QueueBody section={section} />}
            </PinnedAccordion>
          </FillColumn>
        </GrowColumn>
        <GrowColumn>
          <ScrollYBox>
            <TightStack>
              <TextSublabel>
                This week · open: {dayOpen() ?? "nothing"}
              </TextSublabel>
              <CalendarAccordion
                sections={WEEK}
                open={dayOpen()}
                onOpen={setDayOpen}
                label="Week"
                lead={<CalendarLaneHeads lanes={LANES} />}
              >
                {(section) => <DayBody section={section} />}
              </CalendarAccordion>
              <CalendarLegend tone="now" />
              <TextSublabel>Grouped: pressing the selected group opens the others</TextSublabel>
              <GroupAccordion
                sections={WEEK}
                state={group()}
                onChange={setGroup}
                label="Grouped week"
              >
                {(section) => <DayBody section={section} />}
              </GroupAccordion>
            </TightStack>
          </ScrollYBox>
        </GrowColumn>
      </PaneRow>
    </div>
  );
};

export default AccordionBench;
