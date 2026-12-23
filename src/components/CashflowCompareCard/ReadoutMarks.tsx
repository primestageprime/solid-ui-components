// ============================================
// ReadoutMarks — Primitive (Depth 1), internal to CashflowCompareCard. HTML and
// SVG overlay; composes no library components.
// Tags: shows:mark, shows:text, does:hover, data:list, role:slot
// Owns ReadoutMarks.css.
//
// Draws a reading (`readout.ts`) over the chart: the vertical lines, the dots,
// the dotted levels, the labels and the axis chips. It measures its labels and
// the hover card, and `placeReadout.ts` places them, so none covers another.
// ============================================
import {
  type Component,
  type JSX,
  For,
  Show,
  children,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  splitProps,
} from "solid-js";
import { flatMap, map } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { type PlotBox, placeCard, placeLabels } from "./placeReadout";
import { crispMiddle } from "./crispLine";
import type { Readout, ReadoutLabel, Span } from "./readout";
import "./ReadoutMarks.css";

export interface ReadoutMarksProps {
  readout: Readout;
  plot: PlotBox;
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
const crispRule = (y: number): number =>
  crispMiddle(y, RULE_WIDTH, window.devicePixelRatio);

/** A box at a point that the data gives. `ReadoutMarks.css` says which point of
 *  the box is there. */
const Placed: Component<
  Omit<JSX.HTMLAttributes<HTMLDivElement>, "style"> & {
    x: number;
    y: number;
  }
> = (props) => {
  const [at, rest] = splitProps(props, ["x", "y"]);
  return <div {...rest} style={{ left: `${at.x}px`, top: `${at.y}px` }} />;
};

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
  createEffect(() => {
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
    createEffect(measure);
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
  const placed = createMemo(() => {
    const hovered = props.readout.day !== null;
    // On a hovered day the labels keep clear of the card. With no card they go
    // to the wider side.
    const middle = (props.plot.left + props.plot.right) / 2;
    const sided = map((span: Span): Span => {
      if (!hovered) return span;
      if (cardSize().width > 0) return { ...span, side: card().side };
      return { ...span, side: span.x > middle ? "left" : "right" };
    }, props.readout.spans);
    return placeLabels(
      sided,
      widthsBySpan(),
      props.plot,
      cardSize().width > 0
        ? { ...cardSize(), left: card().left, top: props.plot.top }
        : null,
    );
  });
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
      <div ref={labelsEl}>
        <For each={labels()}>
          {(label, i) => (
            <Placed
              class="sui-readout__label"
              data-readout-label={label.at}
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
            ref={(el) =>
              createEffect(() => {
                amount();
                setAmountWidth(el.offsetWidth);
              })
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
            ref={(el) => createEffect(() => setChipWidth(el.offsetWidth))}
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
          ref={watchCard}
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
