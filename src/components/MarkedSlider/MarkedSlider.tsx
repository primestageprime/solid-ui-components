// ============================================
// MarkedSlider — Atomic Primitive (Depth 1)
// Tags: shows:field, shows:gauge, shows:number, does:drag, does:edit, data:scalar, data:range, role:control
// Owns CSS (MarkedSlider.css), imports no other library component. Its only
// dependency is the headless third-party slider (@kobalte/core/slider), which
// counts as a Primitive's own DOM the same way Slider, Combobox, Select and
// Toast wrap theirs (BEST_PRACTICES §1).
//
// WHY THIS EXISTS AS A PRIMITIVE. Nothing else in the library draws a VERTICAL
// track with an allowed-range box on it, a muted prior mark and an accent
// value mark pointing at the track from opposite sides, a tone-coloured line
// between them and a small figure beside that line. `Slider` is a plain
// horizontal control with notches; `BandRail` paints bands and no thumb. This
// is the one drawing the axiom could not compose out of what was already here,
// so it is Depth 1 and it owns the CSS — rather than a Composite growing a
// stylesheet and a fistful of raw `<svg>`/`<path>`/`<rect>` nodes, which is
// what `MutationSliders` was doing before 2026-09-17.
//
// NAMED BY SHAPE, NOT BY DOMAIN (BEST_PRACTICES §6). There is no entity here,
// no scenario, no prior-versus-future: there is a DOMAIN, an allowed RANGE, a
// VALUE, a PRIOR value to compare it against, and a caller-formatted
// `deltaLabel`. What any of those MEAN is the consumer's business.
//
// WHAT IT OWNS: one slider's DOM — the Kobalte root, the SVG overlay of marks,
// the drag surface and the thumb. It measures its own box and intercepts its
// own arrow keys.
//
// WHAT IT DOES NOT OWN: anything around it. A name above, a readout below, a
// footer button, a row of siblings — all of that is the consumer's
// composition, and none of it is styled from this component's stylesheet.
//
// A DRAG IS CONTINUOUS AND A KEY PRESS IS NOT, and they need different steps.
// Kobalte's `step` governs both, so it gets the fine one — `dragStep`, the
// smallest unit the domain can express — and the arrow keys are intercepted in
// the capture phase and moved by `keyStep` instead. Handing Kobalte a keyboard
// -sized step made the thumb jump between rungs under the pointer (Peter,
// 2026-09-16: "they appear to snap to things").
//
// THE RANGE BOUNDS A DRAG (owner, 2026-12-01). Both values are drawn where
// they are on the domain, so a figure typed outside the range shows outside
// the shaded box, and the value arrow turns the warning colour. A drag or an
// arrow key is held to `reachOf`: the range while the value is inside it, the
// whole domain while it is outside, so the thumb stops dead at a range edge
// it starts inside of. Kobalte's own min/max are the DOMAIN, which is what
// keeps the track's inset fixed and this component free of per-instance
// inline styles.
//
// THE MARKS (the payroll role-card mockup, 2026-11-30): a solid ◁ on the
// right of the track is the value; an outline ▷ on the left is the prior,
// drawn only once the value has moved off it; ticks close the domain at both
// ends; the range is a shaded, bordered box. Hovering either arrow shows its
// figure. There is no change line: the two arrows say the move.
//
// Everything positional lives in geometry.ts, which is pure and prints as a
// table (geometry.test.ts).
// ============================================
import { Slider as KobalteSlider } from "@kobalte/core/slider";
import {
  type Component,
  type JSX,
  Index,
  Show,
  createMemo,
  mergeProps,
  onCleanup,
  onMount,
} from "solid-js";
import { observeSize } from "../../internal/dom/observeSize";
import {
  BAND_HALF,
  BAND_RADIUS,
  DELTA_X,
  PRIOR_LABEL_X,
  type DialGeometry,
  type Domain,
  TRACK_X,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  dialGeometry,
  dragStep,
  niceStep,
  reachOf,
  settle,
  ticksPath,
  trackPath,
} from "./geometry";
import "./MarkedSlider.css";

