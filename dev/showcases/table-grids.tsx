// Tables and grids — the data-shaped components, over ONE dataset.
//
// A table with three invented rows teaches nothing: you can't see a filter
// narrowing anything, or a heat scale, until the data is big and uneven enough
// to need them. So everything here reads the same 400-berth booking set, and
// each component shows the shape of it that component exists for.
import { type Component, createSignal, For } from "solid-js";
import { BaseTable } from "../../src/components/Table/BaseTable";
import { TableQuickFilter } from "../../src/components/Table/TableQuickFilter";
import {
  PivotGrid,
  type PivotGridCellTone,
} from "../../src/components/PivotGrid/PivotGrid";
import { HeatPivotGrid } from "../../src/components/PivotGrid/HeatPivotGrid";
import { LinkPivotGrid } from "../../src/components/PivotGrid/LinkPivotGrid";
import { ScrollList } from "../../src/components/List";
import { SelectableTreemap } from "../../src/components/Treemap";
import { StaticSplitLayout } from "../../src/components/SplitQueueList";
import type { TableColumn } from "../../src/components/Table/types";
import { intCol, textCol } from "../../src/components/Table/columnHelpers";
import {
  GroupBracket,
  type GroupBracketPosition,
} from "../../src/components/GroupBracket";
import {
  ContentStack,
  Column,
  StretchRow,
  GrowColumn,
} from "../../src/components/Layout";
import {
  SubsectionTitle,
  TextSublabel,
  TextBody,
} from "../../src/components/Text";
import { SingleLine } from "../../src/components/SlotCard";
import "./table-grids.css";

// ── One dataset ──────────────────────────────────────────────────────────────
const TERMINALS = ["Long Beach", "Oakland", "Seattle", "Tacoma"] as const;
const CATEGORIES = ["Container", "Tanker", "RoRo", "Bulk"] as const;
type Terminal = (typeof TERMINALS)[number];
type Category = (typeof CATEGORIES)[number];

interface Booking {
  id: string;
  vessel: string;
  terminal: Terminal;
  category: Category;
  berthHours: number;
  teu: number;
}

const NAMES = [
  "MSC Bellissima",
  "Aframax Horizon",
  "Pacific Trader",
  "Nordic Star",
  "Coral Voyager",
  "Themis Leader",
  "Grand Aurora",
  "Pelican State",
  "New Century",
  "Asian Dynasty",
  "Gulf Muttrah",
  "Del Monte Harvester",
];

const BOOKINGS: Booking[] = (() => {
  let s = 7;
  const rand = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const out: Booking[] = [];
  for (let i = 0; i < 400; i++) {
    const terminal = TERMINALS[Math.floor(rand() * TERMINALS.length)];
    const category = CATEGORIES[Math.floor(rand() * CATEGORIES.length)];
    out.push({
      id: `bk-${i + 1}`,
      vessel: `${NAMES[Math.floor(rand() * NAMES.length)]} ${(i % 9) + 1}`,
      terminal,
      category,
      berthHours: Math.round(8 + rand() * 64),
      teu: Math.round(200 + rand() * 5800),
    });
  }
  return out;
})();

// Bracket rows: the same bookings read as a queue rather than a table, where
// consecutive calls to one terminal form a run. The bracket is the only cue
// that says "these four are one visit" — position is derived from where each
// row sits in its run, never hand-tagged.
const TERMINAL_COLOR: Record<Terminal, string> = {
  "Long Beach": "var(--sui-accent)",
  Oakland: "var(--sui-success)",
  Seattle: "var(--sui-warning)",
  Tacoma: "var(--sui-danger)",
};

interface BracketRow {
  booking: Booking;
  position: GroupBracketPosition;
  color?: string;
  badge?: string;
}

