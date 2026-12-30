// ============================================
// BreakdownRow — Composite (Depth 3)
// Tags: shows:list, shows:bar, shows:money, does:expand, does:collapse, data:grouped, role:row
// Composes FlushCardSurface, RowToggleButton, BreakdownRowGrid,
// BreakdownLinesStack, ThinProportionStrip, Legend, Text variants and Layout
// variants (Depth 1) and SignedShare (SignedText, Depth 2). Owns zero CSS and
// zero inline style.
//
// One total that is a sum of parts (a fund held across accounts), as a card
// row: the name over a muted description, a bar of its parts (width relative
// to the largest row, so rows compare), its value and its share of the
// whole. A click on the row opens the parts under it: a dot and name, the
// part's value, and a signed change (success / danger, muted when unknown).
// Controlled: the caller owns which row is open.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { RowToggleButton } from "../Button";
import { BreakdownLinesStack, BreakdownRowGrid, ClusterRow, SpreadRow, Column } from "../Layout";
import { Legend } from "../Legend";
import { ThinProportionStrip } from "../Progress";
import { SignedShare } from "../SignedText";
import { FlushCardSurface } from "../Surface";
import { TabularBody, TextLabel, TextSublabel } from "../Text";
import { map } from "../../fn";

export interface BreakdownPart {
  /** The part's name ("Brokerage ••1234"). */
  label: string;
  /** The part's colour, on its bar segment and its dot. */
  color: string;
  /** The part's width in the bar, 0–1 of the LARGEST row's total. */
  share: number;
  /** The part's value, formatted ("$12,400.00"). */
  value: string;
  /** The change whose sign colours `changeText`; null = unknown (muted). */
  change: number | null;
  /** The change, formatted ("+12.4%", "basis unknown"). */
  changeText: string;
}

export interface BreakdownRowProps {
  /** The row's name, bold ("VTI"). */
  title: string;
  /** The muted line under the name ("Vanguard Total Stock Market ETF"). */
  subtitle: string;
  /** The row's total, formatted ("$180,200.00"). */
  value: string;
  /** The row's share of the whole, formatted ("33%"). */
  share: string;
  /** The parts, in bar order. */
  parts: readonly BreakdownPart[];
  /** The parts are shown. */
  open: boolean;
  /** Fires on a click on the row. */
  onToggle: () => void;
}

export const BreakdownRow: Component<BreakdownRowProps> = (props) => (
  <FlushCardSurface>
    <RowToggleButton aria-expanded={attrValue(props.open)} onClick={() => props.onToggle()}>
      <BreakdownRowGrid>
        <Column>
          <TextLabel>
            {props.open ? "▾" : "▸"} {props.title}
          </TextLabel>
          <TextSublabel>{props.subtitle}</TextSublabel>
        </Column>
        <ThinProportionStrip
          segments={map((p: BreakdownPart) => ({ percentage: p.share * 100, color: p.color }), [...props.parts])}
        />
        <TabularBody>{props.value}</TabularBody>
        <TextSublabel>{props.share}</TextSublabel>
      </BreakdownRowGrid>
    </RowToggleButton>
    <Show when={props.open}>
      <BreakdownLinesStack>
        <For each={props.parts}>
          {(p) => (
            <SpreadRow>
              <Legend items={[{ label: p.label, color: p.color }]} />
              <ClusterRow>
                <TabularBody>{p.value}</TabularBody>
                <SignedShare value={p.change}>{p.changeText}</SignedShare>
              </ClusterRow>
            </SpreadRow>
          )}
        </For>
      </BreakdownLinesStack>
    </Show>
  </FlushCardSurface>
);
