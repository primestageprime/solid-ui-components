// Calendar Day Grid — one day of the diddit HUD's week calendar (task 8,
// #4634), on a bench: lanes per person, two blocks, cell state from a pinned
// clock. Stub data only, domain-neutral clients (acme, globex, apollo,
// borealis, cirrus). The HUD wraps one of these per day in its day accordion;
// here three days sit in a column so past, current and N/A all show at once.
// Switch themes (top right) to check both light and dark.
import { type Component, For } from "solid-js";
import { createSignal } from "../../../src/internal/solid-compat";
import {
  type AccordionSection,
  type CalendarBlock,
  CalendarAccordion,
  CalendarDayGrid,
  CalendarDayStack,
  type CalendarLane,
  CalendarLaneHeads,
  CalendarLegend,
  type ClientSlot,
  CompactCalendarAccordion,
  ContentStack,
  MutedBody,
  type ScheduleCell,
  SectionTitle,
  TextSublabel,
  TightStack,
  ViewportColumn,
} from "../../../src";

export const meta = { label: "Calendar Day Grid" };

const BLOCKS: readonly CalendarBlock[] = [
  { key: "am", name: "Morning", hours: "9–12", start: 9 * 60, end: 12 * 60 },
  { key: "pm", name: "Afternoon", hours: "1–4", start: 13 * 60, end: 16 * 60 },
];
const LANES: readonly CalendarLane[] = [
  { key: "peter", name: "Peter" },
  { key: "adlai", name: "Adlai" },
  { key: "sara", name: "Sara" },
];
const SLOTS: Record<string, ClientSlot> = { acme: 1, globex: 2, apollo: 3, borealis: 4, cirrus: 5 };

const work = (client: string, what: string): ScheduleCell => ({ client, what });
const off = (reason: string): ScheduleCell => ({ reason });

type DayCells = Record<string, Record<string, ScheduleCell>>;
interface Day {
  name: string;
  date: string;
  index: number;
  cells: DayCells;
}

// Mon..Fri of the mockup week; the clock is pinned to Wednesday 11:05.
const WEEK: readonly Day[] = [
  {
    name: "Tue",
    date: "Nov 24",
    index: 1,
    cells: {
      peter: { am: work("globex", "estimate templates"), pm: work("cirrus", "repo setup") },
      adlai: { am: work("acme", "tenant move"), pm: work("globex", "client check-in") },
      sara: { am: work("globex", "PDF export"), pm: work("apollo", "forecast review") },
    },
  },
  {
    name: "Wed",
    date: "Nov 25",
    index: 2,
    cells: {
      peter: { am: work("acme", "implement pipeline import"), pm: work("cirrus", "HUD mockup review") },
      adlai: { am: work("acme", "Fabric permissions"), pm: work("apollo", "forecast QA") },
      sara: { am: work("globex", "estimate PDF polish"), pm: work("apollo", "CDC sync tests") },
    },
  },
  {
    name: "Thu",
    date: "Nov 26",
    index: 3,
    cells: {
      peter: { am: off("Thanksgiving"), pm: off("Thanksgiving") },
      adlai: { am: off("Thanksgiving"), pm: off("Thanksgiving") },
      sara: { am: off("Thanksgiving"), pm: off("Thanksgiving") },
    },
  },
  {
    name: "Fri",
    date: "Nov 27",
    index: 4,
    cells: {
      peter: { am: off("Out"), pm: off("Out") },
      adlai: { am: work("acme", "cutover dry run"), pm: off("Out") },
      sara: { am: work("globex", "invoice templates"), pm: off("Out") },
    },
  },
];
const NOW = { day: 2, minute: 11 * 60 + 5 };

/** Two items, one item and none in a block, for the phone form. */
const STACKED: Readonly<Record<string, Readonly<Record<string, readonly ScheduleCell[]>>>> = {
  [LANES[0].key]: {
    am: [
      { client: "acme", what: "pipeline import" },
      { client: "globex", what: "PDF polish" },
    ],
    pm: [{ client: "apollo", what: "design review" }],
  },
  [LANES[1].key]: { am: [{ client: "borealis", what: "permissions" }], pm: [{ reason: "Out" }] },
};

/** The same days as phone accordion headers: today in the now tone, a day off as a note. */
const PHONE_WEEK: AccordionSection[] = [
  { id: "Tue", name: "T", title: "Tuesday", aside: "11-24", muted: true },
  { id: "Wed", name: "W", title: "Wednesday", aside: "11-25", tone: "now", pill: "Now" },
  { id: "Thu", name: "T", title: "Thursday", aside: "11-26", summary: "Thanksgiving", summaryKind: "note" },
  { id: "Fri", name: "F", title: "Friday", aside: "11-27", summary: "Peter out", summaryKind: "note" },
];

