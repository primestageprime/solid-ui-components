// Composed options: sections SUI has no single component for, built here from
// SUI's public parts as though they were one finished component, on the
// prototype's sample store. Each names the parts it uses; a part SUI lacks is
// marked where it would sit.
import { type Accessor, type Component, For, Match, Show, Switch, createMemo } from "solid-js";
import { createHeld } from "../page-kit/held";
import {
  BaseTable,
  ClusterRow,
  CountChip,
  DD,
  DangerAlert,
  MutedEmptyState,
  TooltipIconButton,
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
  TextBody,
  TextLabel,
  TightClusterRow,
  TightStack,
  Toggle,

  WrapRow,
} from "../../src/index";
import { dayText } from "../page-kit/dayText";
import { BUCKETS, type FactKey as ModelFactKey, money } from "./model";
import { horizon, page, setHorizon } from "./sample";
import type { Clause, IsoDay, ItemDetail, ItemKind, ItemRow } from "./page";
import { ReadView } from "./readView";
import { act, timeline } from "./timelineStore";
import { type Mode, loadGreyTheme } from "../page-kit/greyTheme";

const noop = () => undefined;
const scenarioOf = (id: string) => page().reads.scenarios.find((s) => s.id === id)!;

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

const reads = () => page().reads;
const sends = () => page().sends;
const kindNote = (k: ItemKind): string | null =>
  k.kind === "open item" ? "open item" : k.from?.kind === "builder option" ? k.from.label : k.from?.kind === "line edit" ? k.from.label : null;

/** items: a header (CountChip, Toggle, QuickFilter) over a GroupedBucketQueue
 *  whose cards carry ScenarioGlyphs, a fired-today mark and what made the line. */
export const ItemsComposed: Component = () => (
  <ReadView read={reads().items} what="the day's items">
    {(all) => {
      const shown = () => (reads().showAll ? all() : all().filter((i) => i.firesToday));
      return (
        <ScrollFillColumn style={{ padding: "8px" }}>
          <QuickFilter items={shown()} extract={(i) => i.name} placeholder="Filter items" onQueryChange={sends().setQuery}>
            {(filtered) => (
              <TightStack>
                <ClusterRow>
                  <CountChip count={all().filter((i) => i.firesToday).length} label={`of ${all().length} fired`} />
                  <Toggle label="Show all" checked={reads().showAll} onCheckedChange={(on) => sends().setShowAll(on)} size="sm" />
                </ClusterRow>
                <Show when={all().length > 0} fallback={<MutedEmptyState title="Nothing in this scenario yet" />}>
                  <Show when={filtered.length > 0} fallback={<MutedEmptyState title="Nothing fires on this day" />}>
                    <GroupedBucketQueue<ItemRow>
                      groups={BUCKETS.map((b) => ({ key: b.key, label: b.label, bucketKey: b.key }))}
                      items={[...filtered]}
                      bucketOf={(i) => i.bucket}
                      keyOf={(i) => i.id}
                      selectedKey={chosen()?.id}
                      onSelect={(k) => sends().selectItem(k)}
                      renderItem={(i) => (
                        <TightClusterRow>
                          <For each={i.scenarioIds}>{(s) => <ScenarioGlyph color={scenarioOf(s).color} shape="circle" size={8} />}</For>
                          <TextBody>{i.name}</TextBody>
                          <Show when={i.firesToday}>
                            <MutedBody>· fired</MutedBody>
                          </Show>
                          <Show when={kindNote(i.kind)}>{(n) => <MutedBody>· {n()}</MutedBody>}</Show>
                        </TightClusterRow>
                      )}
                    />
                  </Show>
                </Show>
              </TightStack>
            )}
          </QuickFilter>
        </ScrollFillColumn>
      );
    }}
  </ReadView>
);

const chosen = () => { const s = reads().selected; return s && s.kind === "ready" ? s.value : null; };

/** item detail: the rule as a sentence of clauses (EmphasisBody, lit in the highlight tone),
 *  effect and membership in a DTable (ScenarioBadge), the way to where it is
 *  set (company constraint `links out`), and the fire dates in a BaseTable
 *  whose row click jumps the chart. Hovering a clause lights the day facts it
 *  reads, and a fact lights its clause (as in the app); SUI has no part for
 *  that link yet, so it is composed here (gaps.ts). */
export const DetailComposed: Component = () => (
  <Show when={reads().selected} fallback={<MutedEmptyState title="Pick an item to see why it fires" />}>
    {(sel) => (
      <ReadView read={sel()} what="the item">
        {(item: Accessor<ItemDetail>) => {
          const rows = createMemo(() =>
            item().otherDays.map((d) => ({ id: d as string, date: dayText(new Date(`${d}T00:00:00Z`)), amount: money(item().amountCents) })),
          undefined, { equals: (a, b) => JSON.stringify(a) === JSON.stringify(b) });
          const today = () => { const d = reads().day; return d.kind === "ready" ? (d.value.day as string) : ""; };
          return (
            <ScrollFillColumn style={{ padding: "8px" }}>
              <ClusterRow>
                <TextLabel>{item().name}</TextLabel>
                <Show when={item().whereSet}>
                  {(to) => <TooltipIconButton icon="arrow-up-right" label={to().screen === "builder" ? `Open in ${to().tab ?? "its builder"}` : "Open in Configure"} onClick={() => sends().openWhereSet(to())} />}
                </Show>
              </ClusterRow>
              <Switch>
                <Match when={item().rule.kind === "none"}>
                  <MutedBody>An open receivable or payable from your books; no rule sets it.</MutedBody>
                </Match>
                <Match when={item().rule.kind === "failed" && item().rule}>
                  {(r) => <DangerAlert title="Couldn't read this rule" description={(r() as { reason: string }).reason} />}
                </Match>
                <Match when={item().rule.kind === "ready" && item().rule}>
                  {(r) => (
                    <TextBody>
                      Fires{" "}
                      <For each={(r() as { value: readonly Clause[] }).value}>{(c, i) => (
                        <>
                          {i() > 0 ? " " : ""}
                          <span onPointerEnter={() => act.setHot((c.reads[0] ?? null) as ModelFactKey | null)} onPointerLeave={() => act.setHot(null)}>
                            <EmphasisBody {...(c.reads.some((k) => k === timeline().hot) ? { tone: "highlight" as const } : {})}>{c.text}</EmphasisBody>
                          </span>
                        </>
                      )}</For>
                      .
                    </TextBody>
                  )}
                </Match>
              </Switch>
              <DTable>
                <DRow>
                  <DT>Effect</DT>
                  <DD>
                    {money(item().amountCents)}{item().party ? ` → ${item().party}` : ""}
                  </DD>
                </DRow>
                <DRow>
                  <DT>In</DT>
                  <DD>
                    <WrapRow>
                      <For each={item().scenarioIds}>{(s) => <ScenarioBadge color={scenarioOf(s).color} shape="circle" label={scenarioOf(s).name} />}</For>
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
                selectedId={today()}
                onSelect={(id) => sends().focusDay(id as IsoDay)}
              />
            </ScrollFillColumn>
          );
        }}
      </ReadView>
    )}
  </Show>
);

/** E (wide): SUI's HorizonRangePicker, the horizon and its dates in one
 *  control (Adlai OK, staging d748e12); replaces the old E + J pair. */
export const HorizonRange: Component = () => <HorizonRangePicker start={RANGE_START} value={horizon()} onChange={setHorizon} />;
