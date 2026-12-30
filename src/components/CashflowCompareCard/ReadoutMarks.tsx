// ============================================
// ReadoutMarks — Primitive (Depth 1), internal to CashflowCompareCard. HTML and
// SVG overlay; composes no library components.
// Tags: shows:mark, shows:text, does:hover, data:list, role:slot
// Owns ReadoutMarks.css.
//
// Draws a reading (`readout.ts`) over the chart: the vertical lines, the dots,
// the dotted levels, the labels and the axis chips. Under them it draws the days
// that have a name (`dayMarks.ts`) and the days that have a caption
// (`pointMarks.ts`). It measures its labels and
// the hover card, and `placeReadout.ts` places them, so none covers another.
// ============================================
import { trackedEffect, attrValue } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { For, Show, children, createMemo } from "solid-js";
import { flatMap, map } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { MARK_GAP, type PlacedMark, boxesMeet } from "./dayMarks";
import type { LinesUnder } from "./linesUnder";
import {
  type DrawnPoint,
  type PlacedCaption,
  captionBoxes,
  placeCaptions,
} from "./pointMarks";
import {
  type Box,
  type PlacedLabel,
  type PlotBox,
  placeCard,
  placeLabels,
} from "./placeReadout";
import { Placed } from "./Placed";
import { PointCaptions } from "./PointCaptions";
import { crispMiddle } from "./crispLine";
import type { Readout, ReadoutLabel, Span } from "./readout";
import "./ReadoutMarks.css";

export interface ReadoutMarksProps {
  readout: Readout;
  plot: PlotBox;
  /** The days that have a name, such as today. */
  marks?: readonly PlacedMark[];
  /** The days of a line that have a caption, the most important first. */
  points?: readonly DrawnPoint[];
  /** The lines of the chart, which the labels keep off. */
  lines?: LinesUnder;
  /** The hover card, or undefined for none. */
  card?: JSX.Element;
}

/** From the plot's bottom to the day chip, and from the y-axis to the amount. */
const CHIP_GAP = 2;
/** The stroke widths in ReadoutMarks.css, in px. */
const SPAN_WIDTH = 1.5;
const RULE_WIDTH = 1;

const crispSpan = (x: number): number =>
  crispMiddle(x, SPAN_WIDTH, window.devicePixelRatio);
/** The line down to the day chip starts at the same edge as the span above. */
const crispDrop = (x: number): number =>
  crispSpan(x) - (SPAN_WIDTH - RULE_WIDTH) / 2;
/** An upright line, as a box that a caption keeps off. */
const upright = (x: number, top: number, bottom: number): Box => ({
  left: x - 1,
  top,
  width: 2,
  height: bottom - top,
});
const NO_LINES: LinesUnder = () => [];
const crispRule = (at: number): number =>
  crispMiddle(at, RULE_WIDTH, window.devicePixelRatio);

interface Placing {
  readonly hovered: boolean;
  readonly labels: readonly PlacedLabel[];
}

