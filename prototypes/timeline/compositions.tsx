// Composed options: sections SUI has no single component for, built here from
// SUI's public parts as though they were one finished component, on the
// prototype's sample store. Each names the parts it uses; a part SUI lacks is
// marked where it would sit.
import { type Component, For, Show, createMemo } from "solid-js";
import { createHeld } from "../page-kit/held";
import {
  BaseTable,
  ClusterRow,
  CountChip,
  DD,
  DRow,
  DT,
  DTable,
  GroupedBucketQueue,
  EmphasisBody,
  MutedBody,
  TopBarActions,
  QuickFilter,
  ScenarioBadge,
  ScenarioGlyph,
  ScrollFillColumn,
  DateTimeRange,
  HorizonPicker,
  DropdownHorizonPicker,
  ShortDateRange,
  HorizonRangePicker,
  type HorizonDays,
  TextBody,
  TextLabel,
  TightClusterRow,
  TightStack,
  Toggle,

  WrapRow,
} from "../../src/index";
import { dayText } from "../page-kit/dayText";
import { BUCKETS, CELLS, ITEMS, type Item, SCENARIOS, fireIndices, firesOn, itemsIn, money } from "./model";
import { act, timeline } from "./timelineStore";
import { type Mode, loadGreyTheme } from "../page-kit/greyTheme";

const noop = () => undefined;
const scenarioOf = (id: string) => SCENARIOS.find((s) => s.id === id)!;

/** brand: the product name as text; no logo yet (Adlai 16:44 PT). */
export const BrandComposed: Component = () => <TextLabel>thorcasting</TextLabel>;

const NOTES = [
  { id: "n1", title: "Import finished", detail: "312 transactions from QuickBooks", when: "2 min ago" },
  { id: "n2", title: "Scenario saved", detail: "Hire two engineers", when: "1 h ago", read: true },
];

/** actions: SUI's TopBarActions (PR #385, Adlai OK 16:15 PT): bell, light/dark
 *  switch, settings, user menu. Data and callbacks only; the page owns the mode. */
const [mode, setMode] = createHeld<Mode>("mode", "dark");
export const ActionsSui: Component = () => (
  <TopBarActions
    notifications={{ items: NOTES, badgeCount: 1 }}
    mode={mode()}
    onModeChange={(m) => {
      setMode(() => m);
      loadGreyTheme(m);
    }}
    onOpenSettings={noop}
    user={{ name: "Sam Rivera", email: "sam@example.com" }}
    onSignIn={noop}
    onSignOut={noop}
  />
);

/** horizon: SUI's HorizonPicker (moved from thorcasting-ui's HorizonControl,
 *  SUI PR #387). Label and lengths are curried in; only value and callback here. */
const [horizon, held] = createHeld<HorizonDays>("horizon", 365);
const setHorizon = (d: HorizonDays) => held(() => d);
export const HorizonComposed: Component = () => <HorizonPicker value={horizon()} onChange={setHorizon} />;

/** horizon on the phone: SUI's DropdownHorizonPicker (Adlai OK, staging ac78add). */
export const HorizonDropdown: Component = () => <DropdownHorizonPicker value={horizon()} onChange={setHorizon} />;

/** range: the dates the horizon covers, from the forecast's first day. */
const RANGE_START = new Date("2027-01-01T00:00:00Z");
const DAY_MS = 86_400_000;
const rangeEnd = (): Date => new Date(RANGE_START.getTime() + (horizon() - 1) * DAY_MS);
/** time range: SUI's DateTimeRange in date mode, the horizon's span. */
/** time range on the phone: SUI's ShortDateRange (Adlai OK, staging 441891f). */
export const RangeShort: Component = () => <ShortDateRange start={RANGE_START} end={rangeEnd()} />;

export const RangeIso: Component = () => (
  <DateTimeRange start={RANGE_START.toISOString()} end={rangeEnd().toISOString()} mode="date" />
);

const fired = (i: Item) => firesOn(i, timeline().day);

/** items: a header (CountChip, Toggle, QuickFilter) over a GroupedBucketQueue
 *  whose cards carry ScenarioGlyphs and a fired-today mark. */
