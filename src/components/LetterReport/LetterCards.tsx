// ============================================
// LetterFigureCard, LetterReadingCard, LetterLowPointCard — Atomic (Depth 1)
// Tags: shows:card, shows:chart, does:view, data:scalar, role:section
// Drawn by LetterReport.css; composes no public component. The cards of a LetterPage.
// Every word is the app's. A longer figure is smaller, and a longer line under it
// wraps once. The page gives way by the lines that its cards add (`--plus-…`).
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show, createMemo } from "solid-js";
import { Placed } from "../CashflowCompareCard/Placed";
import { cutTo } from "./cutTo";
import {
  CHART,
  type LetterChartPoint,
  balanceLine,
  endLabelAt,
  floorLabelAt,
  lowLabelAt,
} from "./geometry";
import { textWidth, wrapTo } from "./textWidth";
import "./LetterReport.css";

export interface LetterFigureCardProps {
  readonly label: string;
  /** A longer figure is smaller, so it stays in its card. */
  readonly value: string;
  readonly note: string;
  /** The same figure of another record, when it differs. */
  readonly compare?: string;
}

/** The words of a figure card, in px: its width between the paddings, and how
 *  far one line may go into the right one. */
const FIGURE_ROOM = 141;
const FIGURE_LINE = 148;

const wrappedIn = (words: string) =>
  wrapTo(words, FIGURE_ROOM, FIGURE_LINE, 12);

/** A soft line of a card, which wraps when `line` says so. */
const SoftLine: Component<{
  readonly line: { readonly text: string; readonly wraps: boolean };
}> = (props) => (
  <div
    class={["sui-letter__soft", { "sui-letter__wrap": props.line.wraps }]}
  >
    {props.line.text}
  </div>
);

/** The step of type of a figure, by its length. */
const figureStep = (value: string): string =>
  value.length <= 8
    ? ""
    : value.length <= 10
      ? "sui-letter__figure--long"
      : textWidth(value, 17, "figures") <= FIGURE_LINE
        ? "sui-letter__figure--longer"
        : "sui-letter__figure--longest";

export const LetterFigureCard: Component<LetterFigureCardProps> = (props) => {
  const note = createMemo(() => wrappedIn(props.note));
  const compare = createMemo(() =>
    props.compare === undefined ? undefined : wrappedIn(props.compare),
  );
  const added = () => (note().wraps ? 1 : 0) + (compare()?.wraps ? 1 : 0);
  return (
    <div
      class={["sui-letter__card", {
        "sui-letter__card--plus-1": added() === 1,
        "sui-letter__card--plus-2": added() === 2,
      }]}
      data-letter="card"
    >
      <div class="sui-letter__label" data-letter="card-label">
        {props.label}
      </div>
      <div
        class={`sui-letter__figure ${figureStep(props.value)}`.trimEnd()}
        data-letter="card-value"
      >
        {props.value}
      </div>
      <SoftLine line={note()} />
      <Show when={compare()}>{(line) => <SoftLine line={line()} />}</Show>
    </div>
  );
};

export type LetterTone = "good" | "warn" | "bad" | "none";

export interface LetterReadingCardProps {
  readonly label: string;
  readonly value: string;
  readonly tone: LetterTone;
  readonly note: string;
}

const READING_ROOM = 52;

/** A ringed tick for a good reading, a ringed bar for any other. */
const ReadingMark: Component<{ readonly tone: LetterTone }> = (props) => (
  <svg
    class={`sui-letter__mark sui-letter__mark--${props.tone}`}
    viewBox="0 0 24 24"
    width="22"
    height="22"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" fill="none" stroke-width="2" />
    <path
      d={
        props.tone === "good"
          ? "M7.5 12.5 L10.5 15.5 L16.5 9"
          : "M12 6.5 L12 13.5 M12 17 L12 17.2"
      }
      fill="none"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin={props.tone === "good" ? "round" : "miter"}
    />
  </svg>
);