// Run lengths chosen to exercise every position: a long run (leader/interior/
// tail), a single-row run (leader-tail), and an ungrouped row (none).
const RUNS: Array<{ terminal: Terminal | null; length: number }> = [
  { terminal: "Long Beach", length: 4 },
  { terminal: "Oakland", length: 1 },
  { terminal: null, length: 1 },
  { terminal: "Seattle", length: 3 },
  { terminal: "Tacoma", length: 2 },
];

const positionInRun = (index: number, length: number): GroupBracketPosition => {
  if (length === 1) return "leader-tail";
  if (index === 0) return "leader";
  if (index === length - 1) return "tail";
  return "interior";
};

const BRACKET_ROWS: BracketRow[] = RUNS.flatMap(({ terminal, length }, run) => {
  const pool = terminal
    ? BOOKINGS.filter((b) => b.terminal === terminal)
    : [BOOKINGS[199 + run]];
  return pool.slice(0, length).map((booking, i) => ({
    booking,
    position: terminal ? positionInRun(i, length) : ("none" as const),
    color: terminal ? TERMINAL_COLOR[terminal] : undefined,
    badge: terminal && i === 0 ? `×${length}` : undefined,
  }));
});

// Renderers throughout (canon 2026-10-16): the vessel column takes the
// remainder; the fixed columns are sized to the 400-booking data.
const columns: TableColumn<Booking>[] = [
  { ...textCol("vessel", "Vessel", { ellipsis: true, contained: true }), minWidth: "0" },
  textCol("terminal", "Terminal", { data: BOOKINGS }),
  textCol("category", "Category", { data: BOOKINGS }),
  intCol("berthHours", "Berth h", { data: BOOKINGS }),
  intCol("teu", "TEU", { data: BOOKINGS }),
];

// Pivot: terminal × category, cells carrying the totals behind them.
interface PivotCell {
  calls: number;
  teu: number;
}
const PIVOT = new Map<string, PivotCell>();
for (const b of BOOKINGS) {
  const key = `${b.terminal}|${b.category}`;
  const cur = PIVOT.get(key) ?? { calls: 0, teu: 0 };
  PIVOT.set(key, { calls: cur.calls + 1, teu: cur.teu + b.teu });
}
const cellOf = (row: Terminal, col: Category): PivotCell | null =>
  PIVOT.get(`${row}|${col}`) ?? null;
const MAX_TEU = Math.max(...[...PIVOT.values()].map((c) => c.teu));

// Cell tones: a story told over the same pivot. Long Beach's season is over
// (muted), Oakland is working container calls right now (current), and
// Tacoma has no berth that takes tankers or RoRo (unavailable).
const NO_BERTH: ReadonlySet<string> = new Set(["Tacoma|Tanker", "Tacoma|RoRo"]);
const toneOf = (row: Terminal, col: Category): PivotGridCellTone | undefined => {
  if (NO_BERTH.has(`${row}|${col}`)) return "unavailable";
  if (row === "Long Beach") return "muted";
  if (row === "Oakland" && col === "Container") return "current";
  return undefined;
};

// Treemap: a column per terminal, weighted by its TEU, holding one inner cell
// per category — the nested shape the component exists for.
const teuOf = (t: Terminal, c?: Category): number =>
  BOOKINGS.filter((b) => b.terminal === t && (!c || b.category === c)).reduce(
    (a, b) => a + b.teu,
    0,
  );

interface TreemapInner {
  key: string;
  weight: number;
  category: Category;
}

const TREEMAP: Array<{
  key: Terminal;
  weight: number;
  children: TreemapInner[];
}> = TERMINALS.map((t) => ({
  key: t,
  weight: teuOf(t),
  children: CATEGORIES.map((c) => ({
    key: `${t}|${c}`,
    weight: teuOf(t, c),
    category: c,
  })),
}));

