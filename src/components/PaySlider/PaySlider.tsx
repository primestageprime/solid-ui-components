// ============================================
// PaySlider — Atomic (Depth 1)
// Tags: shows:field, shows:number, shows:diff, does:drag, data:scalar, role:control
// Owns PaySlider.css; no component imports.
// Kobalte-backed (@kobalte/core/slider), like Slider.
//
// ONE PAY ON A HORIZONTAL TRACK (the payroll pay sliders prototype, owner
// 2026-12-17 and 2026-12-18). A row of the payroll list draws one: no label
// line and no readout (the row prints the amount beside it), only the track.
//
//   [■■■■■■■■■■■▒▒▒▒ ┃ ░░░░░░░░░░░░░░] ░░░
//   [ bottom  raise  handle   the range  ] top   outside the range
//
// * THE AXIS IS SHARED. Rows that sit together (a group's roles, the role
//   cards of a panel) pass one `axis`, so the same pay stands at the same x
//   in every row (owner, 2026-12-18 00:34 PT: "undo" the per-row axis). The
//   axis widens only to hold this row's pay, saved pay and range.
// * Material 3's gapped track: the active part up to the handle, a gap, a 4px
//   handle, a gap, the inactive part, lighter outside the role's range.
// * THE RANGE IS A SIDEWAYS WHISKER: a tick at each end joined by a thin
//   line (owner, 2026-12-18; it replaced brackets). No range, no whisker.
// * A DRAG CLAMPS TO THE RANGE while the pay is inside it. A pay already
//   outside (it was typed) drags over the whole axis until it lands back in.
//   Off the range the fill past the top, or the stretch up to the bottom,
//   turns tertiary.
// * A CHANGE SHOWS ON THE TRACK: a raise is a lighter stretch of the active
//   part from the saved pay to the handle; a cut is a dashed outline of the
//   old fill past the handle. A caret under the track marks the saved pay.
// * While dragging, a value pill floats over the handle; at a range end it
//   says so (`edgeLabels`).
// * `readOnly` is a group's bar: thinner, no handle, a tick at the mean.
//   `bar: "span"` draws it as the range's span only (no fill from the axis's
//   start), so it does not read as a slider (stacked PayRow, 2026-12-18).
// * The handle's hit area is 32px wide; it draws 4px.
// * `expand` (a factor, e.g. 3): a grab on the handle widens the track that
//   many times, and at least to the width of the nearest `data-slider-room`
//   ancestor, as an overlay over the row (no reflow), with the held value
//   under the pointer; the drag maps through the wide scale, so each pixel
//   moves the pay less. On release the track shrinks back. Keyboard and a
//   click on the track are unchanged. Geometry: `expand.ts`.
//
// The value is in the CONSUMER'S UNITS; `format` only feeds aria-valuetext.
// ============================================
import { Slider as KobalteSlider } from "@kobalte/core/slider";
import { type Component, Show, createSignal, mergeProps, onCleanup, onMount, splitProps } from "solid-js";
import { type ExpandedScale, expandedScaleOf, restingScaleOf, valueAtX, xOfValue } from "./expand";
import "./PaySlider.css";

export type PayRange = readonly [number, number];

/** What the pill says while a drag rests on a range end. */
export interface PaySliderEdgeLabels {
  readonly top: string;
  readonly bottom: string;
}

export const PAY_SLIDER_EDGE_LABELS: PaySliderEdgeLabels = {
  top: "Top of range · type to go past",
  bottom: "Bottom of range · type to go past",
};

export interface PaySliderProps {
  /** The pay now. */
  value: number;
  /** The role's range, bottom to top; null when none is stated. */
  range: PayRange | null;
  /** The axis the rows around this one share. Absent: the row's own. */
  axis?: PayRange;
  /** The pay before this change. Given and different, the change shows. */
  saved?: number;
  /** Accessible name of the handle. */
  label: string;
  /** The handle's value text and the drag pill. Default `String`. */
  format?: (value: number) => string;
  /** Snap step. Default 1. */
  step?: number;
  /** A group's read-only bar: thin, no handle, a tick at the value. */
  readOnly?: boolean;
  /** How a read-only bar draws: `fill` (default) up to the value, or `span`,
   *  the range's span with the tick at the value. Without a range, `fill`. */
  bar?: "fill" | "span";
  /** A grab on the handle widens the track this many times while dragging. */
  expand?: number;
  /** The handle cannot move. */
  disabled?: boolean;
  /** What the pill says at a range end. Default `PAY_SLIDER_EDGE_LABELS`. */
  edgeLabels?: PaySliderEdgeLabels;
  /** Each move while dragging. */
  onChange?: (value: number) => void;
  /** The value where a drag or a key press ended. */
  onChangeEnd?: (value: number) => void;
}