/** A reading in a word or two, with a mark that says if it is a good one. */
export const LetterReadingCard: Component<LetterReadingCardProps> = (props) => (
  <div class="sui-letter__card" data-letter="card">
    <div class="sui-letter__label" data-letter="card-label">
      {props.label}
    </div>
    <div class="sui-letter__reading">
      <ReadingMark tone={props.tone} />
      <div class="sui-letter__figure" data-letter="card-value">
        {props.value}
      </div>
    </div>
    <div class="sui-letter__soft">{cutTo(props.note, READING_ROOM)}</div>
  </div>
);

export interface LetterLowPointCardProps {
  /** The lowest value, its day, and what it means. */
  readonly value: string;
  readonly day: string;
  readonly note: string;
  readonly compare?: string;
  /** The line, one point a day. */
  readonly points: readonly LetterChartPoint[];
  readonly floor: number;
  /** The date of the lowest point. */
  readonly lowDate: string;
  /** What the drawing shows, for a reader who does not see it. */
  readonly chartLabel: string;
  readonly lowLabel: string;
  readonly endLabel: string;
  readonly floorLabel: string;
  /** Under the line: its first day, what it is, and its last day. */
  readonly axis: readonly [string, string, string];
}

/** The width of the words beside the line, and how far one line may go into the
 *  gap between them. */
const LOW_ROOM = 250;
const LOW_LINE = 256;

/** The lowest point of a line, in words beside the line itself. */
export const LetterLowPointCard: Component<LetterLowPointCardProps> = (
  props,
) => {
  const line = createMemo(() =>
    balanceLine(props.points, props.floor, props.lowDate, [
      props.endLabel,
      props.floorLabel,
    ]),
  );
  const note = createMemo(() => wrapTo(props.note, LOW_ROOM, LOW_LINE, 12));
  return (
    <div
      class={["sui-letter__card sui-letter__low", { "sui-letter__low--plus-1": note().wraps }]}
      data-letter="low-point"
    >
      <div class="sui-letter__low-words">
        <div class="sui-letter__low-value">{props.value}</div>
        <div class="sui-letter__strong">{props.day}</div>
        <SoftLine line={note()} />
        <Show when={props.compare}>
          {(words) => <div class="sui-letter__soft">{words()}</div>}
        </Show>
      </div>
      <div>
        <div class="sui-letter__chart" data-letter="chart">
          <svg
            viewBox={`0 0 ${CHART.width} ${CHART.height}`}
            width={CHART.width}
            height={CHART.height}
            role="img"
            aria-label={attrValue(props.chartLabel)}
          >
            <line
              class="sui-letter__floor"
              x1="4"
              y1={line().floorY}
              x2={line().plotRight}
              y2={line().floorY}
              stroke-width="1"
            />
            <path
              class="sui-letter__line"
              d={line().d}
              fill="none"
              stroke-width="2"
              stroke-linejoin="round"
              stroke-linecap="round"
            />
            <circle
              class="sui-letter__dot sui-letter__dot--low"
              cx={line().low.x}
              cy={line().low.y}
              r="5"
              stroke-width="2"
            />
            <circle
              class="sui-letter__dot"
              cx={line().last.x}
              cy={line().last.y}
              r="4"
              stroke-width="2"
            />
          </svg>
          <Placed
            class="sui-letter__at sui-letter__strong"
            {...lowLabelAt(line(), props.lowLabel)}
          >
            {props.lowLabel}
          </Placed>
          <Placed
            class="sui-letter__at"
            {...endLabelAt(line())}
          >
            {props.endLabel}
          </Placed>
          <Placed
            class="sui-letter__at sui-letter__soft"
            {...floorLabelAt(line())}
          >
            {props.floorLabel}
          </Placed>
        </div>
        <Placed class="sui-letter__axis" x={0} y={0} width={line().plotRight}>
          <span>{props.axis[0]}</span>
          <span>{props.axis[1]}</span>
          <span>{props.axis[2]}</span>
        </Placed>
      </div>
    </div>
  );
};
