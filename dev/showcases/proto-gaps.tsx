// The Scenarios prototype's missing parts, side by side for review
// (Adlai, 2026-12-18): each part as SUI draws it, with the sample data the
// prototype uses. Pick the Material 3 theme in the top bar.
import { type Component, type JSX, createSignal } from "solid-js";
import { HeaderBrandMark } from "../../src/components/BrandMark";
import { SwitcherDropdown } from "../../src/components/Dropdown";
import { Legend } from "../../src/components/Legend";
import {
  LevelsTimeline,
  levelKeyItems,
} from "../../src/components/LevelsTimeline/LevelsTimeline";
import type { Level, Mutation, TimeDomain } from "../../src/components/LevelsTimeline";
import {
  GroupPayRow,
  PayRowIndent,
  PayRowList,
  RolePayRow,
} from "../../src/components/PayRow";
import { RateGauge } from "../../src/components/RateGauge";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const DAY = 86_400_000;
const TODAY = Date.UTC(2026, 11, 26);
const DOMAIN: TimeDomain = [new Date(TODAY), new Date(TODAY + 548 * DAY)];
const CHANGE = Date.UTC(2027, 0, 27);
const k = (v: number): string => `$${Math.round(v / 1000)}k`;
const perMonth = (v: number): string => `${v < 0 ? "−" : "+"}${k(Math.abs(v))}/mo`;
const short = (at: number): string =>
  new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** name, pay before the change, pay after, heads */
const ROLES: readonly (readonly [string, number, number, number])[] = [
  ["Ana Torres", 61_000, 63_000, 1],
  ["Ben Okafor", 60_000, 61_000, 1],
  ["Carla Diaz", 62_000, 62_000, 1],
  ["Dev Patel", 70_000, 72_000, 1],
  ["Senior tech ×2", 69_000, 71_000, 2],
  ["Field tech ×2", 71_000, 71_000, 2],
  ["Office manager", 65_000, 65_000, 1],
  ["Jo Reyes", 44_000, 44_000, 1],
  ["Sam Cole", 43_000, 43_000, 1],
];

/** One named rail per role at its pay after the change; a raised role's old
 *  pay is an unnamed rail that empties into it on the change's day. */
const LEVELS: readonly Level[] = ROLES.flatMap(([name, before, after, heads], i): Level[] =>
  before === after
    ? [{ id: `r${i}`, label: name, value: before, points: [{ at: TODAY, count: heads }] }]
    : [
        {
          id: `r${i}`,
          label: name,
          value: after,
          points: [
            { at: TODAY, count: 0 },
            { at: CHANGE, count: heads },
          ],
        },
        {
          id: `r${i}-was`,
          label: "",
          colorOf: `r${i}`,
          value: before,
          points: [
            { at: TODAY, count: heads },
            { at: CHANGE, count: 0 },
          ],
        },
      ],
);
const TRANSFERS = ROLES.flatMap(([, before, after, heads], i) =>
  before === after ? [] : [{ at: CHANGE, from: `r${i}-was`, to: `r${i}`, count: heads }],
);
const MUTATIONS: readonly Mutation[] = [
  { id: "m1", at: CHANGE, label: "Pay changes", details: ["5 role changes"] },
];

const Part: Component<{ title: string; note: string; children: JSX.Element }> = (p) => (
  <div class="example-group">
    <SectionTitle>{p.title}</SectionTitle>
    <MutedBody>{p.note}</MutedBody>
    {p.children}
  </div>
);

const row = { display: "flex", "align-items": "center", gap: "24px" } as const;

export const ProtoGapsShowcase: Component = () => {
  const [company, setCompany] = createSignal("riverbend");
  const [open, setOpen] = createSignal(true);
  const [emphasis, setEmphasis] = createSignal<string | null>(null);
  const [selected, setSelected] = createSignal<string | undefined>(undefined);
  const key = levelKeyItems(LEVELS);
  return (
    <div class="component-section component-section--full">
      <Part
        title="1. Brand mark and company picker"
        note="HeaderBrandMark (the theme draws the badge: M3's scalloped one) and SwitcherDropdown, a tonal pill whose caret always shows."
      >
        <div style={row}>
          <HeaderBrandMark name="thorcasting" />
          <SwitcherDropdown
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
        note="LevelsTimeline with railColors series, formatFlag and today. The key is a Legend fed by levelKeyItems(levels), so key and rails share one colour index. Click the pill to select it."
      >
        <Legend items={[...key]} highlightedLabel={emphasis()} onItemHover={setEmphasis} />
        <div style={{ height: "280px", "max-width": "820px" }}>
          <LevelsTimeline
            levels={LEVELS}
            transfers={TRANSFERS}
            mutations={MUTATIONS}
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
        note="RateGauge ring thin: a hairline ring with nine ticks, the green band above the caution line, the dashed baseline needle. Right: the band ring as it is today."
      >
        <div style={row}>
          <div style={{ width: "140px", height: "180px" }}>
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
          <div style={{ width: "140px", height: "180px" }}>
            <RateGauge
              callouts="dial"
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
        title="4. Payroll rows: whole group names, a status badge"
        note="GroupPayRow's name takes its own width; RolePayRow takes badge New after the name."
      >
        <div style={{ width: "380px" }}>
          <PayRowList>
            <GroupPayRow
              name="Field Technicians"
              value={66_000}
              range={[55_000, 80_000]}
              format={k}
              amount="$542k"
              heads={8}
              expanded={open()}
              onToggle={() => setOpen(!open())}
            />
            <PayRowIndent>
              <RolePayRow
                name="Ana Torres"
                value={63_000}
                saved={61_000}
                changed
                delta="+2k"
                range={[55_000, 70_000]}
                axis={[40_000, 80_000]}
                format={k}
                amount="$63k"
                heads={1}
                onHeads={() => {}}
                onType={() => {}}
              />
              <RolePayRow
                name="Apprentice"
                badge="New"
                value={42_000}
                range={[38_000, 48_000]}
                axis={[40_000, 80_000]}
                format={k}
                amount="$42k"
                heads={1}
                onHeads={() => {}}
                onType={() => {}}
              />
            </PayRowIndent>
            <GroupPayRow
              name="Office"
              value={65_000}
              range={[60_000, 70_000]}
              format={k}
              amount="$65k"
              heads={1}
            />
          </PayRowList>
        </div>
      </Part>
    </div>
  );
};
