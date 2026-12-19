// The Scenarios prototype's missing parts, side by side for review
// (Adlai, 2026-12-18): each part as SUI draws it, with the sample data the
// prototype uses. Pick the Material 3 theme in the top bar.
import { type Component, For, type JSX, Show, createSignal } from "solid-js";
import { EllipsizedSubtleDropdown } from "../../src/components/Dropdown";
import { Legend } from "../../src/components/Legend";
import {
  LevelsTimeline,
  levelKeyItems,
} from "../../src/components/LevelsTimeline/LevelsTimeline";
import type { TimeDomain } from "../../src/components/LevelsTimeline";
import { DAY, GROUPS, type SamplePayroll, TODAY, createSamplePayroll, deltaOf, groupOf, k } from "./proto-gaps-payroll";
import {
  GroupPayRow,
  PayRowIndent,
  PayRowList,
  RolePayRow,
  StackedGroupPayRow,
  StackedRolePayRow,
  ExpandingRolePayRow,
  type PayRowDataProps,
} from "../../src/components/PayRow";
import { RateGauge } from "../../src/components/RateGauge";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const DOMAIN: TimeDomain = [new Date(TODAY), new Date(TODAY + 548 * DAY)];
const perMonth = (v: number): string => `${v < 0 ? "−" : "+"}${k(Math.abs(v))}/mo`;
const short = (at: number): string =>
  new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

type RowComponent = Component<PayRowDataProps>;

/** Every sample row's ⋯ menu, so the review shows where it stands. */
const ROW_MENU = [
  { id: "rename", label: "Rename" },
  { id: "remove", label: "Remove" },
];
/** The axis all the sample rows share. */
const AXIS = [40_000, 80_000] as const;

/** The sample rows, in any layout, all on the page's one payroll: a drag,
 *  a typed amount or a − / + here moves the same role everywhere, the
 *  chart included. Groups are read-only; their bar and figures follow
 *  their roles. */
const PayRows: Component<{
  Group: RowComponent;
  Role: RowComponent;
  payroll: SamplePayroll;
  open: (group: string) => boolean;
  onToggle: (group: string) => void;
}> = (p) => (
  <PayRowList>
    <For each={GROUPS}>
      {(group) => {
        const g = () => groupOf(p.payroll.roles, group);
        return (
          <>
            <p.Group
              name={group}
              value={g().mean}
              range={g().range}
              format={k}
              amount={k(g().payroll)}
              heads={g().heads}
              axis={AXIS}
              menu={ROW_MENU}
              expanded={p.open(group)}
              onToggle={() => p.onToggle(group)}
            />
            <Show when={p.open(group)}>
              <PayRowIndent>
                <For each={g().roles}>
                  {(r) => (
                    <p.Role
                      name={r.name}
                      {...(r.before === null ? { badge: "New" } : { saved: r.before })}
                      value={r.pay}
                      changed={r.before !== null && r.pay !== r.before}
                      delta={deltaOf(r)}
                      range={r.range}
                      offRange={r.pay < r.range[0] || r.pay > r.range[1]}
                      axis={AXIS}
                      step={250}
                      format={k}
                      amount={k(r.pay)}
                      heads={r.heads}
                      menu={ROW_MENU}
                      onMove={(v) => p.payroll.setPay(r.id, v)}
                      onCommit={(v) => p.payroll.setPay(r.id, v)}
                      onType={(text) => p.payroll.typePay(r.id, text)}
                      onHeads={(n) => p.payroll.setHeads(r.id, n)}
                    />
                  )}
                </For>
              </PayRowIndent>
            </Show>
          </>
        );
      }}
    </For>
  </PayRowList>
);

const Part: Component<{ title: string; note: string; children: JSX.Element }> = (p) => (
  <div class="example-group">
    <SectionTitle>{p.title}</SectionTitle>
    <MutedBody>{p.note}</MutedBody>
    {p.children}
  </div>
);

