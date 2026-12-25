// ============================================
// StatHeadline — Composite (Depth 3)
// Tags: shows:number, shows:money, shows:text, does:view, data:scalar, role:header
// Composes TextSublabel, HeadlineFigure (Text variants, Depth 1),
// SignedChangeLine (SignedText, Depth 2) and TightStack. Owns zero CSS and
// zero inline style.
//
// The headline figure of a page: a muted label, a 40px bold tabular figure,
// and an optional change line under it coloured by the change's sign
// ("▲ $1,234.00 (+2.1%) in the last 90 days"). The caller formats the text.
// ============================================
import { type Component, Show } from "solid-js";
import { TightStack } from "../Layout";
import { SignedChangeLine } from "../SignedText";
import { HeadlineFigure, TextSublabel } from "../Text";

export interface StatHeadlineProps {
  /** The muted label over the figure ("Net worth"). */
  label: string;
  /** The figure, formatted by the caller ("$551,204.00"). */
  value: string;
  /** The change line's text. Omit it and no change line is drawn. */
  changeText?: string;
  /** The change whose sign colours the line (≥ 0 success, < 0 danger). */
  change?: number | null;
}

export const StatHeadline: Component<StatHeadlineProps> = (props) => (
  <TightStack>
    <TextSublabel>{props.label}</TextSublabel>
    <HeadlineFigure>{props.value}</HeadlineFigure>
    <Show when={props.changeText}>
      {(text) => <SignedChangeLine value={props.change ?? null}>{text()}</SignedChangeLine>}
    </Show>
  </TightStack>
);
