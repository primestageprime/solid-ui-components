// ============================================
// MonthBadgeTable — Composite (Depth 3)
// Tags: shows:table, shows:badge, shows:tooltip, does:view, does:hover, data:series, role:panel
// Owns zero CSS files and zero inline style={}.
//
// ONE WORD PER ROW PER MONTH: a row for each role, type or figure, a column
// for each month, and a small badge in each cell whose tooltip says the rest.
// A cell without a badge shows "—".
//
//   MonthBadgeTable  the table, names in the body font
//   MonthBadgeCards  the same rows for a narrow column: a ControlCard per row
//                    with its months in small cells, three across, so nothing
//                    scrolls sideways
//
// HintedTitle is the title over such a table, and HintedBadges a run of
// result badges with one tooltip.
// ============================================
import { For, type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { map } from "../../fn";
import { SmStatusBadge, type StatusBadgeVariant } from "../Badge";
import { ControlCard, type SeriesMarkValue } from "../ControlCard";
import {
  NarrowStack,
  TightStack,
  WrappedClusterRow,
  createBox,
  createGrid,
} from "../Layout";
import { StripedLabelTable, type TableColumn } from "../Table";
import { TextSublabel, TextTitle } from "../Text";
import { Tooltip } from "../Tooltip";

export interface ResultBadge {
  readonly label: string;
  readonly tone: StatusBadgeVariant;
}

export interface MonthBadge extends ResultBadge {
  readonly tip: string;
}

export interface MonthBadgeRow {
  readonly id: string;
  readonly name: string;
  /** What the pointer reveals on the name. */
  readonly hint?: string;
  /** The colour a chart draws the row in, for the cards' mark: null when it
   *  draws none. Omitted, the card has no mark. */
  readonly seriesColor?: string | null;
  /** One for each month, in the months' order; null for none. */
  readonly badges: readonly (MonthBadge | null)[];
}

export interface MonthBadgeTableProps {
  /** The head of the name column. */
  readonly nameHeader: string;
  readonly months: readonly { readonly id: string; readonly label: string }[];
  readonly rows: readonly MonthBadgeRow[];
}

const Hinted: Component<{
  readonly hint: string | undefined;
  readonly children: JSX.Element;
}> = (props) => (
  <Show when={props.hint} fallback={props.children}>
    {(hint) => (
      <Tooltip content={hint()} triggerAs="span">
        {props.children}
      </Tooltip>
    )}
  </Show>
);

const BadgeCell: Component<{ readonly badge: MonthBadge | null | undefined }> =
  (props) => (
    <Show when={props.badge} fallback="—">
      {(badge) => (
        <Hinted hint={badge().tip}>
          <SmStatusBadge variant={badge().tone} label={badge().label} />
        </Hinted>
      )}
    </Show>
  );

export const MonthBadgeTable: Component<MonthBadgeTableProps> = (props) => {
  const columns = (): TableColumn<MonthBadgeRow>[] => [
    {
      id: "name",
      header: props.nameHeader,
      accessor: (row) => <Hinted hint={row.hint}>{row.name}</Hinted>,
    },
    ...map(
      (month, place): TableColumn<MonthBadgeRow> => ({
        id: month.id,
        header: month.label,
        accessor: (row) => <BadgeCell badge={row.badges[place]} />,
      }),
      props.months,
    ),
  ];
  return <StripedLabelTable data={[...props.rows]} columns={columns()} />;
};

/** Three months across. The space between months is wider than in one. */
const MonthGrid = createGrid({
  columns: "repeat(3, minmax(0, 1fr))",
  gap: "sm",
});

/** Holds a badge at its own width in the column. */
const MonthCell = createBox({});

const markOf = (row: MonthBadgeRow): SeriesMarkValue | undefined =>
  row.seriesColor === undefined ? undefined : { color: row.seriesColor };

export const MonthBadgeCards: Component<
  Omit<MonthBadgeTableProps, "nameHeader">
> = (props) => (
  <NarrowStack>
    <For keyed={false} each={props.rows}>
      {(row) => (
        <ControlCard
          id={row().name}
          name={row().name}
          nameHint={row().hint}
          mark={markOf(row())}
        >
          <MonthGrid>
            <For each={props.months}>
              {(month, place) => (
                <TightStack>
                  <TextSublabel>{month.label}</TextSublabel>
                  <MonthCell>
                    <BadgeCell badge={row().badges[place()]} />
                  </MonthCell>
                </TightStack>
              )}
            </For>
          </MonthGrid>
        </ControlCard>
      )}
    </For>
  </NarrowStack>
);

/** A title whose tooltip explains it. */
export const HintedTitle: Component<{
  readonly title: string;
  readonly hint: string;
}> = (props) => (
  <Hinted hint={props.hint}>
    <TextTitle>{props.title}</TextTitle>
  </Hinted>
);

/** A run of result badges with one tooltip. It wraps in a narrow column. */
export const HintedBadges: Component<{
  readonly badges: readonly ResultBadge[];
  readonly hint: string;
}> = (props) => (
  <Hinted hint={props.hint}>
    <WrappedClusterRow>
      <For keyed={false} each={props.badges}>
        {(badge) => (
          <SmStatusBadge variant={badge().tone} label={badge().label} />
        )}
      </For>
    </WrappedClusterRow>
  </Hinted>
);
