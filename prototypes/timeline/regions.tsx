// The Timeline regions at level 2-3: direct candidates where SUI has one,
// Stubs where it does not. Each reads the one prototype store.
import { dayText } from "../page-kit/dayText";
import { type Component, For, createMemo } from "solid-js";
import {
  type CashflowChartMarker,
  type CashflowCell,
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
  fireIndices,
  firesOn,
  itemsIn,
  money,
} from "./model";
import { act, timeline } from "./timelineStore";
import { page } from "./sample";
import type { DayCell, FactKey, IsoDay, Read } from "./page";
import { ReadView } from "./readView";
import type { FactKey as ModelFactKey } from "./model";
import { Stub } from "./stub";
import { CashflowChartCard } from "../../src/index";

const cells = () => CELLS[timeline().scenario];
const selectedItem = () => ITEMS.find((i) => i.id === timeline().selected) ?? null;

const reads = () => page().reads;
const sends = () => page().sends;
const DAY_MS = 86_400_000;
const toCell = (c: DayCell): CashflowCell => {
  const start = new Date(`${c.day}T00:00:00Z`);
  return { start, end: new Date(start.getTime() + DAY_MS), cashflowCents: c.netCents, balanceCents: c.balanceCents };
};
const readyOr = <T,>(r: Read<T>, none: T): T => (r.kind === "ready" ? r.value : none);
const chosen = () => { const s = reads().selected; return s && s.kind === "ready" ? s.value : null; };

/** Best pick: SUI's Picker, a colour dot per scenario. */
export const ScenarioPicker: Component = () => (
  <Picker
    label="Scenario"
    options={reads().scenarios.map((s) => ({ id: s.id, label: s.name, mark: { color: s.color } }))}
    picked={reads().scenarioId}
    onPick={(id) => sends().pickScenario(id)}
  />
);

/** Direct candidate: CashflowChartCard (cash line, scrub window, filmstrip, markers). */
export const TimelineChart: Component = () => {
  const cells = createMemo(() => readyOr(reads().cells, []).map(toCell), undefined, { equals: (a, b) => a.length === b.length && a.every((c, i) => c.balanceCents === b[i]!.balanceCents) });
  const days = () => readyOr(reads().cells, []).map((c) => c.day as string);
  const dayIndex = () => { const d = readyOr(reads().day, null); return d ? days().indexOf(d.day) : 0; };
  const markers = createMemo<CashflowChartMarker[]>(() => {
    const it = chosen();
    return it ? it.otherDays.map((d) => days().indexOf(d)).filter((k) => k >= 0).map((index) => ({ index, variant: "rule", selected: index === dayIndex() })) : [];
  });
  const go = (i: number) => { const d = days()[i]; if (d) sends().focusDay(d as IsoDay); };
  return (
    <ReadView read={reads().cells} what="the forecast">
      {() => (
        <CashflowChartCard
          cells={cells()}
          datasetId={reads().scenarioId}
          selected={dayIndex()}
          onScrub={go}
          markers={markers()}
          onMarkerClick={go}
        />
      )}
    </ReadView>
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
  const ruleReads = (k: FactKey | null): boolean => {
    const r = chosen()?.rule;
    return k !== null && r?.kind === "ready" && r.value.some((c) => c.reads.includes(k));
  };
  return (
    <ReadView read={reads().day} what="the day">
      {(day) => (
        <ScrollFillColumn>
          <DTable>
            <For each={day().facts}>{(f) => (
              <DRow highlight={f.key !== null && timeline().hot === f.key}>
                <DT>
                  <span onPointerEnter={() => ruleReads(f.key) && act.setHot(f.key as ModelFactKey)} onPointerLeave={() => act.setHot(null)}>
                    <TextBody {...(f.key !== null && timeline().hot === f.key ? { tone: "highlight" as const } : {})}>{f.label}</TextBody>
                  </span>
                </DT>
                <DD>{f.value}</DD>
              </DRow>
            )}</For>
          </DTable>
        </ScrollFillColumn>
      )}
    </ReadView>
  );
};
