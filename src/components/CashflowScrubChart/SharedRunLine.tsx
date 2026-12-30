// lastReviewedAt: 2026-12-23
// lastReviewedBy: adlai.arnold
// ============================================
// SharedRunLine — Primitive (Depth 1), internal to CashflowScrubChart. SVG.
// Tags: shows:line, does:view, data:multi-series, role:slot
// Composes no library components. Its look is CashflowScrubChart.css's.
//
// A stretch on which two or more lines lie on each other, as one line in blocks of
// their colours, with no gaps: "both of these". A dash with gaps means "compared
// with". It covers the lines under it with one edge.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { For, Show } from "solid-js";
import { map } from "../../fn";
import type { LineStroke } from "./lineTone";

/** The length of one colour's block, in px. */
const BLOCK = 12;

const lengthOf = (points: string): number => {
  const at = map(
    (point: string) => map(Number, point.split(",")),
    points.split(" "),
  );
  let length = 0;
  for (const [i, [x, y]] of at.entries()) {
    const [x0, y0] = at[Math.max(0, i - 1)];
    length += Math.hypot(x - x0, y - y0);
  }
  return length;
};

/** The block length: shorter where the stretch has no room for every colour. */
export const blockOf = (length: number, colours: number): number =>
  Math.min(BLOCK, length / colours);

export interface SharedRunLineProps {
  points: string;
  /** The stroke of each line, in the order of the blocks. One stroke is a whole
   *  line: the one that the reader lights. */
  strokes: readonly LineStroke[];
  lit: boolean;
}

export function SharedRunLine(props: SharedRunLineProps) {
  const block = () => blockOf(lengthOf(props.points), props.strokes.length);
  const state = (part: string) =>
    `sui-cashflow-scrub-chart__${part}${
      props.lit ? ` sui-cashflow-scrub-chart__${part}--highlighted` : ""
    }`;
  return (
    <g data-shared-run={attrValue(props.strokes.length)}>
      <polyline class={state("outline")} points={props.points} />
      <For each={props.strokes}>
        {(stroke, i) => (
          <Show
            when={props.strokes.length > 1}
            fallback={
              <polyline
                class={state("line")}
                points={props.points}
                fill="none"
                {...stroke}
              />
            }
          >
            <polyline
              class={state("line")}
              points={props.points}
              fill="none"
              {...stroke}
              stroke-linecap="butt"
              stroke-dasharray={`${block()} ${block() * (props.strokes.length - 1)}`}
              stroke-dashoffset={-i() * block()}
            />
          </Show>
        )}
      </For>
    </g>
  );
}
