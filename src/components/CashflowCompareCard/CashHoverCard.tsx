// ============================================
// CashHoverCard — Composite (Depth 2), internal to CashflowCompareCard.
// Tags: shows:tooltip, shows:money, does:hover, data:list, role:overlay
// Owns zero CSS files and zero inline style={}.
//
// What the hover card says about the selected lines on one day:
//
//   2026-06-14
//   ── Busy summer      $148,204
//        range $121,000 – $171,500
//   ╌╌ Baseline         $131,900
//   and 4 more
//
// The chart owns the card's surface and its place. The card never runs past the
// chart's bottom: it measures its own parts and leaves out the rows that do not
// fit (`fitRows.ts`). It has one width on a chart: an unseen copy of the widest
// row holds it (`widestRow.ts`).
// ============================================
import {
  type Component,
  For,
  Show,
  createMemo,
  createSignal,
  onMount,
} from "solid-js";
import { fmtBalanceDollars } from "../CashflowScrubChart/helpers";
import {
  Column,
  EndClusterRow,
  SpreadRow,
  TightStack,
  WidthKeeperBox,
} from "../Layout";
import { Legend } from "../Legend";
import { CompactMonoValue, NoWrapFigureSublabel } from "../Text";
import { type CardSizes, fitRows } from "./fitRows";
import type { HoverRow } from "./hoverRows";
import { type WidestRow, rangeText } from "./widestRow";

/** The room the card has, and the pointer beside it. All y values are px from
 *  the chart's top. */
export interface CardRoom {
  /** The tallest the card can be, its border and padding included, before it
   *  runs past the chart's bottom. */
  readonly heightPx: number;
  /** The pointer's y. */
  readonly pointerY: () => number | null;
  /** The y at which the chart draws a balance. */
  readonly yOf: (cents: number) => number;
}

export interface CashHoverCardProps {
  /** The hovered day, "2026-06-14". */
  day: string;
  /** A row for each selected line. */
  rows: readonly HoverRow[];
  room: CardRoom;
  widest: WidestRow;
}

const NameAndAmount: Component<{
  name: string;
  amount: string;
  stroke?: HoverRow["stroke"];
}> = (props) => (
  <SpreadRow>
    <Legend
      items={[
        {
          label: props.name,
          color: props.stroke?.stroke ?? "transparent",
          line: { dash: props.stroke?.["stroke-dasharray"] },
        },
      ]}
    />
    <CompactMonoValue>{props.amount}</CompactMonoValue>
  </SpreadRow>
);

const RangeLine: Component<{ text: string }> = (props) => (
  <EndClusterRow>
    <NoWrapFigureSublabel>{props.text}</NoWrapFigureSublabel>
  </EndClusterRow>
);

/** Read before the card is measured, and where nothing has a size (jsdom). */
const TYPICAL: CardSizes = { framePx: 18, textPx: 16, rowPx: 20, gapPx: 4 };

/** The heights of the card's parts as the browser drew them. */
const measured = (body: HTMLElement): CardSizes => {
  const heightOf = (el: Element | null | undefined) =>
    el?.getBoundingClientRect().height ?? 0;
  const day = body.querySelector("[data-hover-day]");
  const row = body.querySelector("[data-hover-row]");
  const [textPx, rowPx] = [heightOf(day), heightOf(row?.firstElementChild)];
  if (!day || !row || textPx === 0 || rowPx === 0) return TYPICAL;
  return {
    framePx: heightOf(body.parentElement) - heightOf(body),
    textPx,
    rowPx,
    gapPx: row.getBoundingClientRect().top - day.getBoundingClientRect().bottom,
  };
};

export const CashHoverCard: Component<CashHoverCardProps> = (props) => {
  let body: HTMLDivElement | undefined;
  const [sizes, setSizes] = createSignal(TYPICAL);
  // Before the first paint, so the card never shows a row that does not fit.
  onMount(() => body && setSizes(measured(body)));
  const fitted = createMemo(() => {
    const y = props.room.pointerY();
    const distanceOf = (row: HoverRow) =>
      y === null ? 0 : Math.abs(props.room.yOf(row.balanceCents) - y);
    return fitRows(props.rows, distanceOf, props.room.heightPx, sizes());
  });
  return (
    <Column ref={body}>
      <TightStack>
        <Column data-hover-day>
          <NoWrapFigureSublabel>{props.day}</NoWrapFigureSublabel>
        </Column>
        <For each={fitted().rows}>
          {(row) => (
            <Column data-hover-row={row.id}>
              <NameAndAmount
                name={row.name}
                amount={fmtBalanceDollars(row.balanceCents)}
                stroke={row.stroke}
              />
              <Show when={row.rangeCents}>
                {(range) => (
                  <RangeLine
                    text={rangeText(
                      fmtBalanceDollars(range().low),
                      fmtBalanceDollars(range().high),
                    )}
                  />
                )}
              </Show>
            </Column>
          )}
        </For>
        <Show when={fitted().more > 0}>
          <NoWrapFigureSublabel>{`and ${fitted().more} more`}</NoWrapFigureSublabel>
        </Show>
      </TightStack>
      <WidthKeeperBox aria-hidden="true">
        <For each={props.widest.names}>
          {(name) => <NameAndAmount name={name} amount={props.widest.amount} />}
        </For>
        <Show when={props.widest.range}>
          {(text) => <RangeLine text={text()} />}
        </Show>
      </WidthKeeperBox>
    </Column>
  );
};