export const ProtoGapsShowcase: Component = () => {
  const [company, setCompany] = createSignal("riverbend");
  const payroll = createSamplePayroll();
  const [openGroups, setOpenGroups] = createSignal<ReadonlySet<string>>(new Set(["Field Technicians"]));
  const isOpen = (group: string): boolean => openGroups().has(group);
  const toggle = (group: string) =>
    setOpenGroups((now) => {
      const next = new Set(now);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  const [emphasis, setEmphasis] = createSignal<string | null>(null);
  const [selected, setSelected] = createSignal<string | undefined>(undefined);
  const key = () => levelKeyItems(payroll.levels());
  return (
    <div class="component-section component-section--full">
      <Part
        title="1. Company picker"
        note="The switcher SUI already has (EllipsizedSubtleDropdown, the app's company switcher). Its caret shows on hover; my extra switcher is gone."
      >
        <div class="proto-gaps-row">
          <EllipsizedSubtleDropdown
            value={company()}
            onChange={setCompany}
            items={[
              { id: "riverbend", label: "Riverbend Mechanical" },
              { id: "northside", label: "Northside Plumbing" },
            ]}
          />
        </div>
      </Part>

      <Part
        title="2. Pay Levels: a colour per role, a key with markers, date pills, Today"
        note="LevelsTimeline with railColors series, formatFlag and today. The key is a Legend fed by levelKeyItems(levels), so key and rails share one colour index. Click the pill to select it; drag it (or use the arrow keys) to move the change date. Each line follows the pay rows below: drag a row and its role's line moves."
      >
        <Legend items={[...key()]} highlightedLabel={emphasis()} onItemHover={setEmphasis} />
        <div class="proto-gaps-levels">
          <LevelsTimeline
            levels={payroll.levels()}
            transfers={payroll.transfers()}
            mutations={payroll.mutations()}
            onMoveMutation={(_id, at) => payroll.moveChange(+at)}
            domain={DOMAIN}
            railColors="series"
            formatFlag={short}
            today={TODAY}
            formatValue={k}
            selectedMutationId={selected()}
            onSelectMutation={(id) => setSelected(selected() === id ? undefined : id)}
          />
        </div>
      </Part>

      <Part
        title="3. Gain/Loss gauge: the thin ring"
        note="ring thin: one hairline pill, the zones meeting at straight seams, round only at the two outer ends. No scale ticks."
      >
        <div class="proto-gaps-row">
          <div class="proto-gaps-gauge">
            <RateGauge
              callouts="dial"
              ring="thin"
              domain={[-20_000, 20_000]}
              baseline={11_500}
              value={4_604}
              caution={8_000}
              label="Slope"
              formatScale={perMonth}
            />
          </div>
        </div>
      </Part>

      <Part
        title="4. Payroll rows: one line, the slider on its own line, or one line that expands"
        note="Left: today's one-line rows (whole group names, a New badge). Middle: StackedRolePayRow / StackedGroupPayRow, the slider the row's whole width under the name, amount and heads. Right: ExpandingRolePayRow, one line, the slider 3x wider while you drag its handle (finer $ per px). All at the prototype's 410px column, all on one payroll: drag, type or step heads in any column and the others and the chart above follow. Groups are read-only; their bar, payroll and heads follow their roles. Open Office to see its roles."
      >
        <div class="proto-gaps-row proto-gaps-top">
          <div class="proto-gaps-rows">
            <PayRows Group={GroupPayRow} Role={RolePayRow} payroll={payroll} open={isOpen} onToggle={toggle} />
          </div>
          <div class="proto-gaps-rows">
            <PayRows Group={StackedGroupPayRow} Role={StackedRolePayRow} payroll={payroll} open={isOpen} onToggle={toggle} />
          </div>
          <div class="proto-gaps-rows">
            <PayRows Group={GroupPayRow} Role={ExpandingRolePayRow} payroll={payroll} open={isOpen} onToggle={toggle} />
          </div>
        </div>
      </Part>
    </div>
  );
};