export const TableGridsShowcase: Component = () => {
  const [selected, setSelected] = createSignal<string | null>(null);
  const [tonedPick, setTonedPick] = createSignal<string | null>(null);

  return (
    <div class="component-section component-section--full">
      <h2>Tables and grids — over one dataset</h2>
      <p class="text-meta">
        {BOOKINGS.length} berth bookings across {TERMINALS.length} terminals and{" "}
        {CATEGORIES.length} categories. Each component below shows the shape of
        that same data it exists for — filtering, pivoting, ranking, bracketing
        — rather than three invented rows that would look identical in every one
        of them.
      </p>

      <ContentStack>
        <SubsectionTitle>TableQuickFilter</SubsectionTitle>
        <TextSublabel>
          The filter owns the input and hands the filtered rows to its child, so
          the table underneath stays a plain table that knows nothing about
          filtering.
        </TextSublabel>
        <div class="table-grid-frame">
          <TableQuickFilter
            data={BOOKINGS}
            placeholder="Filter by vessel, terminal, category…"
          >
            {(filtered) => (
              <BaseTable
                data={filtered()}
                columns={columns}
                compact
                stickyHeader
                maxHeight="260px"
              />
            )}
          </TableQuickFilter>
        </div>
      </ContentStack>

      <ContentStack>
        <SubsectionTitle>PivotGrid</SubsectionTitle>
        <TextSublabel>
          Terminal × category. The grid owns the sticky headers and the cell
          frame; the caller owns what a cell MEANS and how it reads.
        </TextSublabel>
        <div class="table-grid-frame">
          <PivotGrid
            rows={TERMINALS}
            columns={CATEGORIES}
            rowLabel={(r) => r}
            colLabel={(c) => c}
            cell={cellOf}
            renderCell={(c) => <>{c.calls}</>}
          />
        </div>
      </ContentStack>

      <ContentStack>
        <SubsectionTitle>PivotGrid — cell tones</SubsectionTitle>
        <TextSublabel>
          cellTone gives any cell a state: muted (Long Beach, season over),
          current (Oakland containers, working now) or unavailable (Tacoma has
          no tanker or RoRo berth). Compact, with selection on top: click a
          cell. The state is also said in the cell text, for screen readers.
        </TextSublabel>
        <div class="table-grid-frame">
          <PivotGrid
            compact
            rows={TERMINALS}
            columns={CATEGORIES}
            rowLabel={(r) => r}
            colLabel={(c) => c}
            cell={cellOf}
            renderCell={(c, r, col) => {
              const tone = toneOf(r, col);
              if (tone === "unavailable") return <>No berth</>;
              return <>{tone === "current" ? `${c.calls} · now` : c.calls}</>;
            }}
            cellTone={(r, c) => toneOf(r, c)}
            onCellClick={(r, c) => setTonedPick(`${r}|${c}`)}
            isCellSelected={(r, c) => tonedPick() === `${r}|${c}`}
          />
        </div>
      </ContentStack>

      <ContentStack>
        <SubsectionTitle>HeatPivotGrid</SubsectionTitle>
        <TextSublabel>
          The same pivot, with each cell shaded by TEU against the busiest cell
          — the caller supplies the heat, the grid supplies the scale.
        </TextSublabel>
        <div class="table-grid-frame">
          <HeatPivotGrid
            rows={TERMINALS}
            columns={CATEGORIES}
            rowLabel={(r) => r}
            colLabel={(c) => c}
            cell={cellOf}
            renderCell={(c) => <>{Math.round(c.teu / 1000)}k</>}
            getCellHeat={(c) => c.teu / MAX_TEU}
          />
        </div>
      </ContentStack>

      <ContentStack>
        <SubsectionTitle>LinkPivotGrid</SubsectionTitle>
        <TextSublabel>
          The same pivot again, where every populated cell is a link into the
          detail behind it.
        </TextSublabel>
        <div class="table-grid-frame">
          <LinkPivotGrid
            rows={TERMINALS}
            columns={CATEGORIES}
            rowLabel={(r) => r}
            colLabel={(c) => c}
            cell={cellOf}
            renderCell={(c) => <>{c.calls}</>}
            cellHref={(row, col, c) =>
              c
                ? `#/table-grids?terminal=${encodeURIComponent(row)}&category=${col}`
                : undefined
            }
          />
        </div>
      </ContentStack>

      <ContentStack>
        <SubsectionTitle>ScrollList</SubsectionTitle>
        <TextSublabel>
          A list that scrolls inside its own box rather than growing the page —
          the busiest 40 bookings.
        </TextSublabel>
        <div class="table-grid-frame table-grid-frame--narrow">
          <ScrollList>
            <For
              each={[...BOOKINGS].sort((a, b) => b.teu - a.teu).slice(0, 40)}
            >
              {(b) => (
                <SingleLine
                  values={{
                    text: `${b.vessel} · ${b.terminal} · ${b.teu.toLocaleString()} TEU`,
                  }}
                  active={selected() === b.id}
                  onSelect={() => setSelected(b.id)}
                  maxWidth={420}
                />
              )}
            </For>
          </ScrollList>
        </div>
      </ContentStack>

      <ContentStack>
        <SubsectionTitle>GroupBracket</SubsectionTitle>
        <TextSublabel>
          The same bookings as a queue, where consecutive calls to one terminal
          are one visit. GroupBracket is a gutter cell, not a list — it only
          means anything stacked flush against its neighbours, so it is shown
          inside the rows it annotates. Each row passes where it sits in its run
          (leader / interior / tail / leader-tail, or none when the row belongs
          to no group) and the spines join up into one unbroken bracket. The
          count badge rides on the run leader.
        </TextSublabel>
        <div class="table-grid-frame table-grid-frame--narrow">
          <Column>
            <For each={BRACKET_ROWS}>
              {(row) => (
                <StretchRow class="group-bracket-row">
                  <GroupBracket
                    position={row.position}
                    color={row.color}
                    badge={row.badge}
                  />
                  <GrowColumn>
                    <TextBody>{row.booking.vessel}</TextBody>
                    <TextSublabel>
                      {`${row.booking.terminal} · ${row.booking.category} · ${row.booking.berthHours}h`}
                    </TextSublabel>
                  </GrowColumn>
                </StretchRow>
              )}
            </For>
          </Column>
        </div>
      </ContentStack>

      <ContentStack>
        <SubsectionTitle>SelectableTreemap</SubsectionTitle>
        <TextSublabel>
          TEU by terminal as area. Click a tile to select it —{" "}
          {selected() ? `selected ${selected()}` : "nothing selected yet"}.
        </TextSublabel>
        <div class="table-grid-frame">
          <SelectableTreemap<TreemapInner, (typeof TREEMAP)[number]>
            cells={TREEMAP}
            renderOuterHeader={(cell) => <TextBody>{cell.key}</TextBody>}
            renderInnerContent={(_cell, inner) => (
              <TextSublabel>{`${inner.category} · ${Math.round(inner.weight / 1000)}k`}</TextSublabel>
            )}
            isInnerSelected={(_cell, inner) => selected() === inner.key}
            onInnerClick={(_cell, inner) => setSelected(inner.key)}
          />
        </div>
      </ContentStack>

      <ContentStack>
        <SubsectionTitle>StaticSplitLayout</SubsectionTitle>
        <TextSublabel>
          A capped top list over pinned bottom content — no queue, no animation.
          The non-deprecated half of the old SplitQueueList.
        </TextSublabel>
        <div class="table-grid-frame table-grid-frame--narrow">
          <StaticSplitLayout
            items={BOOKINGS.slice(0, 8)}
            renderItem={(b: Booking) => (
              <TextBody>{`${b.vessel} · ${b.berthHours}h`}</TextBody>
            )}
            label="Awaiting berth"
            emptyLabel="All clear"
            capRows={4}
            bottomContent={
              <TextSublabel>4 of 8 shown — the rest scroll</TextSublabel>
            }
          />
        </div>
      </ContentStack>
    </div>
  );
};