export function ReadoutMarks(props: ReadoutMarksProps) {
  let labelsEl: HTMLDivElement | undefined;
  const [labelWidths, setLabelWidths] = createSignal<readonly number[]>([]);
  const [cardSize, setCardSize] = createSignal({ width: 0, height: 0 });
  // Built once: each read of the prop would build the card again.
  const cardContent = children(() => props.card);
  const labels = createMemo(() =>
    flatMap((span: Span) => span.labels, props.readout.spans),
  );
  // After the labels' text is in the page, and before the browser paints it.
  trackedEffect(() => {
    labels();
    setLabelWidths(
      map(
        (el: Element) => (el instanceof HTMLElement ? el.offsetWidth : 0),
        [...(labelsEl?.children ?? [])],
      ),
    );
  });
  const watchCard = (el: HTMLDivElement) => {
    const measure = () =>
      setCardSize({ width: el.offsetWidth, height: el.offsetHeight });
    trackedEffect(measure);
    onCleanup(observeSize(el, measure, { box: "border-box" }));
    onCleanup(() => setCardSize({ width: 0, height: 0 }));
  };

  /** The widths, one array for each line. */
  const widthsBySpan = createMemo(() => {
    const all = labelWidths();
    let from = 0;
    return map((span: Span) => {
      const start = from;
      from += span.labels.length;
      return all.slice(start, from);
    }, props.readout.spans);
  });
  const card = createMemo(() => {
    const [span] = props.readout.spans;
    const x = props.readout.day?.at ?? 0;
    return placeCard(
      x,
      cardSize().width,
      span ? Math.max(0, ...(widthsBySpan()[0] ?? [])) : 0,
      props.plot,
    );
  });
  const cardBox = createMemo((): Box | null =>
    cardSize().width > 0
      ? { ...cardSize(), left: card().left, top: props.plot.top }
      : null,
  );
  // The captions choose their places before the reading's label, which can go
  // higher or lower. They are placed for the chart at rest, and stay there while
  // they are faded.
  const [captionWidths, setCaptionWidths] = createSignal<readonly number[]>([]);
  const captions = createMemo(
    (last: readonly (PlacedCaption | null)[] | undefined) =>
      props.readout.day !== null && last
        ? last
        : placeCaptions(props.points ?? [], captionWidths(), props.plot, {
            taken: [
              ...map((mark: PlacedMark) => mark.box, props.marks ?? []),
              ...map(
                ({ x, top, bottom }: Span) => upright(x, top, bottom),
                props.readout.spans,
              ),
            ],
            lines: props.lines ?? NO_LINES,
            uprights: map(({ x }: PlacedMark) => x, props.marks ?? []),
          }),
  );
  const placing = createMemo((last: Placing | undefined): Placing => {
    const hovered = props.readout.day !== null;
    // On a hovered day the labels keep clear of the card. With no card they go
    // to the wider side.
    const middle = (props.plot.left + props.plot.right) / 2;
    const sided = map((span: Span): Span => {
      if (!hovered) return span;
      if (cardSize().width > 0) return { ...span, side: card().side };
      return { ...span, side: span.x > middle ? "left" : "right" };
    }, props.readout.spans);
    const labels = placeLabels(sided, widthsBySpan(), props.plot, {
      card: cardBox(),
      taken: [
        ...map((mark: PlacedMark) => mark.box, props.marks ?? []),
        // On a hovered day the captions are away.
        ...(hovered ? [] : captionBoxes(props.points ?? [], captions())),
      ],
      lines: props.lines,
      // The reading at rest is the same whatever was hovered before it.
      before: hovered && last?.hovered ? last.labels : [],
    });
    return { hovered, labels };
  });
  const placed = () => placing().labels;
  /** Whether the hover card is over a day's name. The name then fades, so that no
   *  part of it stands out past the card. */
  const isCovered = (mark: PlacedMark): boolean => {
    const box = cardBox();
    return box !== null && boxesMeet(mark.box, box);
  };
  /** The day chip's middle, held inside the chart. */
  const [chipWidth, setChipWidth] = createSignal(0);
  const chipX = (at: number) =>
    Math.min(
      Math.max(at, chipWidth() / 2),
      props.plot.frameRight - chipWidth() / 2,
    );
  /** The amount chip's left edge: against the y-axis, inside the chart. */
  const [amountWidth, setAmountWidth] = createSignal(0);
  const amountX = () => Math.max(props.plot.left - CHIP_GAP - amountWidth(), 0);
  const text = (label: ReadoutLabel) => (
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
              x1={crispRule(mark.x)}
              x2={crispRule(mark.x)}
              y1={props.plot.top}
              y2={props.plot.bottom}
            />
          )}
        </For>
        <For each={props.readout.levels}>
          {(rule) => (
            <line
              class="sui-readout__rule sui-readout__rule--level"
              x1={props.plot.left}
              x2={rule.toX}
              y1={crispRule(rule.y)}
              y2={crispRule(rule.y)}
            />
          )}
        </For>
        <Show when={props.readout.amount}>
          {(amount) => (
            <line
              class="sui-readout__rule"
              x1={props.plot.left}
              x2={amount().rule.toX}
              y1={crispRule(amount().rule.y)}
              y2={crispRule(amount().rule.y)}
            />
          )}
        </Show>
        <Show when={props.readout.drop}>
          {(drop) => (
            <line
              class="sui-readout__rule sui-readout__rule--drop"
              x1={crispDrop(drop().x)}
              x2={crispDrop(drop().x)}
              y1={drop().fromY}
              y2={props.plot.bottom + CHIP_GAP}
            />
          )}
        </Show>
        <For each={props.readout.spans}>
          {(span) => (
            <line
              class="sui-readout__span"
              x1={crispSpan(span.x)}
              x2={crispSpan(span.x)}
              y1={span.top}
              y2={span.bottom}
            />
          )}
        </For>
        <For each={props.readout.dots}>
          {(dot) => (
            <circle class="sui-readout__dot" cx={dot.x} cy={dot.y} r={4} />
          )}
        </For>
      </svg>
      <For each={props.marks}>
        {(mark) => (
          <Placed
            class={["sui-readout__day-name", { "sui-readout__day-name--covered": isCovered(mark) }]}
            data-side={attrValue(mark.side)}
            x={mark.side === "right" ? mark.box.left : mark.x - MARK_GAP}
            y={mark.box.top}
          >
            {mark.label}
          </Placed>
        )}
      </For>
      <Show when={(props.points ?? []).length > 0}>
        <PointCaptions
          points={props.points ?? []}
          placed={captions()}
          onMeasure={setCaptionWidths}
          hovered={props.readout.day !== null}
        />
      </Show>
      <div ref={labelsEl}>
        <For each={labels()}>
          {(label, i) => (
            <Placed
              class="sui-readout__label"
              data-readout-label={attrValue(label.at)}
              x={placed()[i()]?.left ?? 0}
              y={placed()[i()]?.y ?? 0}
            >
              {text(label)}
            </Placed>
          )}
        </For>
      </div>
      <Show when={props.readout.amount}>
        {(amount) => (
          <Placed
            ref={ownedRef((el) =>
              trackedEffect(() => {
                amount();
                setAmountWidth(el.offsetWidth);
              }))
            }
            class="sui-readout__chip sui-readout__chip--amount"
            x={amountX()}
            y={amount().at}
          >
            {amount().text}
          </Placed>
        )}
      </Show>
      <Show when={props.readout.day}>
        {(day) => (
          <Placed
            ref={ownedRef((el) => trackedEffect(() => setChipWidth(el.offsetWidth)))}
            class="sui-readout__chip sui-readout__chip--day"
            x={chipX(day().at)}
            y={props.plot.bottom + CHIP_GAP}
          >
            {day().text}
          </Placed>
        )}
      </Show>
      <Show when={cardContent()}>
        <Placed
          ref={ownedRef(watchCard)}
          class="sui-cashflow-scrub-chart__hover-tooltip"
          x={card().left}
          y={props.plot.top}
        >
          {cardContent()}
        </Placed>
      </Show>
    </div>
  );
}
