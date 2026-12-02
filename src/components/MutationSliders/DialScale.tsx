// ============================================
// DialScale — Composite (Depth 2)
// Tags: shows:axis, shows:number, data:range, role:rail
// Composes only SUI: `DialScaleStack`, `NameSlotRow`, `CountSlotBox`,
// `DialScaleTrackStack` and `DialScaleText`. Owns no CSS.
//
// The figures of a pay scale beside a row of dial cards that share it: the
// top of the scale level with the top of every track, the bottom level with
// the bottom ("$160k" over "$40k", the payroll role-card mockup, 2026-11-30).
// It reserves the name line and the count line a `MutationDial` draws above
// its track, so pass `count={false}` beside dials with no count line.
//   <DialScale high="$160k" low="$40k" height={264} />
// `mid` adds a figure halfway, level with the middle of the tracks (the
// approved payroll prototype, owner 2026-12-02).
//
// `fill` (the approved payroll prototype, version 82): beside FILLING dial
// cards in a `DialCardStrip`, the figures stand in a 40px column as tall as
// the cards, and their stretch starts and ends where the dials do — the
// offsets come from stripRows.ts (`stripDialTop`, `STRIP_DIAL_BOTTOM`), the
// same numbers the cards' rows are drawn from. `height` is then unused.
//   <DialScale fill nameLines={2} high="$80k" mid="$60k" low="$40k" height={0} />
// ============================================
import { type Component, type JSX, Show } from "solid-js";
import { Dynamic } from "solid-js/web";
import {
  CountSlotBox,
  DialScaleStack,
  DialScaleTrackStack,
  NameSlotRow,
  StripScaleBox,
  StripScaleTrackStack,
  TallNameSlotRow,
} from "../Layout";
import { DialScaleText } from "../Text";
import { type NameLines, STRIP_DIAL_BOTTOM, stripDialTop } from "./stripRows";

export interface DialScaleProps {
  /** The figure at the top of the tracks: the scale's high end. */
  high: string;
  /** The figure halfway up the tracks. Omitted, none. */
  mid?: string;
  /** The figure at the bottom: the scale's low end. */
  low: string;
  /** The dials' height, the same `height` the `MutationDial`s get. */
  height: number;
  /**
   * The dials beside it wrap their names to two lines (MutationDial
   * `nameWrap`): reserve the 36px name line. Default false.
   */
  nameWrap?: boolean;
  /** Whether the dials beside it hold a count line. Default true. */
  count?: boolean;
  /**
   * Beside FILLING dial cards (MutationDial `fill`) in a strip: the figures
   * span the dials' stretch of the cards' full height. Default false.
   */
  fill?: boolean;
  /** With `fill`: the name row's lines, the cards' `nameLines`. Default 1. */
  nameLines?: NameLines;
}

/** The scale's figures, top to bottom. */
const figures = (props: DialScaleProps): JSX.Element => (
  <>
    <DialScaleText>{props.high}</DialScaleText>
    <Show when={props.mid}>
      {(mid) => <DialScaleText>{mid()}</DialScaleText>}
    </Show>
    <DialScaleText>{props.low}</DialScaleText>
  </>
);

const stacked = (props: DialScaleProps): JSX.Element => (
  <DialScaleStack aria-hidden="true">
    <Dynamic
      component={props.nameWrap === true ? TallNameSlotRow : NameSlotRow}
    />
    <Show when={props.count !== false}>
      <CountSlotBox />
    </Show>
    <DialScaleTrackStack style={{ height: `${props.height}px` }}>
      {figures(props)}
    </DialScaleTrackStack>
  </DialScaleStack>
);

export const DialScale: Component<DialScaleProps> = (props) => (
  <Show when={props.fill === true} fallback={stacked(props)}>
    <StripScaleBox aria-hidden="true">
      <StripScaleTrackStack
        style={{
          top: `${stripDialTop(props.nameLines ?? 1)}px`,
          bottom: `${STRIP_DIAL_BOTTOM}px`,
        }}
      >
        {figures(props)}
      </StripScaleTrackStack>
    </StripScaleBox>
  </Show>
);
