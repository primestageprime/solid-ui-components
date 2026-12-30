// ============================================
// LetterMixPair — Atomic (Depth 1)
// Tags: shows:chart, shows:legend, does:view, data:multi-series, role:section
// Drawn by LetterReport.css. Two mixes side by side on a LetterPage: what comes
// in and what goes out. Each is a ring with its total in the middle, and a
// legend that names every slice, so the rings read without color.
//
// Two mixes with more than 8 legend lines get a smaller ring and tighter lines,
// both of them, so the page still holds them.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show, createMemo } from "solid-js";
import { filter, find, map } from "../../fn";
import { LetterPairRow, LetterSection } from "./LetterPages";
import { RING, ringArcs, ringRoom } from "./geometry";
import { cutToWidth, textWidth } from "./textWidth";

export interface LetterMixSlice {
  readonly label: string;
  /** How much of the ring it takes, beside the other slices. */
  readonly value: number;
  readonly amount: string;
  readonly share: string;
  /** A second line under the name. */
  readonly detail?: string;
  /** The slice that holds the rest: always gray. */
  readonly rest?: boolean;
}

export interface LetterMix {
  readonly title: string;
  readonly aside?: string;
  readonly total: string;
  /** What the total is, under it. */
  readonly unit: string;
  readonly slices: readonly LetterMixSlice[];
  readonly note: string;
  /** What the ring shows, for a reader who does not see it. */
  readonly ringLabel: string;
}

export interface LetterMixPairProps {
  readonly income: LetterMix;
  readonly expense: LetterMix;
}

type Side = keyof LetterMixPairProps;

/** Each side has 9 colors, in slice order. */
const COLORS = 9;
const inkOf = (side: Side, slice: LetterMixSlice, at: number): string =>
  slice.rest ? "rest" : `${side}-${(at % COLORS) + 1}`;

/** How wide a ring is drawn, in px. */
const ringOf = (tight: boolean): number => (tight ? 108 : 128);

const LINES_AT_EASE = 8;
const linesOf = (mix: LetterMix): number =>
  mix.slices.length +
  filter((s: LetterMixSlice) => s.detail !== undefined, mix.slices).length;

/** The legend's room for a name and its amount together, in px. */
const LEGEND_ROOM = 240;

/** The room that the widest amount of a mix leaves for a name. */
const nameRoomOf = (mix: LetterMix): number =>
  LEGEND_ROOM -
  Math.max(
    0,
    ...map((s: LetterMixSlice) => textWidth(s.amount, 12), mix.slices),
  );

/** Smaller steps of type for a total that is wider than the ring's hole. */
const TOTAL_STEPS = [12, 11, 10, 9, 8] as const;
const totalStep = (total: string, tight: boolean): string => {
  const fits = (size: number) =>
    textWidth(total, size, "figures") <= ringRoom(ringOf(tight), size);
  return fits(tight ? 14 : 15)
    ? ""
    : `sui-letter__ring-total--${find(fits, TOTAL_STEPS) ?? 8}`;
};

const LegendLine: Component<{
  readonly slice: LetterMixSlice;
  readonly ink: string;
  readonly room: number;
}> = (props) => (
  <>
    <div class="sui-letter__swatch" data-ink={attrValue(props.ink)} />
    <div>{cutToWidth(props.slice.label, props.room, 12)}</div>
    <div class="sui-letter__number">{props.slice.amount}</div>
    <div class="sui-letter__number sui-letter__soft">{props.slice.share}</div>
    <Show when={props.slice.detail}>
      {(words) => (
        <>
          <div />
          <div class="sui-letter__detail">{words()}</div>
        </>
      )}
    </Show>
  </>
);

const MixCard: Component<{
  readonly side: Side;
  readonly mix: LetterMix;
  readonly tight: boolean;
}> = (props) => {
  const arcs = createMemo(() =>
    ringArcs(map((s: LetterMixSlice) => s.value, props.mix.slices)),
  );
  const ring = () => ringOf(props.tight);
  const nameRoom = createMemo(() => nameRoomOf(props.mix));
  const ink = (at: number) => {
    const slice = props.mix.slices[at];
    return slice === undefined ? "rest" : inkOf(props.side, slice, at);
  };
  return (
    <LetterSection title={props.mix.title} aside={props.mix.aside}>
      <div
        class={["sui-letter__card sui-letter__mix", { "sui-letter__mix--tight": props.tight }]}
        data-letter={`mix-${props.side}`}
      >
        <div class="sui-letter__ring">
          <svg
            viewBox={`0 0 ${RING.size} ${RING.size}`}
            width={ring()}
            height={ring()}
            role="img"
            aria-label={attrValue(props.mix.ringLabel)}
          >
            <For each={arcs()}>
              {(arc) => (
                <path
                  class="sui-letter__arc"
                  data-ink={attrValue(ink(arc.slice))}
                  d={arc.d}
                  fill="none"
                  stroke-width={RING.width}
                  stroke-linecap="butt"
                />
              )}
            </For>
          </svg>
          <div class="sui-letter__ring-words">
            <div
              class={`sui-letter__ring-total ${totalStep(props.mix.total, props.tight)}`.trimEnd()}
              data-letter="ring-total"
            >
              {props.mix.total}
            </div>
            <div class="sui-letter__soft">{props.mix.unit}</div>
          </div>
        </div>
        <div class="sui-letter__legend" data-letter={`legend-${props.side}`}>
          <For each={props.mix.slices}>
            {(slice, at) => (
              <LegendLine slice={slice} ink={ink(at())} room={nameRoom()} />
            )}
          </For>
        </div>
        <div class="sui-letter__mix-note">{props.mix.note}</div>
      </div>
    </LetterSection>
  );
};

export const LetterMixPair: Component<LetterMixPairProps> = (props) => {
  const tight = () =>
    Math.max(linesOf(props.income), linesOf(props.expense)) > LINES_AT_EASE;
  return (
    <LetterPairRow>
      <MixCard side="income" mix={props.income} tight={tight()} />
      <MixCard side="expense" mix={props.expense} tight={tight()} />
    </LetterPairRow>
  );
};
