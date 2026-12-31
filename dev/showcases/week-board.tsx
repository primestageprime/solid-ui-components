// WeekBoard: the mockup's week (diddit #4725), live: meet, undo, remove, open.
// The same week at full width, dimmed by a filter, and in a 360px box.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  type BoardCell,
  boardCellKey,
  type IconName,
  MutedBody,
  SectionTitle,
  TextTitle,
  TightStack,
  WeekBoard,
  type WeekBoardCardData,
  type WeekBoardProps,
} from "../../src";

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
const LANES = [
  { key: "Peter", name: "Peter" },
  { key: "Adlai", name: "Adlai" },
  { key: "Sara", name: "Sara" },
];
const DATA = "CEMS Metric Explorer: data";
const CHARTS = "CEMS Metric Explorer: charts";
type Entry = [day: string, block: string, lane: string, tag: string, title: string, state: WeekBoardCardData["state"]];
const WEEK: Entry[] = [
  ["mon", "am", "Peter", "diddit", "Live Calendar data", "slipped"],
  ["mon", "am", "Adlai", "thorcasting", "QBO sync", "met"],
  ["mon", "am", "Sara", "diddit", "Agentic Permissions", "met"],
  ["mon", "pm", "Peter", "sui", "Rank order DnD", "slipped"],
  ["tue", "am", "Peter", "stax", DATA, "slipped"],
  ["tue", "am", "Adlai", "stax", DATA, "slipped"],
  ["tue", "pm", "Peter", "stax", CHARTS, "slipped"],
  ["tue", "pm", "Adlai", "stax", CHARTS, "slipped"],
  ["wed", "am", "Peter", "diddit", "Live Calendar data", "planned"],
  ["wed", "pm", "Peter", "sui", "Rank order DnD", "planned"],
  ["thu", "am", "Peter", "stax", DATA, "planned"],
  ["thu", "am", "Adlai", "stax", DATA, "planned"],
  ["thu", "pm", "Peter", "stax", CHARTS, "planned"],
  ["thu", "pm", "Adlai", "stax", CHARTS, "planned"],
];
const MARK: Record<string, IconName> = { stax: "anchor", diddit: "chat-check", thorcasting: "bolt", sui: "grid" };
const START: Record<string, WeekBoardCardData> = Object.fromEntries(
  WEEK.map(([day, block, lane, tag, title, state]) => [
    boardCellKey({ day, block, lane }),
    { id: title, tag, title, state, icon: MARK[tag] },
  ]),
);

export const WeekBoardShowcase: Component = () => {
  const [cards, setCards] = createSignal(START);
  const [opened, setOpened] = createSignal("none");
  const at = (cell: BoardCell) => cards()[boardCellKey(cell)];
  const set = (cell: BoardCell, state: WeekBoardCardData["state"]) =>
    setCards({ ...cards(), [boardCellKey(cell)]: { ...at(cell), state } });
  const remove = (cell: BoardCell) => {
    const { [boardCellKey(cell)]: _gone, ...rest } = cards();
    setCards(rest);
  };
  const Demo: Component<{ label: string; only?: string; now?: WeekBoardProps["now"]; today?: string }> = (props) => (
    <WeekBoard
      label={props.label}
      days={DAYS}
      blocks={BLOCKS}
      lanes={LANES}
      now={props.now ?? { day: "wed", block: "am" }}
      today={props.today ?? "wed"}
      card={(cell) => {
        const card = at(cell);
        return card && { ...card, dimmed: props.only !== undefined && card.tag !== props.only };
      }}
      onMet={(cell) => set(cell, "met")}
      onUnmet={(cell) => set(cell, "planned")}
      onRemove={remove}
      onOpen={(cell) => setOpened(at(cell).title)}
      details={(cell) => (
        <TightStack>
          <TextTitle>{at(cell)?.title}</TextTitle>
          <MutedBody>{`${cell.lane}, ${at(cell)?.state}`}</MutedBody>
        </TightStack>
      )}
    />
  );
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>WeekBoard</SectionTitle>
        <MutedBody>Opened: {opened()}</MutedBody>
        <Demo label="This week" />
      </div>
      <div class="example-group">
        <SectionTitle>Dimmed to one project</SectionTitle>
        <Demo label="This week, STAX" only="stax" />
      </div>
      <div class="example-group">
        <SectionTitle>After hours on Wednesday</SectionTitle>
        <Demo label="This week, after hours" now={{ day: "thu", block: "am", started: false }} />
      </div>
      <div class="example-group">
        <SectionTitle>After Friday's last block</SectionTitle>
        <Demo label="This week, passed" now="passed" today="fri" />
      </div>
      <div class="example-group">
        <SectionTitle>Narrow</SectionTitle>
        <div class="week-board-demo--narrow">
          <Demo label="This week, narrow" />
        </div>
      </div>
    </div>
  );
};
