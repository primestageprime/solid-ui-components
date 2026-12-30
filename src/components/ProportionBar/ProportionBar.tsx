// ============================================
// ProportionBar — Composite (Depth 2)
// Tags: shows:bar, shows:legend, does:view, data:list, role:section
// Composes ProportionStrip / ThinProportionStrip (StackedProgressBar
// variants), Legend, TextSublabel and Layout variants — all Depth 1. Owns
// zero CSS and zero inline style.
//
// A whole cut into its parts: a rounded bar with one coloured segment per
// part (width = the part's share), and a wrapping legend under it that names
// each part. A part with `tone: "danger"` is something OWED (a negative
// class): it draws no segment and shows as danger text in the legend.
// `named` caps the legend at the largest N parts and adds "+M more"; the bar
// still draws every part.
// ============================================
import { type Component, Show } from "solid-js";
import { mergeProps } from "../../internal/solid-compat";
import { Legend, type LegendItem } from "../Legend";
import { NarrowStack, WrapRow } from "../Layout";
import { ProportionStrip, ThinProportionStrip, type StackedSegment } from "../Progress";
import { TextSublabel } from "../Text";
import { filter, map, pipe } from "../../fn";

export interface ProportionPart {
  /** The legend text, formatted by the caller ("Investment $529k · 96%"). */
  label: string;
  /** The part's colour, on its segment and its legend swatch. */
  color: string;
  /** The part's share of the whole, 0–1. */
  share: number;
  /** `"danger"`: an owed part — no segment, danger text in the legend. */
  tone?: "danger";
}

export interface ProportionBarProps {
  /** The parts, in the order to draw them (largest first reads best). */
  parts: readonly ProportionPart[];
  /** `md`: a 16px bar (the headline split). `sm`: a 10px bar (inside a card). */
  thickness?: "md" | "sm";
  /** Name only the first N parts in the legend, then "+M more". Default: all. */
  named?: number;
}

const segmentsOf = (parts: readonly ProportionPart[]): StackedSegment[] =>
  pipe(
    [...parts],
    filter((p: ProportionPart) => p.tone !== "danger" && p.share > 0),
    map((p: ProportionPart) => ({ percentage: p.share * 100, color: p.color })),
  );

const itemOf = (p: ProportionPart): LegendItem => ({ label: p.label, color: p.color, tone: p.tone });

export const ProportionBar: Component<ProportionBarProps> = (raw) => {
  const props = mergeProps({ thickness: "md" as const }, raw);
  const shown = () => (props.named === undefined ? props.parts : props.parts.slice(0, props.named));
  const more = () => props.parts.length - shown().length;
  const items = () => map(itemOf, [...shown()]);
  return (
    <NarrowStack>
      <Show
        when={props.thickness === "sm"}
        fallback={<ProportionStrip segments={segmentsOf(props.parts)} />}
      >
        <ThinProportionStrip segments={segmentsOf(props.parts)} />
      </Show>
      <Show when={more() > 0} fallback={<Legend items={items()} />}>
        <WrapRow>
          <Legend items={items()} />
          <TextSublabel>+{more()} more</TextSublabel>
        </WrapRow>
      </Show>
    </NarrowStack>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type ProportionBarOverrides = Pick<ProportionBarProps, "thickness" | "named">;

/** Props that remain available to consumers of a curried ProportionBar variant. */
export type ProportionBarDataProps = Omit<ProportionBarProps, keyof ProportionBarOverrides>;

export function createProportionBar(
  defaults: Partial<ProportionBarOverrides>,
): Component<ProportionBarDataProps> {
  return (props) => <ProportionBar {...mergeProps(defaults, props)} />;
}
