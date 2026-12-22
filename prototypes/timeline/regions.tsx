// The Timeline regions at level 2-3: direct candidates where SUI has one,
// Stubs where it does not. Each reads the one prototype store.
import { type Component, createMemo } from "solid-js";
import {
  type CashflowChartMarker,
  DD,
  DRow,
  DT,
  DTable,
  EllipsizedSubtleDropdown,
  ScrollFillColumn,
  TimeChartStack,
} from "../../src/index";
import {
  BUCKETS,
  CELLS,
  ITEMS,
  SCENARIOS,
  type ScenarioId,
  balance,
  dateLabel,
  fireIndices,
  firesOn,
  itemsIn,
  money,
} from "./model";
import { act, timeline } from "./timelineStore";
import { Stub } from "./stub";
import { FillCashflowScrubChart } from "../../src/index";

const cells = () => CELLS[timeline().scenario];
const cell = () => cells()[timeline().day]!;
const selectedItem = () => ITEMS.find((i) => i.id === timeline().selected) ?? null;

/** Direct candidate: EllipsizedSubtleDropdown (the app's switcher). */
export const ScenarioPicker: Component = () => (
  <EllipsizedSubtleDropdown
    items={SCENARIOS.map((s) => ({ id: s.id, label: s.label, color: s.color }))}
    value={timeline().scenario}
    onChange={(id) => act.pickScenario(id as ScenarioId)}
  />
);

/** Direct candidate: CashflowScrubChart (cash line, scrub window, filmstrip, markers). */
export const TimelineChart: Component = () => {
  const markers = createMemo<CashflowChartMarker[]>(() => {
    const it = selectedItem();
    return it ? fireIndices(it).map((index) => ({ index, variant: "rule", selected: index === timeline().day })) : [];
  });
  return (
    <TimeChartStack
      charts={[
        {
          id: "cash",
          title: "Cash flow",
          body: (lock) => (
            <FillCashflowScrubChart
              cells={cells()}
              selected={timeline().day}
              onScrub={(i) => act.focusDay(i)}
              markers={markers()}
              onMarkerClick={(i) => act.focusDay(i)}
              plotLock={lock}
            />
          ),
        },
      ]}
    />
  );
};

/** Gap (Stub): the day's items. Close cousin: GroupedBucketQueue. */
export const ItemsRegion: Component = () => {
  const list = createMemo(() => {
    const t = timeline();
    const all = itemsIn(t.scenario);
    const fired = all.filter((i) => firesOn(i, t.day));
    const shown = (t.showAll ? all : fired).filter((i) => i.name.toLowerCase().includes(t.query.toLowerCase()));
    return { all, fired, shown };
  });
  return (
    <Stub
      gap="day's items list"
      fields={[
        ["Fired / total", `${list().fired.length}/${list().all.length}`],
        ["Showing", timeline().showAll ? "all items" : "fired today"],
      ]}
      actions={[
        { kind: "click", label: timeline().showAll ? "Show fired" : "Show all", run: () => act.toggleShowAll() },
        { kind: "text", label: "Filter", value: timeline().query, set: act.setQuery },
      ]}
      rows={BUCKETS.flatMap((b) =>
        list()
          .shown.filter((i) => i.bucket === b.key)
          .map((i) => ({
            label: `${b.label} › ${i.name}`,
            note: firesOn(i, timeline().day) ? "fired" : undefined,
            current: i.id === timeline().selected,
            actions: [{ kind: "click" as const, label: "Select", run: () => act.selectItem(i.id) }],
          })),
      )}
    />
  );
};

/** Gap (Stub): the chosen item's detail and fire dates. */
export const DetailRegion: Component = () => {
  const it = selectedItem;
  return (
    <Stub
      gap="item detail"
      fields={
        it()
          ? [
              ["Item", it()!.name],
              ["Rule", it()!.rule],
              ["Effect", `${money(it()!.amountCents)} → ${it()!.party}`],
              ["In", it()!.scenarios.map((s) => SCENARIOS.find((x) => x.id === s)!.label).join(", ")],
            ]
          : [["Item", "none chosen"]]
      }
      actions={it() ? [{ kind: "click", label: "Clear", run: () => act.selectItem(null) }] : []}
      rows={(it() ? fireIndices(it()!) : []).map((k) => ({
        label: dateLabel(cells()[k]!.start),
        current: k === timeline().day,
        actions: [{ kind: "click" as const, label: "Go", run: () => act.focusDay(k) }],
      }))}
    />
  );
};

/** Direct candidate: DTable (DataList) of the day's facts. */
export const DayRegion: Component = () => {
  const facts = createMemo(() => {
    const c = cell();
    const d = c.start;
    const fired = itemsIn(timeline().scenario).filter((i) => firesOn(i, timeline().day));
    const inflow = fired.filter((i) => i.amountCents > 0).reduce((t, i) => t + i.amountCents, 0);
    const outflow = fired.filter((i) => i.amountCents < 0).reduce((t, i) => t + i.amountCents, 0);
    return [
      ["Date", dateLabel(d)],
      ["Day of month", String(d.getUTCDate())],
      ["Weekday", d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })],
      ["In", money(inflow)],
      ["Out", money(outflow)],
      ["Net", money(c.cashflowCents)],
      ["Balance", balance(c.balanceCents)],
    ] as const;
  });
  return (
    <ScrollFillColumn>
      <DTable>
        {facts().map(([k, v]) => (
          <DRow>
            <DT>{k}</DT>
            <DD>{v}</DD>
          </DRow>
        ))}
      </DTable>
    </ScrollFillColumn>
  );
};
