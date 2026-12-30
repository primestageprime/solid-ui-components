// ============================================
// SliderBeside — Composite (Depth 2)
// Tags: shows:panel, does:drag, does:layout, data:scalar, role:container
// Composes Row + GrowBox + Box + CenteredColumn + MarkedSlider + Text.
//
// Content that takes the width, with one vertical slider beside it. The
// slider's column has one fixed width, so its figure ("5%+", "100%+") never
// moves the content. The slider is as tall as AmountScatterChart, which it
// stands beside.
//
// Curried by the slider's scale: PercentSliderBeside runs 0 to 100 by 5.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { GrowBox, createBox, createRow, createStack } from "../Layout";
import { MarkedSlider } from "../MarkedSlider";
import { TextSublabel, TextTitle } from "../Text/variants";

export interface SliderBesideProps {
  /** The word over the slider. */
  title: string;
  /** The slider's accessible name: what it sets. */
  label: string;
  value: number;
  /** The value as it reads under the slider ("50%+"). */
  figure: string;
  /** The value in words, for a screen reader ("50% or more"). */
  valueText: string;
  onChange: (value: number) => void;
  /** The content beside the slider. */
  children: JSX.Element;
  /** Presentational: curried, never passed at a call site. */
  domain: readonly [number, number];
  /** Presentational: curried, never passed at a call site. */
  step: number;
}

const HEIGHT = 270;
const SplitRow = createRow({
  gap: "md",
  align: "start",
  style: { width: "100%" },
});
const SliderSlot = createBox({ shrink: false, style: { width: "72px" } });
const SliderColumn = createStack({ gap: "xs", align: "center" });

export const SliderBeside: Component<SliderBesideProps> = (props) => (
  <SplitRow>
    <GrowBox>{props.children}</GrowBox>
    <SliderSlot>
      <SliderColumn>
        <TextSublabel>{props.title}</TextSublabel>
        <MarkedSlider
          domain={[...props.domain]}
          range={[...props.domain]}
          value={props.value}
          prior={null}
          height={HEIGHT}
          snap={props.step}
          keyStep={props.step}
          label={props.label}
          valueText={props.valueText}
          onChange={props.onChange}
        />
        <TextTitle>{props.figure}</TextTitle>
      </SliderColumn>
    </SliderSlot>
  </SplitRow>
);

/** Props that are visual/static overrides — locked at variant-definition time. */
export type SliderBesideOverrides = Pick<SliderBesideProps, "domain" | "step">;

/** Props that remain available to consumers of a curried SliderBeside variant. */
export type SliderBesideDataProps = Omit<
  SliderBesideProps,
  keyof SliderBesideOverrides
>;

export const createSliderBeside =
  (locked: SliderBesideOverrides): Component<SliderBesideDataProps> =>
  (props) => <SliderBeside {...props} {...locked} />;
