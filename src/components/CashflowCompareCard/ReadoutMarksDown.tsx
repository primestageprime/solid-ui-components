// ============================================
// ReadoutMarksDown — Primitive (Depth 1), internal to CashflowCompareCard.
// HTML and SVG overlay; composes no library components.
// Tags: shows:mark, shows:text, does:hover, data:list, role:slot
// Uses ReadoutMarks.css.
//
// The reading of `ReadoutMarks` on a chart whose time runs down (the layout
// law). It takes the same data, in the drawing's own units (x along time, y
// along the values), and draws it in screen axes: across = height - y, down =
// x. A day's span is a level line with its labels under it, a day with a name a
// level rule, and the hover card takes the half of the plot the day is not in.
// ============================================
import { trackedEffect, attrValue, ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { For, Show, children, createMemo } from "solid-js";
import { map, sortBy } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { Placed } from "./Placed";
import { PointCaptions } from "./PointCaptions";
import { type PlacedCaption, placeCaptions } from "./pointMarks";
import type { ReadoutMarksProps } from "./ReadoutMarks";
import type { ReadoutLabel, Span } from "./readout";
import { stackDown } from "./stackDown";
import "./ReadoutMarks.css";

/** A label's row, as `line-height` in ReadoutMarks.css has it, and a gap. */
const ROW = 18;
const CHIP_GAP = 2;
/** Past the date chip at the left: "2026-03-06" in it is about 82px. */
const AFTER_DAY_CHIP = 88;

export interface ReadoutMarksDownProps extends ReadoutMarksProps {
  /** The frame's width on screen: the drawing's height. */
  breadth: number;
}

export function ReadoutMarksDown(props: ReadoutMarksDownProps) {
  const across = (y: number) => props.breadth - y;
  const plot = createMemo(() => ({
    left: across(props.plot.bottom),
    right: across(props.plot.top),
    top: props.plot.left,
    bottom: props.plot.right,
    frameRight: props.breadth,
  }));
  const cardContent = children(() => props.card);
  const [cardHeight, setCardHeight] = createSignal(0);
  const watchCard = (el: HTMLDivElement) => {
    const measure = () => setCardHeight(el.offsetHeight);
    trackedEffect(measure);
    onCleanup(observeSize(el, measure, { box: "border-box" }));
  };
  const points = createMemo(() =>
    map((p) => ({ ...p, x: across(p.y), y: p.x }), props.points ?? []),
  );
  const [captionWidths, setCaptionWidths] = createSignal<readonly number[]>([]);
  const captions = createMemo((): readonly (PlacedCaption | null)[] =>
    placeCaptions(points(), captionWidths(), plot(), {
      taken: [],
      lines: () => [],
      uprights: [],
    }),
  );
  /** Each span's labels, in rows under its day line, none over another. */
  const labels = createMemo(() =>
    stackDown(
      sortBy((s: Span) => s.x, props.readout.spans),
      ROW,
      plot().top,
      plot().bottom,
    ),
  );
  /** The card sits in the half of the plot the hovered day is not in. */
  const cardTop = () =>
    (props.readout.day?.at ?? 0) > (plot().top + plot().bottom) / 2
      ? plot().top
      : Math.max(plot().top, plot().bottom - cardHeight());
  const text = (label: ReadoutLabel): JSX.Element => (
    <>
      {label.before}
      <b>{label.amount}</b>
      {label.after}
    </>
  );
  return (
    <div class="sui-readout">
      <svg class="sui-readout__marks" aria-hidden="true">
        <For each={props.marks}>
          {(mark) => (
            <line
              class="sui-readout__day-mark"
              x1={plot().left}
              x2={plot().right}
              y1={mark.x}
              y2={mark.x}
            />
          )}
        </For>
        <For each={props.readout.levels}>
          {(rule) => (
            <line
              class="sui-readout__rule sui-readout__rule--level"
              x1={across(rule.y)}
              x2={across(rule.y)}
              y1={plot().top}
              y2={rule.toX}
            />
          )}
        </For>
        <Show when={props.readout.amount}>
          {(amount) => (
            <line
              class="sui-readout__rule"
              x1={across(amount().rule.y)}
              x2={across(amount().rule.y)}
              y1={plot().top}
              y2={amount().rule.toX}
            />
          )}
        </Show>
        <Show when={props.readout.drop}>
          {(drop) => (
            <line
              class="sui-readout__rule sui-readout__rule--drop"
              x1={plot().left - CHIP_GAP}
              x2={across(drop().fromY)}
              y1={drop().x}
              y2={drop().x}
            />
          )}
        </Show>
        <For each={props.readout.spans}>
          {(span) => (
            <line
              class="sui-readout__span"
              x1={across(span.bottom)}
              x2={across(span.top)}
              y1={span.x}
              y2={span.x}
            />
          )}
        </For>
        <For each={props.readout.dots}>
          {(dot) => (
            <circle class="sui-readout__dot" cx={across(dot.y)} cy={dot.x} r={4} />
          )}
        </For>
      </svg>
      <For each={props.marks}>
        {(mark) => (
          <Placed class="sui-readout__day-name" x={plot().left + 4} y={mark.x}>
            {mark.label}
          </Placed>
        )}
      </For>
      <Show when={points().length > 0}>
        <PointCaptions
          points={points()}
          placed={captions()}
          onMeasure={setCaptionWidths}
          hovered={props.readout.day !== null}
        />
      </Show>
      <For each={labels()}>
        {(row) => (
          <Placed
            class="sui-readout__label"
            data-readout-label={attrValue(row.label.at)}
            // On a hovered day the date chip holds the left side.
            x={props.readout.day ? Math.max(plot().left + 4, AFTER_DAY_CHIP) : plot().left + 4}
            y={row.y}
          >
            {text(row.label)}
          </Placed>
        )}
      </For>
      <Show when={props.readout.amount}>
        {(amount) => (
          <Placed
            class="sui-readout__chip sui-readout__chip--day"
            x={Math.min(Math.max(across(amount().rule.y), 28), props.breadth - 28)}
            y={Math.max(0, plot().top - ROW)}
          >
            {amount().text}
          </Placed>
        )}
      </Show>
      <Show when={props.readout.day}>
        {(day) => (
          <Placed class="sui-readout__chip sui-readout__chip--amount" x={0} y={day().at}>
            {day().text}
          </Placed>
        )}
      </Show>
      <Show when={cardContent()}>
        <Placed
          ref={ownedRef(watchCard)}
          class="sui-cashflow-scrub-chart__hover-tooltip sui-readout__card--down"
          x={plot().right}
          y={cardTop()}
        >
          {cardContent()}
        </Placed>
      </Show>
    </div>
  );
}