/** The track's domain: the shared axis (else the range), widened only to
 *  hold the pay, the saved pay and the range. */
export const payDomainOf = (
  value: number,
  range: PayRange | null,
  saved?: number,
  axis?: PayRange,
): PayRange => {
  const points = [value, ...(saved === undefined ? [] : [saved]), ...(range ?? [])];
  const base = axis ?? range ?? [value, value];
  return [Math.min(base[0], ...points), Math.max(base[1], ...points)];
};

/** Where `v` stands on `domain`, 0 to 100. A flat domain stands everything at 50. */
export const payPercentOf = (v: number, domain: PayRange): number =>
  domain[1] === domain[0] ? 50 : ((v - domain[0]) / (domain[1] - domain[0])) * 100;

/** Which side of its range a pay sits on, or null inside it (or with no range). */
export const paySideOf = (value: number, range: PayRange | null): "above" | "below" | null =>
  range === null ? null : value > range[1] ? "above" : value < range[0] ? "below" : null;

/** Where a drag may take the pay: inside its range, the range; outside it
 *  (it was typed) or with no range, the whole domain. */
export const payDragRangeOf = (value: number, range: PayRange | null, domain: PayRange): PayRange =>
  range === null || paySideOf(value, range) !== null ? domain : range;

const clamp = (v: number, [lo, hi]: PayRange): number => Math.min(hi, Math.max(lo, v));
const pct = (n: number): string => `${n.toFixed(3)}%`;

