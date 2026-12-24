// ============================================
// MarkedSlider marks — the SVG overlay of one slider. Part of the
// MarkedSlider Primitive (Depth 1); lowercase so it is not a component entry.
//
// Split out of MarkedSlider.tsx (2026-12-02) to keep that file under the
// 500-line limit when the prior line and the range caps arrived.
//
// TWO WAYS TO DRAW THE PRIOR VALUE:
//   • the default (2026-11-30): an outline ▷ on the left of the track, its
//     figure on hover, and the signed delta (if any) right of the track at the
//     change line's midpoint;
//   • `priorLine` (owner, 2026-12-02): a DASHED line across the track at the
//     prior value, and the signed delta ALWAYS VISIBLE left of the track,
//     level with the value arrow — accent when up, warning when down. Under
//     the dashed line, a band runs from it to the value: green up, red down
//     (Peter, 2026-12-02; priorBand.ts).
// ============================================
import { type Component, Index, Show } from "solid-js";
import { rectCorner } from "../../internal/style/corner";
import {
  BAND_HALF,
  BAND_RADIUS,
  DELTA_LEFT_X,
  DELTA_X,
  type DialGeometry,
  PRIOR_LABEL_X,
  priorLinePath,
  TRACK_X,
  ticksPath,
  trackPath,
  VIEW_WIDTH,
} from "./geometry";
import { PRIOR_BAND_HALF, PRIOR_BAND_RADIUS, type PriorBand } from "./priorBand";

/**
 * The placeholder the delta slot carries when there is no delta to name.
 *
 * A non-breaking space, not an empty string: the node is always rendered so
 * every slider has the same shape in every state.
 */
const NBSP = " ";

/** The line pitch of a multi-line delta label, in em. */
const LINE_EM = 1.2;

/** A delta label's lines — one for every label that has no newline. */
const deltaLines = (label: string | null): readonly string[] =>
  label === null ? [] : label.split("\n");

export interface MarksProps {
  dial: DialGeometry;
  /** The signed delta, already formatted, or `null` when there is none. */
  deltaLabel: string | null;
  /** The prior value, already formatted, beside its arrow — or `null`. */
  priorLabel: string | null;
  /** The prior figure a hover on its arrow shows, or `null`. */
  priorText: string | null;
  /** The drawn height in px — the viewBox is 1:1 with it. */
  height: number;
  /** Draw the prior as a dashed line, the delta left of the track. */
  priorLine: boolean;
  /**
   * The band from the prior line to the value (priorBand.ts), or `null`.
   * Drawn only with `priorLine`.
   */
  band: PriorBand | null;
}

/**
 * One slider's painted marks, drawn back to front: the scale, the allowed
 * range, the prior mark, then the value arrowhead on top of all of it.
 *
 * The overlay is `aria-hidden`: every mark on it restates something the thumb
 * already announces through `aria-valuenow`, so putting the drawing in the
 * accessibility tree would say each value twice.
 */
export const Marks: Component<MarksProps> = (props) => {
  /** Where the delta sits: beside the change line, or level with the value. */
  const deltaX = (): number => (props.priorLine ? DELTA_LEFT_X : DELTA_X);
  const deltaY = (): number =>
    (props.priorLine ? props.dial.valueY : props.dial.deltaY) ?? 0;
  return (
    <svg
      class="sui-marked-slider__marks"
      // The viewBox grows with the BOX rather than the box stretching a fixed
      // viewBox. `preserveAspectRatio="none"` scales TEXT as well as geometry,
      // so a stretched viewBox would magnify the 11px delta labels vertically
      // into something distorted and unreadable. Keeping the two 1:1 means the
      // track lengthens while every label and arrowhead stays the size it was.
      viewBox={`0 0 ${VIEW_WIDTH} ${props.height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* The allowed range, under the track: it is the span a drag is held to,
          a box the track line runs through. */}
      <rect
        class="sui-marked-slider__band"
        x={TRACK_X - BAND_HALF}
        y={props.dial.band.y}
        width={BAND_HALF * 2}
        height={props.dial.band.height}
        {...rectCorner(BAND_RADIUS)}
      />
      <path class="sui-marked-slider__track-line" d={trackPath(props.height)} />
      <path class="sui-marked-slider__ticks" d={ticksPath(props.height)} />
      {/* The prior band, under the dashed line it starts from: green up,
          red down. */}
      <Show when={props.priorLine ? props.band : null}>
        {(band) => (
          <rect
            class={`sui-marked-slider__prior-band sui-marked-slider__prior-band--${band().tone}`}
            x={TRACK_X - PRIOR_BAND_HALF}
            y={band().y}
            width={PRIOR_BAND_HALF * 2}
            height={band().height}
            {...rectCorner(PRIOR_BAND_RADIUS)}
          />
        )}
      </Show>
      {/* The prior mark, only once the value moved off it (geometry.ts). The
          arrow takes the pointer so a hover shows its figure; where it
          overlaps the drag surface, the drag surface sits above it and wins.
          The dashed line needs no hover: its delta is always shown. */}
      <Show when={props.dial.priorArrow}>
        {(arrow) => (
          <Show
            when={props.priorLine}
            fallback={
              <path class="sui-marked-slider__arrow--prior" d={arrow()}>
                <Show when={props.priorText}>
                  {(text) => <title>{text()}</title>}
                </Show>
              </path>
            }
          >
            <path
              class="sui-marked-slider__prior-line"
              d={priorLinePath(props.dial.oldY ?? 0)}
            />
          </Show>
        )}
      </Show>
      <Show when={props.dial.futureArrow}>
        {(arrow) => (
          <path
            class="sui-marked-slider__arrow--future"
            classList={{ "sui-marked-slider__arrow--off": props.dial.offRange }}
            d={arrow()}
          />
        )}
      </Show>
      {/* The figure. It is SVG text rather than a DOM node because its y is
          decided by the data, and a DOM node would need an inline style to
          sit there. ALWAYS RENDERED, hidden when there is nothing to name, so
          every slider has the same shape in every state — which is what the
          no-shift tests assert. It carries no `aria-hidden` of its own: the
          whole overlay is already hidden. */}
      <text
        class="sui-marked-slider__delta"
        classList={{
          [`sui-marked-slider__delta--${props.dial.changeTone}`]: true,
          "sui-marked-slider__delta--left": props.priorLine,
          "sui-marked-slider__reserved": props.deltaLabel === null,
        }}
        x={deltaX()}
        y={deltaY()}
      >
        {/* A label with a newline is drawn as LINES, centred as a block on its
            y — "−$100K" over "(100%)" (Peter, 2026-09-24). A one-line label is
            the plain text node it always was. */}
        <Show
          when={deltaLines(props.deltaLabel).length > 1}
          fallback={props.deltaLabel ?? NBSP}
        >
          <Index each={deltaLines(props.deltaLabel)}>
            {(line, index) => (
              <tspan
                x={deltaX()}
                dy={
                  index === 0
                    ? `${(-(deltaLines(props.deltaLabel).length - 1) * LINE_EM) / 2}em`
                    : `${LINE_EM}em`
                }
              >
                {line()}
              </tspan>
            )}
          </Index>
        </Show>
      </text>
      {/* The prior figure, level with the prior arrowhead and left of it.
          OPT-IN and therefore conditional, unlike the delta. */}
      <Show when={props.priorLabel !== null && props.dial.oldY !== null}>
        <text
          class="sui-marked-slider__prior-label"
          x={PRIOR_LABEL_X}
          y={props.dial.oldY ?? 0}
        >
          {props.priorLabel}
        </text>
      </Show>
    </svg>
  );
};
