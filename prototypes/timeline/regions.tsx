// The Timeline regions at level 2-3: direct candidates where SUI has one,
// Stubs where it does not. Each reads the one prototype store.
import { dayText } from "../page-kit/dayText";
import { type Component, For, createMemo } from "solid-js";
import {
  type CashflowChartMarker,
  DD,
  DRow,
  DT,
  DTable,
  Picker,
  TextBody,
  ScrollFillColumn,
} from "../../src/index";
import {
  BUCKETS,
  CELLS,
  ITEMS,
  SCENARIOS,
  type ScenarioId,
  type FactKey,
  balance,
  fireIndices,
  firesOn,
  itemsIn,
  money,
  rangeOf,
  weekParity,
} from "./model";
import { act, timeline } from "./timelineStore";
import { Stub } from "./stub";
import { CashflowChartCard } from "../../src/index";

const cells = () => CELLS[timeline().scenario];
const cell = () => cells()[timeline().day]!;
const selectedItem = () => ITEMS.find((i) => i.id === timeline().selected) ?? null;

/** Best pick: SUI's Picker, a colour dot per scenario. */
export const ScenarioPicker: Component = () => (
  <Picker
    label="Scenario"
    options={SCENARIOS.map((s) => ({ id: s.id, label: s.label, mark: { color: s.color } }))}
    picked={timeline().scenario}
    onPick={(id) => act.pickScenario(id as ScenarioId)}
  />
);

/** Direct candidate: CashflowScrubChart (cash line, scrub window, filmstrip, markers). */
export const TimelineChart: Component = () => {
  const markers = createMemo<CashflowChartMarker[]>(() => {
    const it = selectedItem();
    return it ? fireIndices(it).map((index) => ({ index, variant: "rule", selected: index === timeline().day })) : [];
  });
  return (
    <CashflowChartCard
      cells={cells()}
      datasetId={timeline().scenario}
      selected={timeline().day}
      onScrub={(i) => act.focusDay(i)}
      markers={markers()}
      onMarkerClick={(i) => act.focusDay(i)}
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
        label: dayText(cells()[k]!.start),
        current: k === timeline().day,
        actions: [{ kind: "click" as const, label: "Go", run: () => act.focusDay(k) }],
      }))}
    />
  );
};

/** Direct candidate: DTable (DataList) of the day's facts. A fact the chosen
 *  item's rule reads lights with its clause, both ways (as in the app). */
export const DayRegion: Component = () => {
  const facts = createMemo((): readonly (readonly [string, string, FactKey | null])[] => {
    const c = cell();
    const d = c.start;
    const fired = itemsIn(timeline().scenario).filter((i) => firesOn(i, timeline().day));
    const inflow = fired.filter((i) => i.amountCents > 0).reduce((t, i) => t + i.amountCents, 0);
    const outflow = fired.filter((i) => i.amountCents < 0).reduce((t, i) => t + i.amountCents, 0);
    const range = rangeOf(c.balanceCents, timeline().day);
    return [
      ["Date", dayText(d), "date"],
      ["Day of month", String(d.getUTCDate()), "dayOfMonth"],
      ["Weekday", d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }), "weekday"],
      ["Week parity", weekParity(d), "parity"],
      ["In", money(inflow), null],
      ["Out", money(outflow), null],
      ["Net", money(c.cashflowCents), null],
      ["Balance", balance(c.balanceCents), null],
      ["Range", `${balance(range.lo)} – ${balance(range.hi)}`, null],
    ];
  }, undefined, { equals: (a, b) => JSON.stringify(a) === JSON.stringify(b) });
  const reads = (k: FactKey | null): boolean => k !== null && (selectedItem()?.clauses.some((c) => c.reads.includes(k)) ?? false);
  return (
    <ScrollFillColumn>
      <DTable>
        <For each={facts()}>{([label, value, key]) => (
          <DRow highlight={key !== null && timeline().hot === key}>
            <DT>
              <span onPointerEnter={() => reads(key) && act.setHot(key)} onPointerLeave={() => act.setHot(null)}>
                <TextBody {...(key !== null && timeline().hot === key ? { tone: "highlight" as const } : {})}>{label}</TextBody>
              </span>
            </DT>
            <DD>{value}</DD>
          </DRow>
        )}</For>
      </DTable>
    </ScrollFillColumn>
  );
};