export const PaySlider: Component<PaySliderProps> = (raw) => {
  const props = mergeProps({ step: 1, format: String, edgeLabels: PAY_SLIDER_EDGE_LABELS }, raw);
  const [local] = splitProps(props, [
    "value",
    "range",
    "axis",
    "saved",
    "label",
    "format",
    "step",
    "readOnly",
    "bar",
    "expand",
    "disabled",
    "edgeLabels",
    "onChange",
    "onChangeEnd",
  ]);
  const domain = () => payDomainOf(local.value, local.range, local.saved, local.axis);
  const at = (v: number) => payPercentOf(v, domain());
  const side = () => paySideOf(local.value, local.range);
  const direction = (): "up" | "down" | "flat" =>
    local.saved === undefined || local.saved === local.value
      ? "flat"
      : local.value > local.saved
        ? "up"
        : "down";
  const lo = () => (local.range === null ? 0 : at(local.range[0]));
  const hi = () => (local.range === null ? 100 : at(local.range[1]));
  const vars = () =>
    [
      `--at: ${pct(at(local.value))}`,
      `--w: ${pct(at(local.saved ?? local.value))}`,
      `--lo: ${pct(lo())}`,
      `--hi: ${pct(hi())}`,
      `--amb: ${pct(side() === "above" ? hi() : 100)}`,
    ].join("; ");
  /** The range end a drag rests on, if any. */
  const edge = (): "top" | "bottom" | null => {
    if (local.range === null || side() !== null) return null;
    return local.value === local.range[1] ? "top" : local.value === local.range[0] ? "bottom" : null;
  };

  const [dragging, setDragging] = createSignal(false);
  /** The last input was the pointer: the focus ring is for the keyboard only
   *  (owner, 2026-12-18: the ring stayed after a drag and covered the row).
   *  Capture listeners, so a handler that stops the event cannot hide it. */
  const [pointed, setPointed] = createSignal(false);
  const onPointer = () => setPointed(true);
  const onKey = () => setPointed(false);
  window.addEventListener("pointerdown", onPointer, true);
  window.addEventListener("keydown", onKey, true);
  onCleanup(() => {
    window.removeEventListener("pointerdown", onPointer, true);
    window.removeEventListener("keydown", onKey, true);
  });
  const stop = () => setDragging(false);
  window.addEventListener("pointerup", stop);
  window.addEventListener("pointercancel", stop);
  onCleanup(() => {
    window.removeEventListener("pointerup", stop);
    window.removeEventListener("pointercancel", stop);
  });
  const move = (v: number) => {
    const next = clamp(v, payDragRangeOf(local.value, local.range, domain()));
    if (next !== local.value) local.onChange?.(next);
  };
  const end = (v: number) => {
    setDragging(false);
    local.onChangeEnd?.(clamp(v, payDragRangeOf(local.value, local.range, domain())));
  };

  // ---- Expand while dragging (`expand`) ----
  /** The overlay's state: the resting and the wide scale, the domain frozen
   *  at the grab, the track's box, and whether it stands open. */
  interface Wide {
    readonly rest: ExpandedScale;
    readonly wide: ExpandedScale;
    readonly dom: PayRange;
    readonly top: number;
    readonly height: number;
    readonly open: boolean;
  }
  const [wide, setWide] = createSignal<Wide | null>(null);
  let trackEl: HTMLElement | undefined;
  /** The track's first child; the track is its parent once mounted. A ref
   *  callback runs before the element joins its parent, so the parent is
   *  read in onMount, not in the ref (2026-12-19: the expand never armed). */
  let activeEl: HTMLElement | undefined;
  const scaleOf = (w: Wide): ExpandedScale => (w.open ? w.wide : w.rest);
  const snap = (v: number): number => Math.round(v / local.step) * local.step;
  const onWideMove = (e: PointerEvent) => {
    const w = wide();
    if (w !== null) move(snap(valueAtX(w.wide, w.dom, e.clientX)));
  };
  const onWideUp = (e: PointerEvent) => {
    const w = wide();
    trackEl?.removeEventListener("pointermove", onWideMove);
    trackEl?.removeEventListener("pointerup", onWideUp);
    trackEl?.removeEventListener("pointercancel", onWideUp);
    if (trackEl?.hasPointerCapture(e.pointerId)) trackEl.releasePointerCapture(e.pointerId);
    end(local.value);
    if (w === null) return;
    setWide({ ...w, open: false });
    window.setTimeout(() => setWide(null), 160);
  };
  const onGrab = (e: PointerEvent) => {
    const factor = local.expand ?? 1;
    const target = e.target instanceof Element ? e.target : null;
    if (factor <= 1 || local.disabled || trackEl === undefined || target?.closest(".sui-pay-slider__handle") == null) return;
    // The grab is this overlay's: Kobalte never sees it, so its own drag
    // does not also move the pay.
    e.stopPropagation();
    e.preventDefault();
    const box = trackEl.getBoundingClientRect();
    const dom = domain();
    setWide({
      rest: restingScaleOf(box.left, box.width),
      wide: expandedScaleOf({
        trackLeft: box.left,
        trackWidth: box.width,
        domain: dom,
        grab: local.value,
        pointerX: e.clientX,
        factor,
        // At least as wide as the nearest `data-slider-room` (a PayRow's
        // frame): 3x a 44px track is too small to notice.
        minWidth: trackEl.closest("[data-slider-room]")?.getBoundingClientRect().width ?? 0,
        bounds: [8, window.innerWidth - 8],
      }),
      dom,
      top: box.top,
      height: box.height,
      open: false,
    });
    // Solid has written the closed overlay; reading its width makes the
    // browser apply that style, so the open width below transitions from it.
    // (requestAnimationFrame did this once, and stalled in a background tab.)
    void trackEl.closest(".sui-pay-slider")?.querySelector(".sui-pay-slider__wide")?.getBoundingClientRect().width;
    setWide((w) => (w === null ? null : { ...w, open: true }));
    setDragging(true);
    trackEl.setPointerCapture(e.pointerId);
    trackEl.addEventListener("pointermove", onWideMove);
    trackEl.addEventListener("pointerup", onWideUp);
    trackEl.addEventListener("pointercancel", onWideUp);
  };
  onMount(() => {
    trackEl = activeEl?.parentElement ?? undefined;
    trackEl?.addEventListener("pointerdown", onGrab, true);
  });
  onCleanup(() => trackEl?.removeEventListener("pointerdown", onGrab, true));

  return (
    <Show
      when={!local.readOnly}
      fallback={
        <div
          class={`sui-pay-slider sui-pay-slider--bar${local.bar === "span" && local.range !== null ? " sui-pay-slider--span" : ""}`}
          style={vars()}
          aria-hidden="true"
        >
          <span class="sui-pay-slider__active" />
          <span class="sui-pay-slider__rest" />
          <span class="sui-pay-slider__tick" />
        </div>
      }
    >
      <KobalteSlider
        class="sui-pay-slider"
        data-direction={direction()}
        data-side={side() ?? undefined}
        data-free={local.range === null ? "" : undefined}
        data-dragging={dragging() ? "" : undefined}
        data-pointed={pointed() ? "" : undefined}
        data-wide={wide() === null ? undefined : ""}
        style={vars()}
        value={[local.value]}
        minValue={domain()[0]}
        maxValue={domain()[1]}
        step={local.step}
        disabled={local.disabled}
        onPointerDown={() => {
          if (!local.disabled) setDragging(true);
        }}
        onChange={(v: number[]) => move(v[0] ?? local.value)}
        onChangeEnd={(v: number[]) => end(v[0] ?? local.value)}
        getValueLabel={(p) => local.format(p.values[0] ?? local.value)}
      >
        {/* No `ref` on the Track: Kobalte spreads it after its own and so
            drops its track registration, and every pointer drag then fails
            (2026-12-19). The track is found from its first child instead. */}
        <KobalteSlider.Track class="sui-pay-slider__track">
          <span
            class="sui-pay-slider__active"
            ref={(el: HTMLElement) => {
              activeEl = el;
            }}
          />
          <span class="sui-pay-slider__rest" />
          <span class="sui-pay-slider__lost">
            <span />
          </span>
          <span class="sui-pay-slider__stop sui-pay-slider__stop--lo" data-in={lo() < at(local.value) ? "" : undefined} />
          <span class="sui-pay-slider__whisker" />
          <span class="sui-pay-slider__stop sui-pay-slider__stop--hi" data-in={hi() < at(local.value) ? "" : undefined} />
          <Show when={direction() !== "flat"}>
            <span class="sui-pay-slider__caret" />
          </Show>
          <KobalteSlider.Thumb
            class="sui-pay-slider__handle"
            aria-label={local.label}
            aria-valuetext={local.format(local.value)}
          >
            <KobalteSlider.Input />
          </KobalteSlider.Thumb>
        </KobalteSlider.Track>
        <Show when={wide()}>
          {(w) => {
            const scale = () => scaleOf(w());
            return (
              <>
                <div
                  class="sui-pay-slider__wide"
                  aria-hidden="true"
                  style={`left: ${scale().windowLeft}px; top: ${w().top}px; width: ${scale().windowRight - scale().windowLeft}px; height: ${w().height}px`}
                >
                  <div
                    class="sui-pay-slider__wide-track"
                    style={`left: ${scale().x0 - scale().windowLeft}px; width: ${scale().width}px`}
                  >
                    <span class="sui-pay-slider__active" />
                    <span class="sui-pay-slider__rest" />
                    <span class="sui-pay-slider__stop sui-pay-slider__stop--lo" />
                    <span class="sui-pay-slider__whisker" />
                    <span class="sui-pay-slider__stop sui-pay-slider__stop--hi" />
                    <Show when={direction() !== "flat"}>
                      <span class="sui-pay-slider__caret" />
                    </Show>
                    <span class="sui-pay-slider__wide-handle" />
                  </div>
                </div>
                <span
                  class="sui-pay-slider__value sui-pay-slider__value--wide"
                  aria-hidden="true"
                  style={`left: ${xOfValue(scale(), w().dom, local.value)}px; top: ${w().top}px`}
                >
                  {local.format(local.value)}
                </span>
              </>
            );
          }}
        </Show>
        <span class="sui-pay-slider__value" data-edge={edge() === null ? undefined : ""} aria-hidden="true">
          {(() => {
            const e = edge();
            return e === null ? local.format(local.value) : e === "top" ? local.edgeLabels.top : local.edgeLabels.bottom;
          })()}
        </span>
      </KobalteSlider>
    </Show>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type PaySliderOverrides = Pick<PaySliderProps, "readOnly" | "bar" | "expand">;

/** Props that remain available to consumers of a curried PaySlider variant. */
export type PaySliderDataProps = Omit<PaySliderProps, keyof PaySliderOverrides>;

export function createPaySlider(
  defaults: Partial<PaySliderOverrides>,
): Component<PaySliderDataProps> {
  return (props) => <PaySlider {...mergeProps(defaults, props)} />;
}
