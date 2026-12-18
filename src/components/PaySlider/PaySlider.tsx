// ============================================
// PaySlider — Atomic (Depth 1)
// Tags: shows:field, shows:number, shows:diff, does:drag, data:scalar, role:control
// Owns PaySlider.css; no component imports.
// Kobalte-backed (@kobalte/core/slider), like Slider.
//
// ONE PAY ON A HORIZONTAL TRACK (the payroll pay sliders, owner 2026-12-17;
// the Material 3 prototype's Changes rows). A row of the payroll list draws
// one: no label line and no readout (the row prints the amount beside it),
// only the track.
//
//   [■■■■■■■■■■■▒▒▒▒ ┃ ░░░░░░░░░░░░░░ •]
//    saved pay  raise  handle  the rest of the range   range end
//
// * THE TRACK IS THE ROLE'S OWN RANGE, from its bottom to its top. Only a pay
//   outside the range widens it, just enough to hold the pay (owner,
//   2026-12-18). Rows share no axis.
// * Material 3's gapped track: the active part up to the handle, a gap, a 4px
//   handle, a gap, the inactive part. The range ends carry stop dots.
// * A CHANGE SHOWS ON THE TRACK: a raise is a lighter stretch of the active
//   part from the saved pay to the handle; a cut is a dashed outline of the
//   old fill past the handle. A caret under the track marks the saved pay.
// * `readOnly` is a group's bar: thinner, no handle, a tick at the mean.
//
// The value is in the CONSUMER'S UNITS; `format` only feeds aria-valuetext.
// ============================================
import { Slider as KobalteSlider } from "@kobalte/core/slider";
import { type Component, Show, mergeProps, splitProps } from "solid-js";
import "./PaySlider.css";

export interface PaySliderProps {
  /** The pay now. */
  value: number;
  /** The role's range, bottom to top. */
  range: readonly [number, number];
  /** The pay before this change. Given and different, the change shows. */
  saved?: number;
  /** Accessible name of the handle. */
  label: string;
  /** The handle's value text. Default `String`. */
  format?: (value: number) => string;
  /** Snap step. Default 1. */
  step?: number;
  /** A group's read-only bar: thin, no handle, a tick at the value. */
  readOnly?: boolean;
  /** The handle cannot move. */
  disabled?: boolean;
  /** Each move while dragging. */
  onChange?: (value: number) => void;
  /** The value where a drag or a key press ended. */
  onChangeEnd?: (value: number) => void;
}

/** The track's domain: the range, widened only to hold the pay and the saved pay. */
export const payDomainOf = (
  value: number,
  range: readonly [number, number],
  saved?: number,
): readonly [number, number] => {
  const points = saved === undefined ? [value] : [value, saved];
  return [Math.min(range[0], ...points), Math.max(range[1], ...points)];
};

/** Where `v` stands on `domain`, 0 to 100. A flat domain stands everything at 50. */
export const payPercentOf = (v: number, domain: readonly [number, number]): number =>
  domain[1] === domain[0] ? 50 : ((v - domain[0]) / (domain[1] - domain[0])) * 100;

const pct = (n: number): string => `${n.toFixed(3)}%`;

export const PaySlider: Component<PaySliderProps> = (raw) => {
  const props = mergeProps({ step: 1, format: String }, raw);
  const [local] = splitProps(props, [
    "value",
    "range",
    "saved",
    "label",
    "format",
    "step",
    "readOnly",
    "disabled",
    "onChange",
    "onChangeEnd",
  ]);
  const domain = () => payDomainOf(local.value, local.range, local.saved);
  const at = () => payPercentOf(local.value, domain());
  const savedAt = () =>
    local.saved === undefined ? at() : payPercentOf(local.saved, domain());
  const direction = (): "up" | "down" | "flat" =>
    local.saved === undefined || local.saved === local.value
      ? "flat"
      : local.value > local.saved
        ? "up"
        : "down";
  const vars = () =>
    `--at: ${pct(at())}; --saved: ${pct(savedAt())}; --lo: ${pct(payPercentOf(local.range[0], domain()))}; --hi: ${pct(payPercentOf(local.range[1], domain()))}`;

  return (
    <Show
      when={!local.readOnly}
      fallback={
        <div
          class="sui-pay-slider sui-pay-slider--bar"
          data-direction={direction()}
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
        style={vars()}
        value={[local.value]}
        minValue={domain()[0]}
        maxValue={domain()[1]}
        step={local.step}
        disabled={local.disabled}
        onChange={(v: number[]) => local.onChange?.(v[0] ?? local.value)}
        onChangeEnd={(v: number[]) => local.onChangeEnd?.(v[0] ?? local.value)}
        getValueLabel={(p) => local.format(p.values[0] ?? local.value)}
      >
        <KobalteSlider.Track class="sui-pay-slider__track">
          <span class="sui-pay-slider__active" />
          <span class="sui-pay-slider__change" />
          <span class="sui-pay-slider__rest" />
          <span class="sui-pay-slider__stop sui-pay-slider__stop--lo" />
          <span class="sui-pay-slider__stop sui-pay-slider__stop--hi" />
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
      </KobalteSlider>
    </Show>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type PaySliderOverrides = Pick<PaySliderProps, "readOnly">;

/** Props that remain available to consumers of a curried PaySlider variant. */
export type PaySliderDataProps = Omit<PaySliderProps, keyof PaySliderOverrides>;

export function createPaySlider(
  defaults: Partial<PaySliderOverrides>,
): Component<PaySliderDataProps> {
  return (props) => <PaySlider {...mergeProps(defaults, props)} />;
}
