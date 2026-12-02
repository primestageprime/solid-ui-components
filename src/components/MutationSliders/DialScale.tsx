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
// ============================================
import { type Component, Show } from "solid-js";
import { CountSlotBox, DialScaleStack, DialScaleTrackStack, NameSlotRow } from "../Layout";
import { DialScaleText } from "../Text";

export interface DialScaleProps {
  /** The figure at the top of the tracks: the scale's high end. */
  high: string;
  /** The figure halfway up the tracks. Omitted, none. */
  mid?: string;
  /** The figure at the bottom: the scale's low end. */
  low: string;
  /** The dials' height, the same `height` the `MutationDial`s get. */
  height: number;
  /** Whether the dials beside it hold a count line. Default true. */
  count?: boolean;
}

export const DialScale: Component<DialScaleProps> = (props) => (
  <DialScaleStack aria-hidden="true">
    <NameSlotRow />
    <Show when={props.count !== false}>
      <CountSlotBox />
    </Show>
    <DialScaleTrackStack style={{ height: `${props.height}px` }}>
      <DialScaleText>{props.high}</DialScaleText>
      <Show when={props.mid}>
        {(mid) => <DialScaleText>{mid()}</DialScaleText>}
      </Show>
      <DialScaleText>{props.low}</DialScaleText>
    </DialScaleTrackStack>
  </DialScaleStack>
);