export const ItemsComposed: Component = () => {
  const all = () => itemsIn(timeline().scenario);
  const shown = () => (timeline().showAll ? all() : all().filter(fired));
  return (
    <ScrollFillColumn style={{ padding: "8px" }}>
      <QuickFilter items={shown()} extract={(i) => i.name} placeholder="Filter items" onQueryChange={act.setQuery}>
        {(filtered) => (
          <TightStack>
            <ClusterRow>
              <CountChip count={all().filter(fired).length} label={`of ${all().length} fired`} />
              <Toggle label="Show all" checked={timeline().showAll} onCheckedChange={() => act.toggleShowAll()} size="sm" />
            </ClusterRow>
            <GroupedBucketQueue<Item>
              groups={BUCKETS.map((b) => ({ key: b.key, label: b.label, bucketKey: b.key }))}
              items={[...filtered]}
              bucketOf={(i) => i.bucket}
              keyOf={(i) => i.id}
              selectedKey={timeline().selected ?? undefined}
              onSelect={(k) => act.selectItem(k)}
              renderItem={(i) => (
                <TightClusterRow>
                  <For each={i.scenarios}>{(s) => <ScenarioGlyph color={scenarioOf(s).color} shape="circle" size={8} />}</For>
                  <TextBody>{i.name}</TextBody>
                  <Show when={fired(i)}>
                    <MutedBody>· fired</MutedBody>
                  </Show>
                </TightClusterRow>
              )}
            />
          </TightStack>
        )}
      </QuickFilter>
    </ScrollFillColumn>
  );
};
/** item detail: the rule as a sentence of clauses (EmphasisBody, lit in the highlight tone),
 *  effect and membership in a DTable (ScenarioBadge), and the fire
 *  Tooltip, effect and membership in a DTable (ScenarioBadge), and the fire
 *  dates in a BaseTable whose row click jumps the chart. Hovering a clause
 *  lights the day facts it reads, and a fact lights its clause (as in the app);
 *  SUI has no part for that link yet, so it is composed here (gaps.ts). */
export const DetailComposed: Component = () => {
  const item = () => ITEMS.find((i) => i.id === timeline().selected) ?? ITEMS[3]!;
  const rows = createMemo(() =>
    fireIndices(item()).map((k) => ({ id: String(k), date: dayText(CELLS[timeline().scenario][k]!.start), amount: money(item().amountCents) })),
  undefined, { equals: (a, b) => JSON.stringify(a) === JSON.stringify(b) });
  return (
    <ScrollFillColumn style={{ padding: "8px" }}>
      <TextLabel>{item().name}</TextLabel>
      <TextBody>
        Fires{" "}
        <For each={item().clauses}>{(c, i) => (
          <>
            {i() > 0 ? " " : ""}
            <span onPointerEnter={() => act.setHot(c.reads[0] ?? null)} onPointerLeave={() => act.setHot(null)}>
              <EmphasisBody {...(c.reads.some((k) => k === timeline().hot) ? { tone: "highlight" as const } : {})}>{c.text}</EmphasisBody>
            </span>
          </>
        )}</For>
        .
      </TextBody>
      <DTable>
        <DRow>
          <DT>Effect</DT>
          <DD>
            {money(item().amountCents)} → {item().party}
          </DD>
        </DRow>
        <DRow>
          <DT>In</DT>
          <DD>
            <WrapRow>
              <For each={item().scenarios}>{(s) => <ScenarioBadge color={scenarioOf(s).color} shape="circle" label={scenarioOf(s).label} />}</For>
            </WrapRow>
          </DD>
        </DRow>
      </DTable>
      <BaseTable
        compact
        hoverable
        data={rows()}
        columns={[
          { id: "date", header: "Fire date", accessor: "date" },
          { id: "amount", header: "Amount", accessor: "amount", align: "right" },
        ]}
        selectedId={String(timeline().day)}
        onSelect={(id) => act.focusDay(Number(id))}
      />
    </ScrollFillColumn>
  );
};

/** E (wide): SUI's HorizonRangePicker, the horizon and its dates in one
 *  control (Adlai OK, staging d748e12); replaces the old E + J pair. */
export const HorizonRange: Component = () => <HorizonRangePicker start={RANGE_START} value={horizon()} onChange={setHorizon} />;
