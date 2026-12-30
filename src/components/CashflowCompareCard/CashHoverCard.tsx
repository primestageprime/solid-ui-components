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
//   ╌╌ Quiet winter     $131,900
//   and 4 more
//   ── Baseline         $126,300
//      Truck repair     −$12,500
//
// The chart owns the card's surface and its place. The card never runs past the
// chart's bottom: it measures its own parts and leaves out the rows that do not
// fit (`fitRows.ts`). It has one width on a chart: an unseen copy of the widest
// row holds it (`widestRow.ts`).
// ============================================
import { type Component, For, Show, createMemo } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { onMount } from "../../internal/solid-compat";
import { Column, TightStack, WidthKeeperBox } from "../Layout";
import { NoWrapFigureSublabel } from "../Text";
import { CashRow, NameAndAmount, RangeLine } from "./CashRow";
import { type CardSizes, fitRows } from "./fitRows";
import type { RowText } from "./dayRows";
import type { HoverRow } from "./hoverRows";
import type { WidestRow } from "./widestRow";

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
  /** The baseline's row, under the others. It always shows. */
  baseline?: HoverRow | null;
  /** The day's own rows, under the lines. They always show. */
  extra?: readonly RowText[];
  room: CardRoom;
  widest: WidestRow;
}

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
    const { rowPx, gapPx } = sizes();
    const kept = (props.extra?.length ?? 0) + (props.baseline ? 1 : 0);
    const forKept = kept * (rowPx + gapPx);
    return fitRows(
      props.rows,
      distanceOf,
      props.room.heightPx - forKept,
      sizes(),
    );
  });
  return (
    <Column ref={body}>
      <TightStack>
        <Column data-hover-day>
          <NoWrapFigureSublabel>{props.day}</NoWrapFigureSublabel>
        </Column>
        <For each={fitted().rows}>{(row) => <CashRow row={row} />}</For>
        <Show when={fitted().more > 0}>
          <NoWrapFigureSublabel>{`and ${fitted().more} more`}</NoWrapFigureSublabel>
        </Show>
        <Show when={props.baseline}>{(row) => <CashRow row={row()} />}</Show>
        <For each={props.extra}>
          {(row) => (
            <Column data-hover-extra="">
              <NameAndAmount name={row.label} amount={row.amount} />
            </Column>
          )}
        </For>
      </TightStack>
      <WidthKeeperBox aria-hidden="true">
        <For each={props.widest.names}>
          {(name) => <NameAndAmount name={name} amount={props.widest.amount} />}
        </For>
        <For each={props.widest.extra}>
          {(row) => <NameAndAmount name={row.label} amount={row.amount} />}
        </For>
        <Show when={props.widest.range}>
          {(text) => <RangeLine text={text()} />}
        </Show>
      </WidthKeeperBox>
    </Column>
  );
};