/** Which way each arrow key moves the value. */
const ARROW_DIRECTION: Record<string, number> = {
  ArrowUp: 1,
  ArrowRight: 1,
  ArrowDown: -1,
  ArrowLeft: -1,
};

/** Which way each page key moves it. */
const PAGE_DIRECTION: Record<string, number> = {
  PageUp: 1,
  PageDown: -1,
};

/** A page key, and Shift+arrow, move ten arrow steps. */
const PAGE_MULTIPLE = 10;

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

/**
 * One slider's painted marks, drawn back to front: the scale, the allowed
 * range, the coloured change, then the two arrowheads on top of all of it.
 *
 * The overlay is `aria-hidden`: every mark on it restates something the thumb
 * already announces through `aria-valuenow`, so putting the drawing in the
 * accessibility tree would say each value twice.
 */
const Marks: Component<{
  dial: DialGeometry;
  /** The signed delta, already formatted, or `null` when there is none. */
  deltaLabel: string | null;
  /** The prior value, already formatted, beside its arrow — or `null`. */
  priorLabel: string | null;
  /** The prior figure a hover on its arrow shows, or `null`. */
  priorText: string | null;
  /** The drawn height in px — the viewBox is 1:1 with it. */
  height: number;
}> = (props) => (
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
      rx={BAND_RADIUS}
    />
    <path class="sui-marked-slider__track-line" d={trackPath(props.height)} />
    <path class="sui-marked-slider__ticks" d={ticksPath(props.height)} />
    {/* The prior arrow, only once the value moved off it (geometry.ts). It
        takes the pointer so a hover shows its figure; where it overlaps the
        drag surface, the drag surface sits above it and wins. */}
    <Show when={props.dial.priorArrow}>
      {(arrow) => (
        <path class="sui-marked-slider__arrow--prior" d={arrow()}>
          <Show when={props.priorText}>{(text) => <title>{text()}</title>}</Show>
        </path>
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
    {/* The figure, level with the middle of the line it names. It is SVG text
        rather than a DOM node because its y is decided by the data, and a DOM
        node would need an inline style to sit there. */}
    {/* ALWAYS RENDERED, hidden when there is nothing to name. It carries no
        `aria-hidden` of its own: the whole overlay above is already
        `aria-hidden`, so repeating it here said nothing and tripped
        `noAriaHiddenOnFocusable`, which reads an SVG `<text>` as focusable.
        An SVG text node cannot shift its siblings, but keeping the node means
        every slider has the same shape in every state — which is what the
        no-shift tests assert, and what stops a future edit reintroducing a
        conditional row somewhere it DOES matter. */}
    <text
      class="sui-marked-slider__delta"
      classList={{
        [`sui-marked-slider__delta--${props.dial.changeTone}`]: true,
        "sui-marked-slider__reserved": props.deltaLabel === null,
      }}
      x={DELTA_X}
      y={props.dial.deltaY ?? 0}
    >
      {/* A label with a newline is drawn as LINES, centred as a block on the
          change line's midpoint — "−$100K" over "(100%)" is half the width
          of the one-line figure, which is what lets it sit right of the bar
          without reaching the next slider (Peter, 2026-09-24). A one-line
          label is the plain text node it always was. */}
      <Show
        when={deltaLines(props.deltaLabel).length > 1}
        fallback={props.deltaLabel ?? NBSP}
      >
        <Index each={deltaLines(props.deltaLabel)}>
          {(line, index) => (
            <tspan
              x={DELTA_X}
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
    {/* The prior figure, level with the prior arrowhead and left of it. OPT-IN
        and therefore conditional, unlike the delta: a slider that never asks
        for it keeps exactly the nodes it always had, and one that does asks
        for it on a surface where nothing sits below it to shift. */}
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

export interface MarkedSliderProps {
  /** The `[min, max]` the TRACK runs — the whole scale, in caller units. */
  domain: Domain;
  /**
   * The `[min, max]` the VALUE is allowed: the shaded box, and what a drag is
   * held to while the value is inside it.
   */
  range: Domain;
  /** The draggable value, or `null` for a slider with none — no thumb. */
  value: number | null;
  /** The value to compare against, drawn as a muted mark, or `null`. */
  prior: number | null;
  /**
   * The prior figure, ALREADY FORMATTED, that a hover on the prior arrow
   * shows ("Started at $72K"). Omitted, the arrow has no hover text.
   */
  priorText?: string;
  /** The height to draw at, in px. Defaults to the canvas's own 260. */
  height?: number;
  /** Round every emitted value onto a grid of this size. */
  snap?: number;
  /** What a POINTER drag moves by. Derived from the domain when omitted. */
  dragStep?: number;
  /** What one ARROW KEY moves by; ten for a page key. Derived when omitted. */
  keyStep?: number;
  /**
   * The signed change beside the change line, ALREADY FORMATTED by the caller
   * — this component never formats a number, because the unit is not its
   * business. `null` or omitted draws nothing and holds the space.
   */
  deltaLabel?: string | null;
  /**
   * The PRIOR value beside the prior arrowhead, ALREADY FORMATTED — the
   * mirror of `deltaLabel` on the other side of the track. `null` or omitted
   * draws nothing. A caller drawing it should drop `deltaLabel`: both labels
   * run past the canvas into the gap between neighbouring sliders.
   */
  priorLabel?: string | null;
  /** The thumb's accessible name. */
  label: string;
  /**
   * What a screen reader announces as the value. Without it Kobalte reads a
   * percentage of the domain's top, which is wrong for any domain that does
   * not start at zero.
   */
  valueText?: string;
  /** Draws the selected ring. The caller decides what selection means. */
  active?: boolean;
  /**
   * The value is DERIVED, not chosen: the thumb shows it, focuses and
   * announces it, but no drag or key moves it. A group's dial that sits at its
   * members' weighted mean (WeightedGroupCard, Peter's role-card sketch
   * 2026-11-20: "the arrow on the three panel isn't editable").
   */
  readOnly?: boolean;
  /** Every intermediate value of a drag, and every key step. Clamped. */
  onChange?: (value: number) => void;
  /** Once per COMMITTED gesture — pointer release, or one key step. Clamped. */
  onChangeEnd?: (value: number) => void;
  /** The box was measured. Fires on mount and on every resize. */
  onMeasure?: (height: number) => void;
  /**
   * A pointer went down on the slider: a DRAG starts, and its first
   * `onChange` follows. A key step never calls it, so a caller can tell the
   * two gestures apart.
   */
  onDragStart?: () => void;
  class?: string;
}

/**
 * What a curried variant locks: `snap`, which values the caller's scale admits
 * at all. Everything else is data — the domain, the range, the two values and
 * the callbacks — or a measurement.
 */
export type MarkedSliderOverrides = Pick<MarkedSliderProps, "snap">;

/** What a curried variant exposes: everything except the curried overrides. */
export type MarkedSliderDataProps = Omit<
  MarkedSliderProps,
  keyof MarkedSliderOverrides
>;

/**
 * A vertical slider with an allowed-range box, a prior mark and a signed
 * delta.
 *
 * @example
 *   <MarkedSlider
 *     domain={[0, 200]}
 *     range={[40, 60]}
 *     prior={44}
 *     value={52}
 *     label="Ana"
 *     deltaLabel="+8"
 *     onChange={setValue}
 *   />
 */
export const MarkedSlider: Component<MarkedSliderProps> = (props) => {
  const height = (): number => props.height ?? VIEW_HEIGHT;

  /**
   * The marks, from the pure geometry.
   *
   * `dialGeometry` reads a value, a prior value and a range off one object, so
   * the props are gathered into that shape here. The `id` it also carries is
   * for a CALLER's table of marks (`mutationGeometry`) and nothing this
   * component draws depends on it.
   */
  const dial = (): DialGeometry =>
    dialGeometry(
      props.domain,
      {
        id: "",
        label: props.label,
        old: props.prior,
        value: props.value,
        range: props.range,
      },
      height(),
    );

  /**
   * Whether the entity is removed, as a MEMO that changes only when that
   * answer changes. Kobalte's thumb registers itself in an effect that reads
   * the root's `disabled`. Read straight off `dial()`, that effect tracked the
   * VALUE, so every tick of a drag unregistered the thumb and registered it
   * again — and a release that landed in between found no thumb to focus
   * (`thumbs()[activeThumb].ref()` on undefined, owner 2026-10-21).
   */
  const removed = createMemo(() => props.value === null);

  /** How far a drag or a key may take the value from where it stands. */
  const reach = () =>
    reachOf(props.domain, dial().range, dial().clampedValue);

  const drag = (): number => props.dragStep ?? dragStep(props.domain);
  const key = (): number => props.keyStep ?? niceStep(props.domain);

  /**
   * Arrow and page keys, intercepted in the CAPTURE phase.
   *
   * Kobalte's own thumb handler steps by its `step`, which is the DRAG unit —
   * one unit on a wide scale, which no keyboard user wants. Its handler runs
   * unconditionally and does not check `defaultPrevented`, so the only way to
   * replace it is to stop the event before it arrives: a capture listener here
   * fires ahead of Solid's delegated one, and `stopPropagation` there means
   * Kobalte never sees the key at all.
   *
   * Home and End are deliberately left to Kobalte: they run to the domain's
   * ends, and `settle` pulls them onto the allowed range on the way out.
   */
  const bind = (el: HTMLElement): void => {
    // FIRST MEASUREMENT, SYNCHRONOUSLY, on mount.
    //
    // The ref runs before the element is in the document, so `clientHeight`
    // here is 0 and the slider would paint its first frame at the fallback
    // height while the box is already tall. That frame is not cosmetic: the
    // drawn track and Kobalte's track element only line up when the viewBox
    // height EQUALS the pixel height, so until the measurement lands a
    // pointer maps over one extent while the reader aims at another — which is
    // exactly "my mouse appears to be changing proportionate to the whole
    // slider rather than dragging the handle".
    //
    // `onMount` + `getBoundingClientRect` forces layout and returns the real
    // height with NO animation frame in between. That also makes the drawing
    // correct in a hidden tab, where the browser suspends rAF and
    // `observeSize`'s deferred delivery never runs.
    onMount(() => {
      const measured = el.getBoundingClientRect().height;
      // A ZERO height is no information, not a measurement. Reporting it would
      // CLOBBER a real size the observer had already delivered, which is
      // exactly what happens under jsdom, where nothing lays out and every
      // rect is zero.
      if (measured > 0) props.onMeasure?.(measured);
    });
    onCleanup(observeSize(el, (size) => props.onMeasure?.(size.height)));

    const onKeyDown = (event: KeyboardEvent): void => {
      const direction = ARROW_DIRECTION[event.key] ?? 0;
      const paging = PAGE_DIRECTION[event.key] ?? 0;
      if (direction === 0 && paging === 0) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      event.preventDefault();
      event.stopPropagation();

      const current = dial();
      if (current.removed || props.readOnly) return;
      // Shift+arrow pages, the way it does in Kobalte's own handler.
      const magnitude =
        paging !== 0 || event.shiftKey ? key() * PAGE_MULTIPLE : key();
      const sign = paging !== 0 ? paging : direction;
      const from = current.clampedValue ?? current.range[0];
      const next = settle(reach(), from + sign * magnitude, props.snap);
      // Each step IS a completed gesture for the keyboard, so it commits
      // immediately rather than on keyup: a held arrow key repeats keydown
      // without an intervening keyup, so waiting for one would commit once at
      // the END of a long press instead of once per step.
      if (next !== current.clampedValue) {
        props.onChange?.(next);
        props.onChangeEnd?.(next);
      }
    };
    el.addEventListener("keydown", onKeyDown, true);
    onCleanup(() => el.removeEventListener("keydown", onKeyDown, true));

    // CAPTURE, so it fires before Kobalte's own pointerdown sends the first
    // value of the drag.
    const onPointerDown = (): void => props.onDragStart?.();
    el.addEventListener("pointerdown", onPointerDown, true);
    onCleanup(() => el.removeEventListener("pointerdown", onPointerDown, true));
  };

  /**
   * Kobalte models every slider as multi-thumb. This one is single-thumb by
   * contract, so the array is an implementation detail the consumer never
   * sees: one value in, `values[0]` out.
   *
   * `settle`, not a bare clamp: the grid is this component's promise too, not
   * only Kobalte's. Kobalte snaps to its OWN min-relative grid, which is not
   * the same grid when a range floor is not a multiple of `snap`.
   */
  const emit = (values: number[], commit: boolean): void => {
    const next = settle(reach(), values[0], props.snap);
    // A COMMIT emits only `onChangeEnd`: Kobalte has already sent the same
    // value through its `onChange`, and emitting it twice would make every
    // released drag look like one extra move.
    if (commit) props.onChangeEnd?.(next);
    else props.onChange?.(next);
  };

  return (
    <KobalteSlider
      ref={bind}
      class={`sui-marked-slider${props.class ? ` ${props.class}` : ""}`}
      classList={{ "sui-marked-slider--active": props.active }}
      orientation="vertical"
      value={[dial().clampedValue ?? dial().range[0]]}
      onChange={(values) => emit(values, false)}
      onChangeEnd={(values) => emit(values, true)}
      minValue={props.domain[0]}
      maxValue={props.domain[1]}
      step={drag()}
      disabled={removed()}
      readOnly={props.readOnly}
      data-removed={removed() ? "" : undefined}
      data-readonly={props.readOnly ? "" : undefined}
      data-off-range={dial().offRange ? "" : undefined}
      getValueLabel={() => props.valueText ?? String(dial().clampedValue ?? "")}
    >
      <Marks
        dial={dial()}
        deltaLabel={props.deltaLabel ?? null}
        priorLabel={props.priorLabel ?? null}
        priorText={props.priorText ?? null}
        height={height()}
      />
      <KobalteSlider.Track class="sui-marked-slider__track">
        <Show when={!dial().removed}>
          <KobalteSlider.Thumb
            class="sui-marked-slider__thumb"
            aria-label={props.label}
            aria-readonly={props.readOnly ? "true" : undefined}
            // What a reader can REACH from here is what the thumb announces:
            // the range while inside it, the domain while outside (reachOf).
            // Kobalte would otherwise read out the whole domain every time.
            aria-valuemin={reach()[0]}
            aria-valuemax={reach()[1]}
            // The figure, on hover (the mockup's tooltip on the value arrow).
            title={props.valueText}
            // Kobalte's own `aria-valuetext` comes from its internal number
            // formatter, NOT from `getValueLabel` — that only feeds its
            // ValueLabel, which this slider does not draw.
            aria-valuetext={props.valueText}
          >
            <KobalteSlider.Input />
          </KobalteSlider.Thumb>
        </Show>
      </KobalteSlider.Track>
    </KobalteSlider>
  );
};

/**
 * Curry a slider: lock the grid once, and the call site is left with the
 * scale, the values and the callbacks.
 *
 * @example
 *   const ThousandsSlider = createMarkedSlider({ snap: 1_000 });
 */
export function createMarkedSlider(
  defaults: Partial<MarkedSliderOverrides>,
): Component<MarkedSliderDataProps> {
  return (props): JSX.Element => (
    <MarkedSlider {...mergeProps(defaults, props)} />
  );
}