/** A grid day as the stack's lists: today has the two-item block, the rest one each. */
const stackOf = (id: string) => {
  if (id === "Wed") return STACKED;
  const cells = WEEK.find((d) => d.name === id)?.cells ?? {};
  return Object.fromEntries(
    Object.entries(cells).map(([lane, blocks]) => [lane, Object.fromEntries(Object.entries(blocks).map(([block, cell]) => [block, [cell]]))]),
  );
};

const CalendarDayGridBench: Component = () => {
  const [day, setDay] = createSignal<string | null>("Wed");
  const [lane, setLane] = createSignal("peter");
  return (
    <div class="component-section component-section--full">
      <ViewportColumn>
        <ContentStack>
          <SectionTitle>Calendar Day Grid</SectionTitle>
          <MutedBody>
            One day as lanes by blocks, read against a clock pinned to Wednesday 11:05. Past cells are
            shaded, the current block is bright with a fill down to now and a now line, N/A cells carry
            their reason. Press a current cell to select that lane: it is a real button, so Tab, Enter
            and Space work. Hover any cell for the full text. Monochrome by default (diddit #4675):
            the last grid repeats today with `colored`, or flip the Colour checkbox top right.
          </MutedBody>
          <For each={WEEK}>
            {(day) => (
              <TightStack>
                <TextSublabel>
                  {day.name} {day.date}
                  {day.index === NOW.day ? " · today, selected lane: " : ""}
                  {day.index === NOW.day ? lane() : ""}
                </TextSublabel>
                <CalendarDayGrid
                  day={day.name}
                  dayIndex={day.index}
                  blocks={BLOCKS}
                  lanes={LANES}
                  cells={day.cells}
                  now={NOW}
                  slots={SLOTS}
                  laneHeads={day.index === 1}
                  selectedLane={lane()}
                  onSelectLane={setLane}
                />
              </TightStack>
            )}
          </For>
          <TightStack>
            <TextSublabel>The mock form (diddit 4678): the lane names once as CalendarLaneHeads, today with tone="now", CalendarLegend under it</TextSublabel>
            <CalendarLaneHeads lanes={LANES} />
            <CalendarDayGrid
              day="Wed"
              dayIndex={NOW.day}
              blocks={BLOCKS}
              lanes={LANES}
              cells={WEEK.find((d) => d.index === NOW.day)?.cells ?? {}}
              now={NOW}
              slots={SLOTS}
              selectedLane={lane()}
              onSelectLane={setLane}
              tone="now"
            />
            <CalendarLegend tone="now" />
          </TightStack>
          <TightStack>
            <TextSublabel>The phone form (diddit 4713): CalendarDayStack; the first lane has two items this morning, the last none</TextSublabel>
            <CalendarDayStack
              day="Wed"
              dayIndex={NOW.day}
              blocks={BLOCKS}
              lanes={LANES}
              items={STACKED}
              now={NOW}
              selectedLane={lane()}
              onSelectLane={setLane}
            />
            <CalendarLegend compact />
          </TightStack>
          <TightStack>
            <TextSublabel>The same week on a desktop and on a phone, in the same colours (diddit 4725): CalendarAccordion, then CompactCalendarAccordion at 390px</TextSublabel>
            <div class="desktop-calendar-demo">
              <CalendarAccordion label="Week, desktop" sections={PHONE_WEEK} open={day()} onOpen={setDay} lead={<CalendarLaneHeads lanes={LANES} />}>
                {(section) => (
                  <CalendarDayGrid
                    day={section.id}
                    dayIndex={WEEK.find((d) => d.name === section.id)?.index ?? 0}
                    blocks={BLOCKS}
                    lanes={LANES}
                    cells={WEEK.find((d) => d.name === section.id)?.cells ?? {}}
                    now={NOW}
                    slots={SLOTS}
                    selectedLane={lane()}
                    onSelectLane={setLane}
                    tone="now"
                  />
                )}
              </CalendarAccordion>
              <CalendarLegend tone="now" />
            </div>
            <div class="compact-calendar-demo">
              <CompactCalendarAccordion label="Week" sections={PHONE_WEEK} open={day()} onOpen={setDay}>
                {(section) => (
                  <CalendarDayStack
                    day={section.id}
                    dayIndex={WEEK.find((d) => d.name === section.id)?.index ?? 0}
                    blocks={BLOCKS}
                    lanes={LANES}
                    items={stackOf(section.id)}
                    now={NOW}
                    selectedLane={lane()}
                    onSelectLane={setLane}
                  />
                )}
              </CompactCalendarAccordion>
            </div>
          </TightStack>
          <TightStack>
            <TextSublabel>Colour opt-in: today again with `colored`</TextSublabel>
            <CalendarDayGrid
              day="Wed"
              dayIndex={NOW.day}
              blocks={BLOCKS}
              lanes={LANES}
              cells={WEEK.find((d) => d.index === NOW.day)?.cells ?? {}}
              now={NOW}
              slots={SLOTS}
              selectedLane={lane()}
              onSelectLane={setLane}
              colored
            />
          </TightStack>
        </ContentStack>
      </ViewportColumn>
    </div>
  );
};

export default CalendarDayGridBench;
