// ============================================
// BalanceTile — Composite (Depth 3)
// Tags: shows:card, shows:money, shows:bar, shows:legend, does:view, data:scalar, role:cell
// Composes CardSurface (with its `edgeColor`), SpreadRow, TightStack,
// TextSublabel, TextLabel, BalanceFigure (Depth 1) and CompactProportionBar
// (ProportionBar, Depth 2). Owns zero CSS and zero inline style.
//
// One account (or any holder of a balance) as a card: where it is held and
// its kind on the top line, its name, its balance as a 24px bold figure
// (danger when negative), a muted note under it, and optionally the split
// of what it holds as a 10px bar with a legend of the largest four. A 4px
// left edge in `edgeColor` marks the kind. Drop tiles into a card grid
// (`LooseFillCardGrid`).
// ============================================
import { type Component, Show } from "solid-js";
import { SpreadRow, TightStack } from "../Layout";
import { CompactProportionBar, type ProportionPart } from "../ProportionBar";
import { CardSurface } from "../Surface";
import { BalanceFigure, TextLabel, TextSublabel } from "../Text";

export interface BalanceTileProps {
  /** Where the balance is held, top left, muted ("Fidelity"). */
  institution: string;
  /** Its kind, top right, muted ("Investment"). */
  kind: string;
  /** Its name ("Brokerage ••1234"). */
  name: string;
  /** The balance, formatted by the caller ("$5,812.00", or "—"). */
  balance: string;
  /** The balance is below zero: draw it in the danger colour. */
  negative?: boolean;
  /** The muted line under the balance ("$5,812.00 available credit · as of Dec 1, 2026"). */
  note: string;
  /** The colour of the kind, on the 4px left edge. */
  edgeColor: string;
  /** What the balance holds, largest first. Omit or pass [] for no strip. */
  holdings?: readonly ProportionPart[];
}

export const BalanceTile: Component<BalanceTileProps> = (props) => (
  <CardSurface edgeColor={props.edgeColor}>
    <TightStack>
      <SpreadRow>
        <TextSublabel>{props.institution}</TextSublabel>
        <TextSublabel>{props.kind}</TextSublabel>
      </SpreadRow>
      <TextLabel>{props.name}</TextLabel>
      <BalanceFigure tone={props.negative ? "danger" : undefined}>{props.balance}</BalanceFigure>
      <TextSublabel>{props.note}</TextSublabel>
      <Show when={(props.holdings?.length ?? 0) > 0}>
        <CompactProportionBar parts={props.holdings ?? []} />
      </Show>
    </TightStack>
  </CardSurface>
);
